from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path

app = FastAPI(title="PRMS API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
def health():
    return {"status": "ok", "service": "prms-api", "ai_mode": "local-fallback"}

@app.get("/api/records")
def records():
    return {"items": [], "message": "Connect this endpoint to the SQLAlchemy repository for persisted records."}

@app.get("/api/ai/status")
def ai_status():
    return {"provider": "ollama", "available": False, "fallback": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
