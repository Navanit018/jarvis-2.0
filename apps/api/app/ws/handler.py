import json
from fastapi import WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from app.auth.dependencies import resolve_user_from_token
from app.brain.prompts import get_bcp47, LANGUAGE_META
from app.brain.router import stream_brain_response
from app.database import AsyncSessionLocal
from app.models import ConversationMessage, User
from app.config import settings


async def websocket_chat(websocket: WebSocket):
    token = websocket.query_params.get("token")
    await websocket.accept()

    async with AsyncSessionLocal() as db:
        user = await resolve_user_from_token(token or "", db)
        if not user:
            await websocket.send_json({"type": "error", "content": "Unauthorized"})
            await websocket.close(code=4001)
            return

        result = await db.execute(
            select(ConversationMessage)
            .where(ConversationMessage.user_id == user.id)
            .order_by(ConversationMessage.created_at.asc())
            .limit(settings.CONVERSATION_HISTORY_LIMIT)
        )
        messages = result.scalars().all()
        history = [{"role": m.role, "content": m.content} for m in messages]

        language = user.language
        await websocket.send_json({
            "type": "config",
            "language": language,
            "bcp47": get_bcp47(language),
            "languages": {k: v["native"] for k, v in LANGUAGE_META.items()},
        })

        try:
            while True:
                data = await websocket.receive_json()
                msg_type = data.get("type", "chat")

                if msg_type == "set_language":
                    new_lang = data.get("language", "en")
                    if new_lang in LANGUAGE_META:
                        user.language = new_lang
                        language = new_lang
                        await db.commit()
                    await websocket.send_json({
                        "type": "config",
                        "language": language,
                        "bcp47": get_bcp47(language),
                        "languages": {k: v["native"] for k, v in LANGUAGE_META.items()},
                    })

                elif msg_type == "chat":
                    user_message = data.get("message", "").strip()
                    if not user_message:
                        continue

                    new_history = history
                    async for event in stream_brain_response(user_message, history, language, user, db):
                        await websocket.send_json(event)
                        if event["type"] == "end":
                            new_history = event.get("history", history)

                    history = new_history

                    # Save messages to DB
                    user_msg = ConversationMessage(
                        user_id=user.id, role="user", content=user_message, language=language
                    )
                    assistant_msg = ConversationMessage(
                        user_id=user.id,
                        role="assistant",
                        content=history[-1]["content"] if history else "",
                        language=language,
                    )
                    db.add(user_msg)
                    db.add(assistant_msg)
                    await db.commit()

                    # Trim old messages
                    count_result = await db.execute(
                        select(ConversationMessage).where(ConversationMessage.user_id == user.id)
                    )
                    all_msgs = count_result.scalars().all()
                    if len(all_msgs) > settings.CONVERSATION_HISTORY_LIMIT:
                        oldest_ids = sorted([m.id for m in all_msgs])[: len(all_msgs) - settings.CONVERSATION_HISTORY_LIMIT]
                        await db.execute(
                            delete(ConversationMessage).where(ConversationMessage.id.in_(oldest_ids))
                        )
                        await db.commit()

        except WebSocketDisconnect:
            pass
        except Exception as e:
            try:
                await websocket.send_json({"type": "error", "content": str(e)})
            except Exception:
                pass
