"""Read-only English reference service for the Expo library."""
from contextlib import closing
import json
from pathlib import Path
import sqlite3
from typing import Literal
from urllib.parse import quote

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

INDEX = Path(__file__).resolve().parent / "corpus-cache" / "reference.sqlite"
PAGE = 12
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["GET"])
LICENSES = {
    "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
    "CC BY 2.0 FR": "https://creativecommons.org/licenses/by/2.0/fr/",
    "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
}


@app.get("/reference")
def lookup(kind: Literal["word", "sentence"], q: str = Query(min_length=1, max_length=80),
           after: int = Query(default=0, ge=0, le=2**63-1)):
    term = q.strip()
    if not term or not any(c.isalnum() for c in term):
        raise HTTPException(422, "Enter a word or phrase")
    if not INDEX.is_file():
        raise HTTPException(503, "Build the reference index first")
    with closing(sqlite3.connect(INDEX.as_uri() + "?mode=ro", uri=True)) as db:
        if kind == "word":
            rows = db.execute("""SELECT rowid, word, pos, gloss, ipa, alternate FROM senses
                WHERE word=? AND rowid>? ORDER BY rowid LIMIT ?""", (term, after, PAGE+1)).fetchall()
            results = []
            for i, word, pos, gloss, raw_ipa, alternate in rows[:PAGE]:
                ipa = json.loads(raw_ipa)
                if not ipa and alternate:
                    variants = db.execute("""SELECT DISTINCT ipa FROM senses
                        WHERE word=? AND word=? COLLATE BINARY AND pos=? AND ipa!='[]'""",
                                          (alternate, alternate, pos))
                    ipa = list(dict.fromkeys(p for (raw,) in variants for p in json.loads(raw)))
                results.append(dict(id=i, title=word+" · "+pos, word=word, pos=pos, ipa=ipa,
                                    text=gloss, author="Wiktionary · Kaikki",
                                    source="https://en.wiktionary.org/wiki/"+quote(word, safe="")+"#English",
                                    license="CC BY-SA 4.0"))
        else:
            phrase = '"' + term.replace('"', '""') + '"'
            rows = db.execute("""SELECT rowid, text, author, cc0 FROM sentences
                WHERE sentences MATCH ? AND rowid>? ORDER BY rowid LIMIT ?""",
                              (phrase, after, PAGE+1)).fetchall()
            results = [dict(id=i, title="", text=text, author=author or "Tatoeba",
                            source=f"https://tatoeba.org/en/sentences/show/{i}",
                            license="CC0 1.0" if cc0 else "CC BY 2.0 FR")
                       for i,text,author,cc0 in rows[:PAGE]]
    for row in results:
        row["licenseUrl"] = LICENSES[row["license"]]
    return {"results": results, "next": results[-1]["id"] if len(rows)>PAGE else None}
