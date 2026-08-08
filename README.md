# Patient Record Management System (PRMS)

A responsive healthcare portal prototype with a patient dashboard, offline-friendly interactions, charts, appointment workflows, medical record views, and a local-only AI integration boundary.

## Run the frontend

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Run the FastAPI backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The backend blueprint uses SQLite-compatible SQLAlchemy models and can be moved to PostgreSQL by changing the database URL. Add JWT auth and route-level role dependencies before handling production medical data.

## Local AI only

PRMS never calls cloud AI APIs. Install Ollama locally, then download a small model such as `llama3.2:3b`. Configure `OLLAMA_URL` and `OLLAMA_MODEL` in the backend environment. If Ollama is unavailable, the backend returns a safe deterministic fallback and core records, charts, appointments, and reminders remain usable.

## Safety

This is an educational capstone interface, not a clinical system. AI output is informational and is not a diagnosis. Consult a qualified healthcare professional for medical decisions or urgent symptoms.
