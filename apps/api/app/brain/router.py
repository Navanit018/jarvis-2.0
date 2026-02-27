import json
import re
from typing import AsyncGenerator, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from app.brain.prompts import get_system_prompt, LANGUAGE_META
from app.brain.llm_client import stream_chat
from app.models import User, ConversationMessage
from app.schemas import ToolCallEnvelope
from app.tools.registry import TOOL_REGISTRY, ALLOWED_TOOL_NAMES
from app.config import settings
from pydantic import ValidationError


def extract_tool_call(text: str) -> Optional[dict]:
    """Extract and validate a tool call from LLM response text."""
    # Strategy 1: code block with tool_call
    pattern1 = r"```(?:tool_call|json)?\s*(\{.*?\})\s*```"
    match = re.search(pattern1, text, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group(1))
            envelope = ToolCallEnvelope(**data)
            return {"name": envelope.tool_call.name, "arguments": envelope.tool_call.arguments}
        except (json.JSONDecodeError, ValidationError, Exception):
            pass

    # Strategy 2: bare JSON with tool_call key
    pattern2 = r'\{"tool_call"\s*:\s*\{.*?\}\s*\}'
    match = re.search(pattern2, text, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group(0))
            envelope = ToolCallEnvelope(**data)
            return {"name": envelope.tool_call.name, "arguments": envelope.tool_call.arguments}
        except (json.JSONDecodeError, ValidationError, Exception):
            pass

    # Strategy 3: try to parse entire text as JSON
    try:
        data = json.loads(text.strip())
        envelope = ToolCallEnvelope(**data)
        return {"name": envelope.tool_call.name, "arguments": envelope.tool_call.arguments}
    except (json.JSONDecodeError, ValidationError, Exception):
        pass

    return None


async def stream_brain_response(
    user_message: str,
    history: list,
    language: str,
    user: User,
    db: AsyncSession,
) -> AsyncGenerator[dict, None]:
    system_prompt = get_system_prompt(language)
    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history)
    messages.append({"role": "user", "content": user_message})

    full_response = ""
    async for token in stream_chat(messages):
        full_response += token
        yield {"type": "token", "content": token}

    tool_call = extract_tool_call(full_response)
    if tool_call and tool_call["name"] in ALLOWED_TOOL_NAMES:
        tool_name = tool_call["name"]
        tool_args = tool_call.get("arguments", {})
        try:
            tool_fn = TOOL_REGISTRY[tool_name]
            result = await tool_fn(user=user, db=db, **tool_args)
            yield {"type": "tool", "name": tool_name, "result": result}
            summary_messages = messages + [
                {"role": "assistant", "content": full_response},
                {
                    "role": "user",
                    "content": f"Tool '{tool_name}' returned: {json.dumps(result)}. Please summarize the result for the user in {LANGUAGE_META.get(language, LANGUAGE_META['en'])['name']}.",
                },
            ]
            summary = ""
            async for token in stream_chat(summary_messages):
                summary += token
                yield {"type": "token", "content": token}
            full_response = summary
        except Exception as e:
            error_msg = f"Tool execution error: {str(e)}"
            yield {"type": "token", "content": error_msg}
            full_response = error_msg

    updated_history = history + [
        {"role": "user", "content": user_message},
        {"role": "assistant", "content": full_response},
    ]
    yield {"type": "end", "content": "", "history": updated_history}
