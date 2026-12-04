# NudgeNest AI

A personal productivity dashboard with task management, daily planning, shopping lists, and a local AI assistant powered by Ollama.

## Requirements

- Node.js 20+
- Python 3.11+
- Ollama running locally

## Setup

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Ollama

Install the configured model:

```powershell
ollama pull qwen2.5:3b
ollama serve
```

Optional environment variables:

- `OLLAMA_URL`: Ollama chat API URL (default: `http://localhost:11434/api/chat`)
- `OLLAMA_MODEL`: Ollama model name (default: `qwen2.5:3b`)
- `NUDGENEST_CORS_ORIGINS`: comma-separated frontend origins
