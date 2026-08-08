"""Local-only AI adapter. Core PRMS workflows never depend on this service."""
import os
import httpx

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:3b")

async def generate(prompt: str) -> str:
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            response = await client.post(f"{OLLAMA_URL}/api/generate", json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False})
            response.raise_for_status()
            return response.json().get("response", "")
    except Exception:
        return "Local AI is unavailable. Please use the stored health information and consult a qualified healthcare professional."
