from pathlib import Path
import urllib.request, zipfile
import hashlib
from model_config import MODEL_PATH, MODEL_URL, MODEL_SHA256
root=Path(__file__).parent/"models"
root.mkdir(exist_ok=True)
archive=root/"llama-win.zip"
exe=root/"llama"
if not list(exe.rglob("llama-server.exe")):
    urllib.request.urlretrieve("https://github.com/ggml-org/llama.cpp/releases/download/b12823/llama-b12823-bin-win-cpu-x64.zip",archive)
    with zipfile.ZipFile(archive) as z:
        if any(not (exe/member).resolve().is_relative_to(exe.resolve()) for member in z.namelist()):
            raise ValueError("Invalid archive")
        z.extractall(exe)
    archive.unlink()
model=MODEL_PATH
if not model.exists():
    tmp=model.with_suffix(".part")
    urllib.request.urlretrieve(MODEL_URL,tmp)
    digest=hashlib.sha256()
    with tmp.open("rb") as source:
        for chunk in iter(lambda: source.read(1024*1024), b""):
            digest.update(chunk)
    if digest.hexdigest()!=MODEL_SHA256:
        raise ValueError("Incomplete or unexpected model download")
    tmp.replace(model)
