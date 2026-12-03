import json
import unittest
from unittest.mock import AsyncMock

from fastapi import FastAPI
from fastapi.testclient import TestClient

from context_dictionary import context_router


class ContextTests(unittest.TestCase):
    def setUp(self):
        self.generate = AsyncMock()
        app = FastAPI()
        app.include_router(context_router(lambda: True, self.generate))
        self.client = TestClient(app)

    def lookup(self, sentence, index, phrase):
        self.generate.return_value = json.dumps({"phrase": phrase, "meaning": "điều hành",
            "reason": "Chủ thể quản lý một cửa hàng.", "pos": "verb"})
        return self.client.post("/dictionary/context", json={"sentence": sentence, "index": index})

    def test_selected_occurrence(self):
        response = self.lookup("I run in the park before I run a café.", 7, "run a café")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["phrase"], "run a café")
        self.assertIn("before I ⟦run⟧", self.generate.await_args.args[1]["sentence"])

    def test_invented_phrase_is_not_saved_as_source_text(self):
        self.assertEqual(self.lookup("They run a café.", 1, "run a hotel").json()["phrase"], "run")

    def test_invalid_selected_word(self):
        self.assertEqual(self.lookup("A café", 2, "").status_code, 422)
        self.generate.assert_not_awaited()
