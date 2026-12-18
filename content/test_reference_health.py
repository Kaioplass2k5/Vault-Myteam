from contextlib import closing
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from fastapi import HTTPException

import reference_api


class ReferenceHealthTests(unittest.TestCase):
    def setUp(self):
        directory = self.enterContext(TemporaryDirectory())
        self.index = Path(directory) / "reference.sqlite"
        self.enterContext(patch.object(reference_api, "INDEX", self.index))

    def assert_unavailable(self):
        with self.assertRaises(HTTPException) as result:
            reference_api.health()
        self.assertEqual(result.exception.status_code, 503)

    def test_missing_mount_is_not_created(self):
        self.assert_unavailable()
        self.assertFalse(self.index.exists())

    def test_health_checks_both_corpora(self):
        with closing(sqlite3.connect(self.index)) as db:
            db.execute("CREATE TABLE senses(word, pos, gloss, ipa, alternate)")
            db.execute("INSERT INTO senses VALUES ('the', 'article', 'definite article', '[]', NULL)")
            db.commit()
            self.assert_unavailable()
            db.execute("CREATE VIRTUAL TABLE sentences USING fts5(text, author UNINDEXED, cc0 UNINDEXED)")
            self.assert_unavailable()
            db.execute("INSERT INTO sentences VALUES ('Read the book.', 'learner', 1)")
            db.commit()
        self.assertEqual(reference_api.health(), {"status": "ok"})


if __name__ == "__main__":
    unittest.main()
