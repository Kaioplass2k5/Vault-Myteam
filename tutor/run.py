from pathlib import Path
import subprocess,sys,os,secrets
os.environ['LOCAL_LLM_KEY']=secrets.token_urlsafe(32)
root=Path(__file__).resolve().parent
exe=next((root/"models/llama").rglob("llama-server.exe"))
model=root/"models/qwen2.5-1.5b-instruct-q4_k_m.gguf"
with subprocess.Popen([str(exe),"-m",str(model),"--host","127.0.0.1","--port","8089","-c","2048","-ngl","0","--api-key",os.environ["LOCAL_LLM_KEY"]]) as llm:
    try:
        subprocess.run([sys.executable,"-m","uvicorn","server:app","--host",os.environ.get("TUTOR_HOST","127.0.0.1"),"--port","8091"],cwd=root,check=True)
    finally:
        llm.terminate()
