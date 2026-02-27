# JARVIS 2.0 🤖

A production-ready, multilingual AI voice assistant monorepo with real-time voice interaction.

## Features

- 🎙️ **Voice Input**: Push-to-talk and continuous listening modes
- 📝 **Live Transcript**: Interim and final speech results in real-time
- 🔊 **Text-to-Speech**: Browser SpeechSynthesis speaks responses back
- ⚡ **Streaming**: Token-by-token LLM responses via WebSocket
- 🌍 **Multilingual**: English, Nepali, Hindi, Bengali, Spanish
- 🔤 **Transliteration**: Roman/Latin input for Nepali, Hindi, Bengali
- 🧠 **Smart Brain**: OpenAI-compatible API or local Ollama
- 🛠️ **Tools**: Notes, Reminders, Todos, Calculator, Web Search
- 🔐 **Auth**: Email/password + JWT
- 🗄️ **Database**: PostgreSQL with Alembic migrations
- 🐳 **Docker**: Full containerization with health checks

## Quick Start (Docker Compose)

```bash
# Clone the repo
git clone https://github.com/Navanit018/jarvis-2.0.git
cd jarvis-2.0

# Configure environment
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
# Edit apps/api/.env and set OPENAI_API_KEY

# Start all services
docker compose up --build

# Visit http://localhost:3000
```

## Manual Development Setup

### Backend (Python 3.11+)

```bash
cd apps/api
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your settings

# Run migrations (requires PostgreSQL)
alembic upgrade head

# Start API server
uvicorn app.main:app --reload --port 8000
```

### Frontend (Node.js 20+)

```bash
cd apps/web
npm install
cp .env.example .env.local
npm run dev
# Visit http://localhost:3000
```

## Environment Variables

### Backend (`apps/api/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `OPENAI_API_KEY` | - | Your OpenAI API key |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible endpoint |
| `LLM_MODEL` | `gpt-4o-mini` | Model to use |
| `USE_OLLAMA` | `false` | Use local Ollama instead |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama endpoint |
| `OLLAMA_MODEL` | `llama3.1` | Ollama model name |
| `JWT_SECRET` | - | Secret for JWT signing |
| `DATABASE_URL` | - | PostgreSQL connection URL |
| `CORS_ORIGINS` | `http://localhost:3000` | Allowed origins |
| `CONVERSATION_HISTORY_LIMIT` | `50` | Messages to keep per user |

### Frontend (`apps/web/.env.local`)

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | API server URL |
| `NEXT_PUBLIC_WS_URL` | `ws://localhost:8000` | WebSocket server URL |

## Supported Languages

| Code | Language | Native | BCP-47 |
|------|----------|--------|--------|
| `en` | English | English | `en-US` |
| `ne` | Nepali | नेपाली | `ne-NP` |
| `hi` | Hindi | हिन्दी | `hi-IN` |
| `bn` | Bengali | বাংলা | `bn-BD` |
| `es` | Spanish | Español | `es-ES` |

## Deployment

### Render

```bash
# Use the render.yaml blueprint
# Set environment variables in Render dashboard
```

See `infra/deploy/render.yaml` for the full configuration.

### Railway

```bash
# Use the railway.json configuration
railway up
```

See `infra/deploy/railway.json`.

### VPS (Ubuntu)

```bash
# Run the setup script
chmod +x infra/deploy/vps-setup.sh
sudo ./infra/deploy/vps-setup.sh yourdomain.com
```

## Running Tests

```bash
cd apps/api
pip install -r requirements.txt
pip install aiosqlite  # for SQLite test DB
pytest tests/ -v
```

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Next.js)                   │
│  Web Speech API ──► VoiceAssistant ──► WebSocket        │
│  SpeechSynthesis ◄── TTS Hook      ◄── Streaming        │
└──────────────────────────┬──────────────────────────────┘
                           │ WebSocket /ws/chat
┌──────────────────────────▼──────────────────────────────┐
│                    FastAPI Backend                       │
│  WS Handler ──► Brain Router ──► LLM Client (OpenAI)    │
│                      │                                   │
│                 Tool Registry                            │
│    Notes / Reminders / Todos / Calculator / Search       │
│                      │                                   │
│              PostgreSQL Database                         │
└─────────────────────────────────────────────────────────┘
```

## License

MIT
