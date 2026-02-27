from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import Todo, User


async def add_todo(user: User, db: AsyncSession, task: str = "", priority: str = "medium", **_) -> dict:
    todo = Todo(user_id=user.id, task=task, priority=priority)
    db.add(todo)
    await db.commit()
    await db.refresh(todo)
    return {"id": todo.id, "task": todo.task, "priority": todo.priority, "completed": todo.completed}


async def list_todos(user: User, db: AsyncSession, **_) -> list:
    result = await db.execute(select(Todo).where(Todo.user_id == user.id).order_by(Todo.created_at.desc()))
    todos = result.scalars().all()
    return [{"id": t.id, "task": t.task, "priority": t.priority, "completed": t.completed} for t in todos]


async def complete_todo(user: User, db: AsyncSession, todo_id: int = 0, **_) -> dict:
    result = await db.execute(select(Todo).where(Todo.id == todo_id, Todo.user_id == user.id))
    todo = result.scalar_one_or_none()
    if not todo:
        return {"error": f"Todo {todo_id} not found"}
    todo.completed = True
    await db.commit()
    return {"id": todo.id, "completed": True}


async def delete_todo(user: User, db: AsyncSession, todo_id: int = 0, **_) -> dict:
    result = await db.execute(select(Todo).where(Todo.id == todo_id, Todo.user_id == user.id))
    todo = result.scalar_one_or_none()
    if not todo:
        return {"error": f"Todo {todo_id} not found"}
    await db.delete(todo)
    await db.commit()
    return {"deleted": todo_id}
