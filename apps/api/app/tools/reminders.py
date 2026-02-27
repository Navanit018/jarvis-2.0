from datetime import datetime
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import Reminder, User


async def create_reminder(user: User, db: AsyncSession, message: str = "", due_at: Optional[str] = None, **_) -> dict:
    due_dt = None
    if due_at:
        try:
            due_dt = datetime.fromisoformat(due_at)
        except ValueError:
            pass
    reminder = Reminder(user_id=user.id, message=message, due_at=due_dt)
    db.add(reminder)
    await db.commit()
    await db.refresh(reminder)
    return {
        "id": reminder.id,
        "message": reminder.message,
        "due_at": reminder.due_at.isoformat() if reminder.due_at else None,
        "completed": reminder.completed,
    }


async def list_reminders(user: User, db: AsyncSession, **_) -> list:
    result = await db.execute(select(Reminder).where(Reminder.user_id == user.id).order_by(Reminder.created_at.desc()))
    reminders = result.scalars().all()
    return [
        {
            "id": r.id,
            "message": r.message,
            "due_at": r.due_at.isoformat() if r.due_at else None,
            "completed": r.completed,
        }
        for r in reminders
    ]


async def delete_reminder(user: User, db: AsyncSession, reminder_id: int = 0, **_) -> dict:
    result = await db.execute(select(Reminder).where(Reminder.id == reminder_id, Reminder.user_id == user.id))
    reminder = result.scalar_one_or_none()
    if not reminder:
        return {"error": f"Reminder {reminder_id} not found"}
    await db.delete(reminder)
    await db.commit()
    return {"deleted": reminder_id}
