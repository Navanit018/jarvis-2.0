import json
from typing import AsyncGenerator
import httpx
from app.config import settings


async def stream_openai(messages: list, model: str) -> AsyncGenerator[str, None]:
    headers = {
        "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": model,
        "messages": messages,
        "stream": True,
    }
    async with httpx.AsyncClient(timeout=60.0) as client:
        async with client.stream(
            "POST",
            f"{settings.OPENAI_BASE_URL}/chat/completions",
            headers=headers,
            json=payload,
        ) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                if line.startswith("data: "):
                    data = line[6:]
                    if data.strip() == "[DONE]":
                        break
                    try:
                        chunk = json.loads(data)
                        delta = chunk["choices"][0]["delta"].get("content", "")
                        if delta:
                            yield delta
                    except (json.JSONDecodeError, KeyError, IndexError):
                        continue


async def stream_ollama(messages: list, model: str) -> AsyncGenerator[str, None]:
    payload = {
        "model": model,
        "messages": messages,
        "stream": True,
    }
    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream(
            "POST",
            f"{settings.OLLAMA_BASE_URL}/api/chat",
            json=payload,
        ) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                if line.strip():
                    try:
                        chunk = json.loads(line)
                        content = chunk.get("message", {}).get("content", "")
                        if content:
                            yield content
                        if chunk.get("done"):
                            break
                    except (json.JSONDecodeError, KeyError):
                        continue


async def stream_chat(messages: list, model: str | None = None) -> AsyncGenerator[str, None]:
    if settings.USE_OLLAMA:
        effective_model = model or settings.OLLAMA_MODEL
        async for token in stream_ollama(messages, effective_model):
            yield token
    else:
        effective_model = model or settings.LLM_MODEL
        async for token in stream_openai(messages, effective_model):
            yield token
