import json
import unittest

from fastapi import FastAPI, Header, HTTPException
from fastapi.testclient import TestClient

from dialogue_ai import MAX_TURNS, dialogue_router


class DialogueTest(unittest.TestCase):
    def setUp(self):
        self.output = dict(reply="Of course. When does your flight arrive?", achieved=False,
                           feedback="Bạn đã báo chuyến bay tới muộn; hãy xác nhận giờ nhận phòng.",
                           example="Could you hold my room until 1 a.m.?")
        self.calls = []

        async def authenticated(authorization: str = Header("")):
            if authorization != "Bearer learner":
                raise HTTPException(401)

        async def ai_text(instructions, payload):
            self.calls.append(payload)
            return json.dumps(self.output)

        app = FastAPI()
        app.include_router(dialogue_router(authenticated, ai_text))
        self.client = TestClient(app)
        self.turn = dict(partner="How can I help?", learner="My flight was delayed.")

    def send(self, turns, headers=None):
        return self.client.post("/dialogue/turn", json={"scene": "toeic-b1", "turns": turns},
                                headers={"Authorization": "Bearer learner"} if headers is None else headers)

    def test_context_and_goal_feedback(self):
        self.assertEqual(self.send([self.turn], headers={}).status_code, 401)
        base = self.send([self.turn])
        self.assertEqual(base.status_code, 200)
        self.assertFalse(base.json()["finished"])
        self.assertEqual(self.calls[-1]["conversation"], [self.turn])
        self.assertIn("receptionist", self.calls[-1]["role"])
        self.output["achieved"] = True
        finished = self.send([self.turn, dict(partner=self.output["reply"], learner="At one. Thank you!")])
        self.assertTrue(finished.json()["finished"])
        self.assertEqual(finished.json()["example"], self.output["example"])

    def test_turn_limit_and_invalid_result(self):
        limited = self.send([self.turn] * MAX_TURNS).json()
        self.assertTrue(limited["finished"])
        self.assertFalse(limited["achieved"])
        self.assertTrue(self.calls[-1]["last_turn"])
        self.assertEqual(self.send([self.turn] * (MAX_TURNS + 1)).status_code, 422)
        self.output["achieved"] = "false"
        self.assertEqual(self.send([self.turn]).status_code, 502)

    def test_first_request_requires_a_confirmation_turn(self):
        self.output["achieved"] = True
        result = self.send([self.turn]).json()
        self.assertFalse(result["finished"])
        self.assertFalse(result["achieved"])


if __name__ == "__main__":
    unittest.main()
