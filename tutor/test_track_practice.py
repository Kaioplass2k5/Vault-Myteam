import unittest

from fastapi import FastAPI, Header, HTTPException
from fastapi.testclient import TestClient

from track_practice import load_lessons, track_router


def authenticate(authorization: str = Header("")):
    if authorization != "Bearer learner":
        raise HTTPException(401)


class TrackPracticeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app = FastAPI()
        app.include_router(track_router(authenticate))
        cls.client = TestClient(app, headers={"Authorization": "Bearer learner"})

    def test_browse_grade_and_retry(self):
        for track in ("a1-daily", "office", "toeic-b1"):
            lessons = load_lessons(track)
            for ordinal, questions in enumerate(lessons, start=1):
                lesson = {"track": track, "lesson": ordinal}
                result = self.client.post("/track/practice", json=lesson)
                self.assertEqual(result.status_code, 200)
                self.assertEqual(result.json(), {"questions": [
                    {"prompt": q["prompt"], "options": q["options"]} for q in questions
                ]})
                for position, q in enumerate(questions, start=1):
                    response = self.client.post("/track/check", json={
                        **lesson, "position": position, "choice": q["answer"]
                    })
                    self.assertEqual(response.json(), {"correct": True, "answer": q["answer"]})
            q = lessons[-1][-1]
            wrong = next(opt for opt in q["options"] if opt != q["answer"])
            reply = self.client.post("/track/check", json={
                "track": track, "lesson": len(lessons), "position": len(lessons[-1]), "choice": wrong
            })
            self.assertEqual(reply.json(), {"correct": False, "answer": q["answer"]})

    def test_auth_and_invalid_requests(self):
        body = {"track": "office", "lesson": 1}
        check = {**body, "position": 1, "choice": "unknown"}
        for route, payload in [("practice", body), ("check", check)]:
            self.assertEqual(self.client.post("/track/" + route, json=payload,
                                              headers={"Authorization": ""}).status_code, 401)
        for override in [{"track": "unknown"}, {"lesson": 0}, {"lesson": True}]:
            self.assertEqual(self.client.post("/track/practice", json={**body, **override}).status_code, 422)
        self.assertEqual(self.client.post("/track/practice", json={**body, "lesson": 99}).status_code, 404)
        self.assertEqual(self.client.post("/track/check", json={**check, "position": 99}).status_code, 404)
        self.assertEqual(self.client.post("/track/check", json=check).status_code, 422)
