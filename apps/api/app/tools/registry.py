from app.tools.notes import create_note, list_notes, delete_note
from app.tools.reminders import create_reminder, list_reminders, delete_reminder
from app.tools.todos import add_todo, list_todos, complete_todo, delete_todo
from app.tools.calculator import calculate
from app.tools.web_search import web_search

TOOL_REGISTRY: dict = {
    "create_note": create_note,
    "list_notes": list_notes,
    "delete_note": delete_note,
    "create_reminder": create_reminder,
    "list_reminders": list_reminders,
    "delete_reminder": delete_reminder,
    "add_todo": add_todo,
    "list_todos": list_todos,
    "complete_todo": complete_todo,
    "delete_todo": delete_todo,
    "calculate": calculate,
    "web_search": web_search,
}

ALLOWED_TOOL_NAMES: frozenset = frozenset(TOOL_REGISTRY.keys())
