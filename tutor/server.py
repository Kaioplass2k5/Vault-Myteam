"""LingoCraft tutor API, backed by private speech and text models."""
import asyncio
import base64
import io
import wave
import difflib
import json
import os
import re
import subprocess
from functools import lru_cache
from contextlib import asynccontextmanager
from pathlib import Path

import httpx
import imageio_ffmpeg
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool
from vosk import KaldiRecognizer, Model

ROOT = Path(__file__).resolve().parent
settings = {}
env_file = ROOT.parent / "mobile/.env.local"
if env_file.exists():
    for line in env_file.read_text(encoding="utf-8-sig").splitlines():
        if "=" in line:
            key, value = line.split("=", 1)
            settings[key] = value.strip()
private_env=ROOT/".env"
if private_env.exists():
    for line in private_env.read_text(encoding="utf-8-sig").splitlines():
        if "=" in line and not line.startswith("#"):
            name,value=line.split("=",1)
            os.environ.setdefault(name,value.strip())
URL = os.environ.get("SUPABASE_URL") or settings.get("EXPO_PUBLIC_SUPABASE_URL", "")
KEY = os.environ.get("SUPABASE_PUBLISHABLE_KEY") or settings.get("EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "")
@asynccontextmanager
async def lifespan(app):
    if not URL or not KEY:
        raise RuntimeError("Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY for tutor authentication.")
    await run_in_threadpool(speech_model)
    yield

app = FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=os.environ.get("APP_ORIGINS",
    "http://127.0.0.1:8765,http://localhost:8765,http://localhost:8081,http://127.0.0.1:8081").split(","),
    allow_methods=["POST"], allow_headers=["Authorization","Content-Type"])
slots = asyncio.Semaphore(2)
phrases = {"daily":"Good morning. Nice to meet you.", "office":"Thanks for your help.",
           "exam":"Please confirm your attendance."}

@app.get("/health", include_in_schema=False)
async def health():
    # The ASGI lifespan has already loaded Vosk before this route can serve.
    try:
        async with httpx.AsyncClient(timeout=2, trust_env=False) as client:
            response = await client.get("http://127.0.0.1:8089/health")
            response.raise_for_status()
            if response.json().get("status") == "ok":
                return {"status": "ok"}
    except (httpx.HTTPError, ValueError, AttributeError):
        pass
    raise HTTPException(503, "Text model unavailable")

async def authenticated(request: Request, authorization: str = Header("")):
    if not authorization.startswith("Bearer "):
        raise HTTPException(401)
    headers = {"Authorization":authorization,"apikey":KEY}
    async with httpx.AsyncClient(timeout=8) as client:
        r = await client.get(URL+"/auth/v1/user", headers=headers)
    if r.status_code != 200:
        raise HTTPException(401)
    request.state.user = r.json()
    return headers

@lru_cache(maxsize=1)
def speech_model():
    return Model(str(ROOT/"models/vosk-model-small-en-us-0.15"))

def pcm_audio(payload):
    ff = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-nostdin","-v","error","-protocol_whitelist","pipe",
        "-i","pipe:0","-t","16","-vn","-ar","16000","-ac","1","-f","s16le","pipe:1"],
        input=payload,capture_output=True,timeout=12)
    if ff.returncode or len(ff.stdout)<3200:
        raise HTTPException(422,"Không đọc được bản thu.")
    return ff.stdout

def assess(pcm, reference):
    rec = KaldiRecognizer(speech_model(),16000)
    rec.SetWords(True)
    chunks=[]
    for start in range(0,len(pcm),8000):
        if rec.AcceptWaveform(pcm[start:start+8000]):
            chunks.extend(json.loads(rec.Result()).get("result",[]))
    chunks.extend(json.loads(rec.FinalResult()).get("result",[]))
    words = re.findall("[a-z']+",reference.lower())
    actual = [w["word"] for w in chunks]
    matcher = difflib.SequenceMatcher(None,words,actual,autojunk=False)
    matched = {i+k for i,_,length in matcher.get_matching_blocks() for k in range(length)}
    return {"method":"recognition","score": round(100*len(matched)/max(len(words),len(actual),1)), "transcript":" ".join(actual),
            "words":[{"word":w,"ok":i in matched} for i,w in enumerate(words)]}

async def read_pcm(request):
    buf=bytearray()
    async for chunk in request.stream():
        if len(buf)+len(chunk)>3_000_000: raise HTTPException(413)
        buf.extend(chunk)
    return await run_in_threadpool(pcm_audio,bytes(buf))

@app.post("/dialogue/transcribe")
async def dialogue_transcribe(request:Request,headers=Depends(authenticated)):
    async with slots:
        pcm=await read_pcm(request)
        result=await run_in_threadpool(assess,pcm,"")
        return {"text":result["transcript"]}

