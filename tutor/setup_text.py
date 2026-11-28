from pathlib import Path
import urllib.request, zipfile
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
model=root/"qwen2.5-1.5b-instruct-q4_k_m.gguf"
if not model.exists():
    tmp=model.with_suffix(".part")
    urllib.request.urlretrieve("https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf",tmp)
    tmp.replace(model)
