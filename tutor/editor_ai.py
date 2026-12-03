"""Generate and review chapter exercises. Publication is an explicit editor action."""
from contextlib import closing, contextmanager
from pathlib import Path
from typing import Literal
import json
import os
import re
import sqlite3
import unicodedata
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, model_validator

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT.parent / "mobile"
CHAPTERS = {c["number"]: c for c in json.loads((CONTENT/"grammarChapters.json").read_text(encoding="utf-8"))}


def canonical(text):
    text = unicodedata.normalize("NFKC", text).casefold().replace("’", "'")
    return " ".join(re.findall(r"[\w']+", text))


SHIPPED = {canonical(q["prompt"]) for chapter in CHAPTERS.values()
           for group in [chapter, *chapter.get("tenses", [])] for q in group["exercises"]}
for lesson in json.loads((CONTENT/"grammarLessonBank.json").read_text(encoding="utf-8")).values():
    SHIPPED.update(canonical(q["prompt"]) for q in [lesson, *lesson["additional"]])
SHIPPED.update(canonical(q["prompt"]) for q in
               json.loads((CONTENT/"grammarTransfer.json").read_text(encoding="utf-8")).values())


class ChapterRequest(BaseModel):
    chapter: int = Field(ge=1, le=25)


class Generation(ChapterRequest):
    model_config = ConfigDict(str_strip_whitespace=True)
    focus: str = Field(min_length=2, max_length=160)
    level: Literal["A1", "A2", "B1", "B2"]


class Question(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    prompt: str = Field(min_length=5, max_length=400)
    answer: str = Field(min_length=1, max_length=200)
    distractor: str = Field(min_length=1, max_length=200)
    why: str = Field(min_length=5, max_length=420)

    @model_validator(mode="after")
    def check_choices(self):
        if canonical(self.answer) == canonical(self.distractor):
            raise ValueError("Hai lựa chọn phải khác nhau.")
        return self


class Decision(BaseModel):
    id: str = Field(min_length=1, max_length=48)
    revision: int = Field(ge=1)
    action: Literal["save", "approve", "reject"]
    question: Question | None = None


@contextmanager
def storage():
    path = Path(os.getenv("LINGOCRAFT_EDITOR_DB") or ROOT / ".data" / "editor.sqlite")
    path.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(path, timeout=10)) as db, db:
        db.row_factory = sqlite3.Row
        db.execute("""CREATE TABLE IF NOT EXISTS exercises(
          id TEXT PRIMARY KEY, chapter INTEGER NOT NULL, focus TEXT NOT NULL, level TEXT NOT NULL,
          question TEXT NOT NULL, fingerprint TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'draft',
          revision INTEGER NOT NULL DEFAULT 1, created_by TEXT NOT NULL, reviewed_by TEXT)""")
        db.execute("""CREATE UNIQUE INDEX IF NOT EXISTS active_prompt ON exercises(fingerprint)
                      WHERE state IN ('approved','draft')""")
        yield db


def editor_id(request):
    user = getattr(request.state, "user", {}) or {}
    uid = user.get("id")
    allow = {s.strip() for s in os.getenv("LINGOCRAFT_EDITOR_IDS", "").split(",") if s.strip()}
    if uid and (uid in allow or (user.get("app_metadata") or {}).get("role") == "content_editor"):
        return uid
    return None


def duplicate():
    return HTTPException(409, "Đề bài đã có trong ngân hàng câu hỏi.")


def fingerprint(question):
    value = canonical(question.prompt)
    if value in SHIPPED:
        raise duplicate()
    return value


def draft(row):
    return dict(id=row["id"], revision=row["revision"], chapter=row["chapter"], focus=row["focus"],
                level=row["level"], question=json.loads(row["question"]))


def editor_router(authenticated, ai_text):
    router = APIRouter(prefix="/editor", dependencies=[Depends(authenticated)])

    def require_editor(request: Request):
        uid = editor_id(request)
        if not uid:
            raise HTTPException(403, "Tính năng dành cho biên tập viên.")
        return uid

    @router.post("/published")
    def published(body: ChapterRequest, request: Request):
        with storage() as db:
            rows = db.execute("SELECT id,question FROM exercises WHERE state='approved' AND chapter=? ORDER BY rowid",
                              (body.chapter,))
            return {"editor": bool(editor_id(request)),
                    "questions": [dict(id=r["id"], **json.loads(r["question"])) for r in rows]}

    @router.post("/drafts")
    def drafts(body: ChapterRequest, uid=Depends(require_editor)):
        with storage() as db:
            rows = db.execute("SELECT * FROM exercises WHERE state='draft' AND chapter=? ORDER BY rowid DESC",
                              (body.chapter,))
            return {"drafts": [draft(r) for r in rows]}

    @router.post("/generate")
    async def generate(body: Generation, uid=Depends(require_editor)):
        chapter = CHAPTERS[body.chapter]
        content = await ai_text(
            "Write one original English practice question for a Vietnamese learner. Return ONLY a JSON "
            "object with strings prompt (question), answer (only correct option), distractor (plausible "
            "wrong option), why (short specific Vietnamese explanation). Use the requested topic and "
            "difficulty, and add enough context for an unambiguous answer. Do not copy the example.",
            {"topic": chapter["title"], "focus": body.focus, "level": body.level,
             "syllabus": [s["heading"] for s in chapter["sections"]], "example": chapter["exercises"][0]})
        try:
            raw = content.strip()
            if raw.startswith("```"):
                raw = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw, flags=re.I)
            q = Question.model_validate_json(raw)
        except ValueError:
            raise HTTPException(502, "AI chưa tạo được câu hợp lệ. Hãy tạo lại.")
        key = uuid4().hex
        with storage() as db:
            try:
                db.execute("""INSERT INTO exercises(id,chapter,focus,level,question,fingerprint,created_by)
                    VALUES(?,?,?,?,?,?,?)""", (key,body.chapter,body.focus,body.level,q.model_dump_json(),
                                                fingerprint(q),uid))
            except sqlite3.IntegrityError:
                raise duplicate()
            return draft(db.execute("SELECT * FROM exercises WHERE id=?", (key,)).fetchone())

    @router.post("/review")
    def review(body: Decision, uid=Depends(require_editor)):
        state = {"save": "draft", "approve": "approved", "reject": "rejected"}[body.action]
        with storage() as db:
            params = [state, uid]
            fields = "state=?,reviewed_by=?,revision=revision+1"
            if body.action != "reject":
                if body.question is None:
                    raise HTTPException(422, "Thiếu nội dung câu hỏi.")
                fields += ",question=?,fingerprint=?"
                params.extend([body.question.model_dump_json(), fingerprint(body.question)])
            try:
                result = db.execute(f"UPDATE exercises SET {fields} WHERE id=? AND revision=? AND state='draft'",
                                    [*params, body.id, body.revision])
            except sqlite3.IntegrityError:
                raise duplicate()
            if result.rowcount != 1:
                raise HTTPException(409, "Bản nháp đã thay đổi. Hãy tải lại danh sách.")
        return {"state": state}

    return router
