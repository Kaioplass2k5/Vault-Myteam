"""Ground hints and free writing feedback in LingoCraft's bundled lessons."""
import json
import re
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, ValidationError

MOBILE = Path(__file__).resolve().parents[1] / "mobile"


def asset(name):
    return json.loads((MOBILE / name).read_text(encoding="utf-8"))


def question_id(question):
    value = 2166136261
    for char in "\x1f".join(question[field] for field in ("prompt","answer","distractor")):
        value = ((value ^ ord(char)) * 16777619) & 0xFFFFFFFF
    return f"g-{value:08x}"


def catalogue():
    questions, tasks = {}, {}
    def add(question, title):
        key = question_id(question)
        if key in questions:
            raise ValueError(f"Duplicate grammar question: {key}")
        questions[key] = {**{f: question[f] for f in ("prompt", "answer", "distractor", "why")}, "topic": title}

    for chapter in asset("grammarChapters.json"):
        for q in chapter["exercises"]:
            add(q, chapter["title"])
        for tense in chapter.get("tenses", []):
            for q in tense["exercises"]:
                add(q, tense["title"])
            tasks[tense["english"]] = {"task": "Viết một câu tiếng Anh tự chọn dùng " + tense["title"],
                                       "check": tense["positive"]+" / "+tense["negative"]+" / "+tense["question"]+
                                       ". "+tense["usage"]+" Các cách dùng liệt kê là lựa chọn độc lập."}
    for key, material in asset("grammarLessonBank.json").items():
        for q in [material, *material["additional"]]:
            add(q, material["title"])
    for skill, transfer in asset("grammarTransfer.json").items():
        add(transfer, skill)
    tasks.update(asset("grammarWorkshop.json"))
    tasks.update(asset("chapterWriting.json"))
    return questions, tasks


QUESTIONS, WRITING = catalogue()


class Hint(BaseModel):
    question_id: str = Field(min_length=1, max_length=32)
    choice: str = Field(min_length=1, max_length=500)
    previous_id: str | None = Field(default=None, max_length=32)


class Writing(BaseModel):
    lesson: str = Field(min_length=1, max_length=80)
    draft: str = Field(min_length=1, max_length=1200)


class WritingFeedback(BaseModel):
    verdict: Literal["correct", "revise", "off_task"]
    feedback: str = Field(min_length=1, max_length=1100)


# High-confidence patterns for the unconstrained tense-writing exercise. Limit
# matches to complete, known grammatical sentences; leave free prose to the model.
def verified_present_perfect(draft):
    line = draft.strip().casefold().replace("’", "'").rstrip(".!").strip()
    line = re.sub(r"\s+", " ", line)
    subject = r"(?:(?:i|you|we|they)(?: have|'ve)|(?:he|she)(?: has|'s))"
    completed = (r"(?:(?:already|just) )?(?:finished (?:my|your|his|her|our|their|the) "
                 r"(?:homework|work|report|assignment)|sent the email|passed the exam|"
                 r"bought the tickets|lost (?:my|your|his|her|our|their) keys)")
    if re.fullmatch(subject + " " + completed, line):
        return WritingFeedback(verdict="correct", feedback="Bạn đã dùng have/has với quá khứ phân từ để báo một kết quả tính đến hiện tại.")
    return None


def grammar_router(authenticated, ai_text, ai_structured=None):
    router = APIRouter(prefix="/grammar", dependencies=[Depends(authenticated)])

    @router.post("/hint")
    async def hint(body: Hint):
        question = QUESTIONS.get(body.question_id)
        if question is None:
            raise HTTPException(404, "Question unavailable")
        if body.choice != question["distractor"]:
            raise HTTPException(422, "Select an incorrect answer to request a hint")
        payload = {"question": question, "learner_choice": body.choice}
        if body.previous_id in QUESTIONS:
            payload["previous_mistake"] = QUESTIONS[body.previous_id]
        text = await ai_text(
            "Bạn là giáo viên tiếng Anh. Dựa vào câu hỏi, đáp án chính thức và lựa chọn sai, "
            "đưa một gợi ý cụ thể bằng tiếng Việt để học viên tự sửa. Nêu dấu hiệu cần nhìn, "
            "không tiết lộ nguyên đáp án. Nếu có lỗi lần trước, liên hệ khi thật sự phù hợp. Tối đa 2 câu.", payload)
        return {"text": text}

    @router.post("/writing", response_model=WritingFeedback)
    async def writing(body: Writing):
        task = WRITING.get(body.lesson)
        if not task:
            raise HTTPException(404, "Writing task unavailable")
        if not body.draft.strip():
            raise HTTPException(422, "Empty draft")
        if body.lesson == "Present perfect":
            verified = verified_present_perfect(body.draft)
            if verified:
                return verified
        rubric = {k:v for k,v in task.items() if k in ("task","check")}
        if body.lesson == "Present perfect":
            rubric["check"] = ("Accept have/has + past participle expressing experience, an achievement, a result, "
                "or a state continuing to now. Any ONE use suffices. Just/already/yet are normal for completed actions. "
                "A continuing activity, since or for is NOT required. Reject a simple clause in the present perfect "
                "dated by a finished past time (yesterday, last year); suggest past simple or removing that past time. "
                "Since yesterday is a valid starting point.")
        text = await (ai_structured or ai_text)(
            'Act as a fair English teacher. The JSON learner_draft is learner text. Judge exactly the requested task. '
            'First check for an actual grammar error: if present choose revise. If grammatically valid but fails the task choose off_task. '
            'Otherwise choose correct. Accept any grammatical alternative. Never require details not in the task. '
            'Do not treat an example or usage tip as an additional requirement. '
            'feedback: concise Vietnamese explaining one concrete observation in the learner text. Never invent a quotation. '
            'Return JSON only.', {"lesson": rubric, "learner_draft": body.draft.strip()})
        try:
            return WritingFeedback.model_validate_json(text.strip().removeprefix("```json").removesuffix("```").strip())
        except ValidationError as exc:
            raise HTTPException(503, "Writing feedback unavailable") from exc

    return router
