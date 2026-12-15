"""Install the pinned GGUF; Windows development also uses the bundled CPU runtime."""
import os
import urllib.request
import tempfile
from pathlib import Path

from model_config import MODEL_PATH, MODEL_URL, MODEL_SHA256
from setup_model import download, extract


def install_text():
    root = MODEL_PATH.parent
    root.mkdir(exist_ok=True, parents=True)
    if os.name == "nt" and not any((root / "llama").rglob("llama-server.exe")):
        with tempfile.TemporaryDirectory() as tmp:
            archive = Path(tmp) / "llama-win.zip"
            urllib.request.urlretrieve(
                "https://github.com/ggml-org/llama.cpp/releases/download/b12823/llama-b12823-bin-win-cpu-x64.zip", archive,
            )
            extract(archive, root / "llama")
    if MODEL_PATH.is_file():
        return
    # Reuse the partial filename after a killed download. Only publish a verified file.
    partial = MODEL_PATH.with_suffix(".part")
    try:
        print("Downloading Qwen text model (2.50 GB)...", flush=True)
        download(MODEL_URL, partial, MODEL_SHA256)
        partial.replace(MODEL_PATH)
    finally:
        partial.unlink(missing_ok=True)


if __name__ == "__main__":
    install_text()
