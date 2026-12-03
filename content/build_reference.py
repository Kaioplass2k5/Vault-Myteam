"""Build the English reference index. Run with Python 3 and SQLite FTS5."""
import bz2
import gzip
import json
from pathlib import Path
import shutil
import sqlite3
from tempfile import TemporaryDirectory
from urllib.request import urlopen

CACHE = Path(__file__).resolve().parent / "corpus-cache"
ENGLISH = "https://downloads.tatoeba.org/exports/per_language/eng/"
DICTIONARY = "https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz"


def archive(url):
    path = CACHE / url.rsplit("/", 1)[1]
    if not path.exists():
        partial = path.with_suffix(path.suffix + ".part")
        with urlopen(url, timeout=120) as response, partial.open("wb") as target:
            shutil.copyfileobj(response, target)
            expected = response.headers.get("Content-Length")
        if expected and partial.stat().st_size != int(expected):
            raise ValueError(f"Incomplete download: {url}")
        partial.replace(path)
    return path


def sentences():
    with bz2.open(archive(ENGLISH + "eng_sentences_CC0.tsv.bz2"), "rt", encoding="utf8") as rows:
        public_domain = {line.split("\t", 1)[0] for line in rows}
    with bz2.open(archive(ENGLISH + "eng_sentences_detailed.tsv.bz2"), "rt", encoding="utf8") as rows:
        for line in rows:
            number, lang, text, author, *_ = line.rstrip("\r\n").split("\t")
            if lang == "eng":
                yield int(number), text, author, int(number in public_domain)


def entries():
    with gzip.open(archive(DICTIONARY), "rb") as rows:
        for line in rows:
            entry = json.loads(line)
            if entry["lang_code"] != "en":
                continue
            word = entry["word"]
            ipa = list(dict.fromkeys(s["ipa"] for s in entry.get("sounds", [])
                                     if s.get("ipa") and s.get("form", word) == word))
            for sense in entry.get("senses", []):
                gloss = " › ".join(sense.get("glosses", []))
                if gloss:
                    variants = sense.get("alt_of", [])
                    alternate = variants[0].get("word") if len(variants) == 1 else None
                    yield word, entry["pos"], gloss, json.dumps(ipa, ensure_ascii=False), alternate


def build():
    CACHE.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=CACHE) as stage:
        path = Path(stage) / "reference.sqlite"
        db = sqlite3.connect(path)
        try:
            db.executescript("""
                PRAGMA journal_mode=OFF;
                CREATE VIRTUAL TABLE sentences USING fts5(text, author UNINDEXED, cc0 UNINDEXED);
                CREATE TABLE senses(word TEXT COLLATE NOCASE, pos TEXT, gloss TEXT, ipa TEXT, alternate TEXT);
            """)
            db.executemany("INSERT INTO sentences(rowid,text,author,cc0) VALUES (?,?,?,?)", sentences())
            db.executemany("INSERT INTO senses VALUES (?,?,?,?,?)", entries())
            db.execute("CREATE INDEX by_word ON senses(word)")
            print("Sentences:", db.execute("SELECT count(*) FROM sentences").fetchone()[0])
            print("Definitions:", db.execute("SELECT count(*) FROM senses").fetchone()[0])
            db.commit()
        finally:
            db.close()
        path.replace(CACHE / "reference.sqlite")


if __name__ == "__main__":
    build()
