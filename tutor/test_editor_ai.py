import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main
from unittest.mock import patch

from fastapi import FastAPI, Request
from fastapi.testclient import TestClient

from editor_ai import CHAPTERS, editor_router


class TestPublication(TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        env = patch.dict(os.environ, {"LINGOCRAFT_EDITOR_DB": str(Path(tmp.name)/"editor.sqlite"),
                                      "LINGOCRAFT_EDITOR_IDS": "editor-id"})
        env.start()
        self.addCleanup(env.stop)
        self.user = {"id":"editor-id"}
        self.question = {"prompt":"She ___ the door before lunch yesterday.", "answer":"locked",
                         "distractor":"has locked", "why":"Yesterday xác định thời điểm quá khứ đã kết thúc."}
        self.raw = json.dumps(self.question)
        self.choices = {"chapter":3, "focus":"past simple", "level":"A2"}

        async def authenticated(request: Request):
            request.state.user = self.user

        async def model(system, payload):
            return self.raw

        self.app = FastAPI()
        self.app.include_router(editor_router(authenticated,model))
        self.client = TestClient(self.app)

    def send(self, name, data):
        return self.client.post("/editor/"+name,json=data)

    def test_authoring_lifecycle(self):
        draft = self.send("generate",self.choices).json()
        self.assertEqual(self.send("published",{"chapter":3}).json()["questions"], [])
        self.assertEqual(self.send("generate",self.choices).status_code,409)
        updated = {**self.question,"why":"Last Tuesday và yesterday đều là mốc quá khứ đã kết thúc."}
        decision = dict(id=draft["id"],revision=1,action="save",question=updated)
        self.assertEqual(self.send("review",decision).status_code,200)
        self.assertEqual(self.send("review",{**decision,"action":"approve"}).status_code,409)
        self.assertEqual(self.send("review",{**decision,"revision":2,"action":"approve"}).status_code,200)
        self.user={"id":"learner"}
        result=self.send("published",{"chapter":3}).json()
        self.assertFalse(result["editor"])
        self.assertEqual(result["questions"],[{"id":draft["id"],**updated}])
        self.assertEqual(self.send("published",{"chapter":4}).json()["questions"],[])

    def test_only_verified_editors(self):
        self.user={"id":"learner","user_metadata":{"role":"content_editor"}}
        for name,data in (("generate",self.choices),("drafts",{"chapter":3}),
                          ("review",dict(id="x",revision=1,action="reject"))):
            self.assertEqual(self.send(name,data).status_code,403)
        self.user["app_metadata"]={"role":"content_editor"}
        self.assertTrue(self.send("published",{"chapter":3}).json()["editor"])
        d=self.send("generate",self.choices).json()
        self.assertEqual(self.send("review",dict(id=d["id"],revision=1,action="reject")).status_code,200)
        self.assertEqual(self.send("drafts",{"chapter":3}).json()["drafts"],[])
        self.assertEqual(self.send("published",{"chapter":3}).json()["questions"],[])

    def test_invalid_or_shipped_question(self):
        for raw in ["not json",json.dumps({**self.question,"answer":"  HAS LOCKED!!! "})]:
            self.raw=raw
            self.assertEqual(self.send("generate",self.choices).status_code,502)
        self.raw=json.dumps(CHAPTERS[3]["exercises"][0])
        self.assertEqual(self.send("generate",self.choices).status_code,409)
        self.assertEqual(self.send("drafts",{"chapter":3}).json()["drafts"],[])


if __name__ == "__main__":
    main()
