import unittest
from unittest.mock import AsyncMock

from fastapi import FastAPI
from fastapi.testclient import TestClient

from grammar_ai import QUESTIONS, grammar_router


class GrammarTests(unittest.TestCase):
    def setUp(self):
        app = FastAPI()
        self.ai = AsyncMock(return_value="Hãy tìm mốc thời gian.")
        self.structured = AsyncMock(return_value='{"verdict":"correct","feedback":"Câu của bạn đúng."}')
        app.include_router(grammar_router(lambda: True, self.ai, self.structured))
        self.client = TestClient(app)
        self.qid, self.item = next(iter(QUESTIONS.items()))

    def test_hint_uses_canonical_answer_and_first_incorrect_choice(self):
        response = self.client.post("/grammar/hint", json={"question_id": self.qid, "choice": self.item["distractor"]})
        self.assertEqual(response.status_code, 200)
        payload = self.ai.await_args.args[1]
        self.assertEqual(payload["question"]["answer"], self.item["answer"])
        self.assertEqual(self.client.post("/grammar/hint", json={"question_id":self.qid, "choice":"unrelated"}).status_code, 422)

    def test_writing_loads_task_and_accepts_equivalent_response(self):
        response = self.client.post("/grammar/writing", json={"lesson":"Past simple","draft":"I flew to Hue in March."})
        self.assertEqual(response.json()["verdict"], "correct")
        self.assertIn("task",self.structured.await_args.args[1]["lesson"])
        self.assertEqual(self.client.post("/grammar/writing", json={"lesson":"unknown","draft":"A sentence."}).status_code,404)

    def test_malformed_model_feedback_is_retryable(self):
        self.structured.return_value = "No structured feedback"
        response = self.client.post("/grammar/writing", json={"lesson":"present","draft":"I walk."})
        self.assertEqual(response.status_code,503)

    def test_completed_result_is_valid_for_present_perfect(self):
        for draft in ("I've already finished my homework.", "She has just sent the email."):
            r = self.client.post("/grammar/writing", json={"lesson":"Present perfect", "draft":draft})
            self.assertEqual(r.json()["verdict"], "correct")
        self.structured.assert_not_awaited()
        self.client.post("/grammar/writing", json={"lesson":"Present perfect","draft":"She have finished her homework."})
        self.structured.assert_awaited_once()


if __name__ == "__main__":
    unittest.main()
