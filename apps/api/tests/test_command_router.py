import pytest
from app.brain.router import extract_tool_call
from app.schemas import ToolCallEnvelope
from pydantic import ValidationError


def test_extract_valid_tool_call_code_block():
    text = '```tool_call\n{"tool_call": {"name": "calculate", "arguments": {"expression": "2+2"}}}\n```'
    result = extract_tool_call(text)
    assert result is not None
    assert result["name"] == "calculate"
    assert result["arguments"]["expression"] == "2+2"


def test_extract_embedded_tool_call():
    text = 'Sure! ```tool_call\n{"tool_call": {"name": "list_notes", "arguments": {}}}\n``` Done.'
    result = extract_tool_call(text)
    assert result is not None
    assert result["name"] == "list_notes"


def test_extract_no_tool_call():
    text = "Hello! How can I help you today?"
    result = extract_tool_call(text)
    assert result is None


def test_extract_reminder_tool_call():
    text = '```json\n{"tool_call": {"name": "create_reminder", "arguments": {"message": "Buy milk", "due_at": null}}}\n```'
    result = extract_tool_call(text)
    assert result is not None
    assert result["name"] == "create_reminder"
    assert result["arguments"]["message"] == "Buy milk"


def test_extract_no_args_tool_call():
    text = '{"tool_call": {"name": "list_todos", "arguments": {}}}'
    result = extract_tool_call(text)
    assert result is not None
    assert result["name"] == "list_todos"
    assert result["arguments"] == {}


def test_extract_web_search_tool_call():
    text = '```tool_call\n{"tool_call": {"name": "web_search", "arguments": {"query": "Python tutorials"}}}\n```'
    result = extract_tool_call(text)
    assert result is not None
    assert result["name"] == "web_search"
    assert result["arguments"]["query"] == "Python tutorials"


def test_extract_invalid_json():
    text = "```tool_call\n{invalid json here}\n```"
    result = extract_tool_call(text)
    assert result is None


def test_extract_nepali_text_no_tool_call():
    text = "नमस्ते! मैं JARVIS 2.0 हूँ। आपकी कैसे मदद कर सकता हूँ?"
    result = extract_tool_call(text)
    assert result is None


def test_pydantic_validation_tool_call_envelope():
    valid = {"tool_call": {"name": "calculate", "arguments": {"expression": "1+1"}}}
    envelope = ToolCallEnvelope(**valid)
    assert envelope.tool_call.name == "calculate"
    assert envelope.tool_call.arguments["expression"] == "1+1"


def test_dangerous_tool_blocked():
    from app.tools.registry import ALLOWED_TOOL_NAMES
    dangerous_tools = ["exec", "eval", "os_system", "subprocess", "__import__"]
    for tool in dangerous_tools:
        assert tool not in ALLOWED_TOOL_NAMES
