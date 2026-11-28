from pathlib import Path
import hashlib,secrets
root=Path(__file__).resolve().parent
p=root/".env"
config=dict(line.split("=",1) for line in p.read_text(encoding="utf-8-sig").splitlines() if "=" in line) if p.exists() else {}
token=config.get("SPEECH_REWARD_TOKEN")
if not token:
    token=secrets.token_urlsafe(40)
    with p.open("a",encoding="utf-8") as stream: stream.write("\nSPEECH_REWARD_TOKEN="+token+"\n")
digest=hashlib.sha256(token.encode()).hexdigest()
print("insert into public.speech_grader(digest_hex) values ('"+digest+"') on conflict do nothing;")
