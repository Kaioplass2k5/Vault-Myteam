"""Shared, bounded access to the local llama.cpp model."""
import asyncio
import json
import os

import httpx
from fastapi import HTTPException

_capacity = asyncio.Semaphore(2)


async def _generate(system, payload, response_format=None):
    body = {
        "messages": [{"role": "system", "content": system},
                     {"role": "user", "content": json.dumps(payload, ensure_ascii=False)}],
        "max_tokens": 550,
        "temperature": 0.15,
    }
    if response_format:
        body["response_format"] = response_format
    try:
        await asyncio.wait_for(_capacity.acquire(), timeout=8)
    except asyncio.TimeoutError as exc:
        raise HTTPException(503, "Trợ giảng đang phục vụ lượt khác.") from exc
    try:
        async with httpx.AsyncClient(timeout=100) as client:
            response = await client.post("http://127.0.0.1:8089/v1/chat/completions",
                                         json=body, headers={"Authorization": "Bearer "+os.environ.get("LOCAL_LLM_KEY", "")})
            response.raise_for_status()
            choice = response.json()["choices"][0]
            text = choice["message"]["content"].strip()
            if not text or choice.get("finish_reason") == "length":
                raise ValueError("Incomplete model reply")
            return text
    except (httpx.HTTPError, KeyError, IndexError, AttributeError, ValueError) as exc:
        raise HTTPException(503, "Trợ giảng chưa tạo được phản hồi. Hãy thử lại.") from exc
    finally:
        _capacity.release()


async def ai_text(system: str, payload: dict) -> str:
    return await _generate(system, payload)


async def ai_json(system: str, payload: dict) -> str:
    return await _generate(system, payload, {"type": "json_object"})


async def ai_with_schema(system: str, payload: dict, schema: dict) -> str:
    return await _generate(system, payload, {"type": "json_schema",
                            "json_schema": {"name": "result", "strict": True, "schema": schema}})
