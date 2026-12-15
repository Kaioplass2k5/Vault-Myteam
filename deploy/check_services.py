"""Probe the same two HTTPS base URLs used by the installed Expo app."""
import argparse
import json
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


def https_base(value):
    parts = urlsplit(value)
    if (parts.scheme != "https" or not parts.hostname or parts.username is not None
            or parts.password is not None or parts.query or parts.fragment):
        raise argparse.ArgumentTypeError("Use an HTTPS base URL with no credentials, query or fragment")
    return value.rstrip("/")


def fetch_json(url, body=None):
    request = Request(url, headers={"Accept": "application/json"})
    if body is not None:
        request.add_header("Content-Type", "application/json")
        request.data = json.dumps(body).encode()
    with urlopen(request, timeout=20) as response:
        if response.geturl() != url:
            raise ValueError(f"Unexpected redirect from {url}")
        return json.load(response)


def check(tutor, reference):
    for service in (tutor, reference):
        if fetch_json(service + "/health").get("status") != "ok":
            raise ValueError(f"Service not ready at {service}")
        print(f"OK   {service}/health")

    for kind, query in (("word", "passport"), ("sentence", "have%20been")):
        rows = fetch_json(f"{reference}/reference?kind={kind}&q={query}")["results"]
        if not rows or not all(row.get("text") and row.get("licenseUrl") for row in rows):
            raise ValueError(f"No attributed results for {kind} search")
        if kind == "word" and not all(row.get("pos") for row in rows):
            raise ValueError("Dictionary entries are missing their part of speech")
        print(f"OK   {kind} search returned {len(rows)} entries")

    try:
        fetch_json(tutor + "/dialogue/turn", {
            "scene": "a1-daily",
            "turns": [{"partner": "What can I get you?", "learner": "A coffee, please."}],
        })
    except HTTPError as exc:
        if exc.code != 401:
            raise
    else:
        raise ValueError("Tutor accepted an anonymous dialogue request")
    print("OK   tutor requires a signed-in learner (HTTP 401)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tutor_url", type=https_base)
    parser.add_argument("reference_url", type=https_base)
    args = parser.parse_args()
    try:
        check(args.tutor_url, args.reference_url)
    except (URLError, TimeoutError, OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
        sys.exit(f"Unable to verify deployment: {exc}")
