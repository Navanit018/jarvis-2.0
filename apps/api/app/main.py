from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.auth.router import router as auth_router
from app.brain.router import extract_tool_call
from app.api.routes import router as api_router
from app.ws.handler import websocket_chat

app = FastAPI(title="JARVIS 2.0 API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(api_router)


@app.get("/health")
async def health():
    return {"status": "ok", "version": "2.0.0"}


@app.websocket("/ws/chat")
async def ws_chat(websocket: WebSocket):
    await websocket_chat(websocket)