@app.post("/speech/{phrase}")
async def speech(phrase:str,request:Request,headers=Depends(authenticated)):
    if phrase not in phrases: raise HTTPException(404)
    async with slots:
        pcm=await read_pcm(request)
        azure_key=os.environ.get("AZURE_SPEECH_KEY")
        region=os.environ.get("AZURE_SPEECH_REGION","")
        if azure_key and re.fullmatch("[a-z0-9-]+",region):
            stream=io.BytesIO()
            with wave.open(stream,"wb") as wav:
                wav.setparams((1,2,16000,0,"NONE","not compressed"))
                wav.writeframes(pcm)
            config={"ReferenceText":phrases[phrase],"GradingSystem":"HundredMark","Granularity":"Phoneme","EnableMiscue":True}
            async with httpx.AsyncClient(timeout=12) as client:
                r=await client.post(f"https://{region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1",
                    params={"language":"en-US","format":"detailed"},headers={"Ocp-Apim-Subscription-Key":azure_key,
                    "Content-Type":"audio/wav; codecs=audio/pcm; samplerate=16000",
                    "Pronunciation-Assessment":base64.b64encode(json.dumps(config).encode()).decode()},content=stream.getvalue())
            if not r.is_success: raise HTTPException(503,"Speech service unavailable")
            best=r.json().get("NBest") or []
            if not best: raise HTTPException(422,"No speech recognized")
            result=best[0]
            detail=result.get("PronunciationAssessment",result)
            words=[]
            for word in result.get("Words",[]):
                metric=word.get("PronunciationAssessment",word)
                words.append({"word":word["Word"],"ok":metric.get("AccuracyScore",0)>=70 and metric.get("ErrorType","None")=="None"})
            result={"method":"pronunciation","score":round(detail["PronScore"]),"words":words,"transcript":result.get("Display","")}
        else:
            result=await run_in_threadpool(assess,pcm,phrases[phrase])
        token=os.environ.get("SPEECH_REWARD_TOKEN")
        if result["score"]>=70 and token:
            async with httpx.AsyncClient(headers=headers,timeout=6) as db:
                reward=await db.post(URL+"/rest/v1/rpc/reward_verified_speech",json={"grader_token":token,"phrase_code":phrase,"score":result["score"]})
                reward.raise_for_status()
                result["xp"]=reward.json()
        return result

from uuid import UUID
explanation_cache: dict[str,str] = {}

class Explanation(BaseModel):
    question_id: UUID

@app.post("/explain")
async def explain(body:Explanation,headers=Depends(authenticated)):
    qid=str(body.question_id)
    async with httpx.AsyncClient(headers=headers,timeout=8) as db:
        res=await db.post(URL+"/rest/v1/rpc/my_mistake_context",json={"qid":qid})
        res.raise_for_status()
        rows=res.json()
        if not rows: raise HTTPException(404)
        prompt,choice,answer=(rows[0][key] for key in ("prompt","choice","answer"))
    cache_key=json.dumps([prompt,choice,answer],ensure_ascii=False)
    if cache_key in explanation_cache:
        return {"text":explanation_cache[cache_key]}
    messages=[{"role":"system","content":"Bạn dạy tiếng Anh A1 cho người Việt. Giải thích ngắn gọn bằng tiếng Việt: đáp án đúng nghĩa là gì và vì sao đáp án đã chọn không phù hợp. Tối đa hai câu. Không đổi đáp án."},
        {"role":"user","content":json.dumps({"câu hỏi":prompt,"đã chọn":choice,"đáp án đúng":answer},ensure_ascii=False)}]
    try:
        async with slots, httpx.AsyncClient(timeout=45) as llm:
            r=await llm.post("http://127.0.0.1:8089/v1/chat/completions",headers={"Authorization":"Bearer "+os.environ.get("LOCAL_LLM_KEY","")},json={"messages":messages,"max_tokens":115,"temperature":0.1})
            r.raise_for_status()
            text=" ".join(r.json()["choices"][0]["message"]["content"].split())
            if not text: raise HTTPException(503)
            if len(explanation_cache)>=512: explanation_cache.clear()
            explanation_cache[cache_key]=text
            return {"text":text}
    except httpx.HTTPError: raise HTTPException(503,"Trợ giảng đang bận.")

from billing import billing_router
app.include_router(billing_router(authenticated, URL))

from context_dictionary import context_router
from dialogue_ai import dialogue_router, Response as DialogueResponse
from editor_ai import editor_router, Question as EditorialQuestion
from grammar_ai import grammar_router, WritingFeedback
from local_ai import ai_text, ai_with_schema
from track_practice import track_router


def structured(model):
    schema = model.model_json_schema()
    return lambda system, payload: ai_with_schema(system, payload, schema)


app.include_router(context_router(authenticated, ai_with_schema))
app.include_router(track_router(authenticated))
app.include_router(dialogue_router(authenticated, structured(DialogueResponse)))
app.include_router(editor_router(authenticated, structured(EditorialQuestion)))
app.include_router(grammar_router(authenticated, ai_text, structured(WritingFeedback)))
