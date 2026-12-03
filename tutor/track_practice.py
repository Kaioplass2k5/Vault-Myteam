"""Read-only practice from the bundled curriculum while the database seed is pending."""
import json
from functools import lru_cache
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

TRACKS = Path(__file__).resolve().parents[1] / "content" / "tracks"
Track = Literal["a1-daily", "office", "toeic-b1"]


class LessonRequest(BaseModel):
    track: Track
    lesson: int = Field(ge=1, strict=True)


class CheckRequest(LessonRequest):
    position: int = Field(ge=1, strict=True)
    choice: str = Field(min_length=1)


@lru_cache(maxsize=3)
def load_lessons(track: Track):
    with (TRACKS / f"{track}.json").open(encoding="utf-8") as source:
        chapters = json.load(source)
    return [lesson["questions"] for chapter in chapters for lesson in chapter["lessons"]]


def lesson_questions(body: LessonRequest):
    lessons = load_lessons(body.track)
    if body.lesson > len(lessons):
        raise HTTPException(404, "Không tìm thấy bài học.")
    return lessons[body.lesson - 1]


def track_router(authenticated):
    router = APIRouter(prefix="/track", dependencies=[Depends(authenticated)])

    @router.post("/practice")
    def practice(body: LessonRequest):
        return {"questions": [
            {"prompt": q["prompt"], "options": q["options"]} for q in lesson_questions(body)
        ]}

    @router.post("/check")
    def check(body: CheckRequest):
        questions = lesson_questions(body)
        if body.position > len(questions):
            raise HTTPException(404, "Không tìm thấy câu hỏi.")
        question = questions[body.position - 1]
        if body.choice not in question["options"]:
            raise HTTPException(422, "Chọn một trong các đáp án của câu hỏi.")
        answer = question["answer"]
        return {"correct": body.choice == answer, "answer": answer}

    return router
