from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import Note, User


async def create_note(user: User, db: AsyncSession, title: str = "", content: str = "", **_) -> dict:
    note = Note(user_id=user.id, title=title, content=content)
    db.add(note)
    await db.commit()
    await db.refresh(note)
    return {"id": note.id, "title": note.title, "content": note.content, "created_at": note.created_at.isoformat()}


async def list_notes(user: User, db: AsyncSession, **_) -> list:
    result = await db.execute(select(Note).where(Note.user_id == user.id).order_by(Note.created_at.desc()))
    notes = result.scalars().all()
    return [{"id": n.id, "title": n.title, "content": n.content, "created_at": n.created_at.isoformat()} for n in notes]


async def delete_note(user: User, db: AsyncSession, note_id: int = 0, **_) -> dict:
    result = await db.execute(select(Note).where(Note.id == note_id, Note.user_id == user.id))
    note = result.scalar_one_or_none()
    if not note:
        return {"error": f"Note {note_id} not found"}
    await db.delete(note)
    await db.commit()
    return {"deleted": note_id}
