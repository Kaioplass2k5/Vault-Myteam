"""Install the pinned speech model into the reusable models directory."""
import hashlib
import shutil
import tempfile
import urllib.request
import zipfile
from pathlib import Path

from model_config import MODEL_PATH

VOSK_NAME = "vosk-model-small-en-us-0.15"
VOSK_SHA256 = "30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498"


def download(url, target, sha256):
    digest = hashlib.sha256()
    with urllib.request.urlopen(url, timeout=90) as source, target.open("wb") as out:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
            out.write(chunk)
    if digest.hexdigest() != sha256:
        raise ValueError(f"Unexpected checksum for {target.name}")


def extract(archive, destination):
    with zipfile.ZipFile(archive) as data:
        for member in data.namelist():
            if not (destination / member).resolve().is_relative_to(destination.resolve()):
                raise ValueError("Invalid archive path")
        data.extractall(destination)


def install_speech(models):
    target = models / VOSK_NAME
    if all((target / file).is_file() for file in ("am/final.mdl", "conf/model.conf", "graph/Gr.fst", "ivector/final.ie")):
        return
    models.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=models) as tmp:
        staging = Path(tmp)
        archive = staging / "vosk.zip"
        print("Downloading Vosk speech model...", flush=True)
        download(f"https://alphacephei.com/vosk/models/{VOSK_NAME}.zip", archive, VOSK_SHA256)
        extract(archive, staging)
        if target.exists():
            shutil.copytree(staging / VOSK_NAME, target, dirs_exist_ok=True)
        else:
            (staging / VOSK_NAME).replace(target)


if __name__ == "__main__":
    install_speech(MODEL_PATH.parent)
