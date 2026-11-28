from pathlib import Path
import urllib.request
import tempfile
import zipfile

target = Path(__file__).parent / "models"
name = "vosk-model-small-en-us-0.15"
if not (target / name / "am/final.mdl").exists():
    target.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        archive = Path(tmp) / "model.zip"
        urllib.request.urlretrieve(f"https://alphacephei.com/vosk/models/{name}.zip", archive)
        with zipfile.ZipFile(archive) as z:
            for member in z.namelist():
                if not (target / member).resolve().is_relative_to(target.resolve()):
                    raise ValueError("Invalid archive")
            z.extractall(target)
