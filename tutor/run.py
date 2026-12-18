"""Run the private CPU model alongside the tutor API on Windows or Linux."""
import asyncio
import os
import secrets
import shutil

import uvicorn

from model_config import MODEL_PATH


def llama_server():
    if os.name == "nt":
        bundled = next((MODEL_PATH.parent / "llama").rglob("llama-server.exe"), None)
        if bundled:
            return str(bundled)
    binary = shutil.which("llama-server")
    if not binary:
        raise RuntimeError("Install llama-server (Windows: run setup_text.py).")
    return binary


async def serve():
    if not MODEL_PATH.is_file():
        raise RuntimeError("Text model missing. Run setup_text.py.")
    key = secrets.token_urlsafe(32)
    os.environ["LOCAL_LLM_KEY"] = key
    child = await asyncio.create_subprocess_exec(
        llama_server(), "-m", str(MODEL_PATH), "--host", "127.0.0.1", "--port", "8089",
        "-c", "8192", "--parallel", "2", "-ngl", "0", env={**os.environ, "LLAMA_API_KEY": key},
    )
    model_exit = asyncio.create_task(child.wait())
    try:
        api = uvicorn.Server(uvicorn.Config(
            "server:app", host=os.getenv("TUTOR_HOST", "127.0.0.1"), port=8091,
        ))
        api_task = asyncio.create_task(api.serve())
        await asyncio.wait([model_exit, api_task], return_when=asyncio.FIRST_COMPLETED)
        if model_exit.done() and not api.should_exit:
            api.should_exit = True
            await api_task
            raise RuntimeError(f"llama-server stopped with exit code {child.returncode}")
        await api_task
        if not api.started:
            raise RuntimeError("The tutor API failed to start.")
    finally:
        if child.returncode is None:
            child.terminate()
            try:
                await asyncio.wait_for(asyncio.shield(model_exit), timeout=10)
            except asyncio.TimeoutError:
                child.kill()
        await model_exit


if __name__ == "__main__":
    asyncio.run(serve())
