"""Import draft English examples for a cafe lesson from Tatoeba."""

import json
import re
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.parse import urlencode
from urllib.request import urlopen


OUTPUT = Path(__file__).resolve().parent / "drafts" / "cafe.json"
LICENSES = {
    "CC BY 2.0 FR": "https://creativecommons.org/licenses/by/2.0/fr/",
    "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
}
QUERIES = ("coffee please", "tea please", "menu please")


def main():
    rows = json.loads(OUTPUT.read_text("utf-8")) if OUTPUT.exists() else []
    ids = {row["id"] for row in rows}
    texts = {row["text"].casefold() for row in rows}
    initial = len(rows)
    for query in QUERIES:
        params = urlencode(dict(lang="eng", q=query, sort="relevance", limit=12))
        with urlopen("https://api.tatoeba.org/v1/sentences?" + params, timeout=30) as response:
            candidates = json.load(response)["data"]
        for item in candidates:
            sentence = item["text"].strip()
            words = set(re.findall(r"[a-z]+", sentence.casefold()))
            if (item["lang"] != "eng" or item["is_unapproved"] is not False
                    or not item["owner"] or item["license"] not in LICENSES
                    or not set(query.split()).issubset(words)
                    or item["id"] in ids or sentence.casefold() in texts):
                continue
            rows.append(dict(id=item["id"], text=sentence, author=item["owner"],
                             source=f"https://tatoeba.org/en/sentences/show/{item['id']}",
                             license=item["license"], license_url=LICENSES[item["license"]],
                             status="draft"))
            ids.add(item["id"])
            texts.add(sentence.casefold())
    if len(rows) > initial:
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        with NamedTemporaryFile(mode="w", encoding="utf-8", dir=OUTPUT.parent,
                                delete=False) as temp:
            json.dump(rows, temp, ensure_ascii=False, indent=2)
            temp.write("\n")
        Path(temp.name).replace(OUTPUT)
    print(f"Added {len(rows) - initial}; total {len(rows)}")


if __name__ == "__main__":
    main()
