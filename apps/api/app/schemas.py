from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    display_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    email: str
    display_name: Optional[str] = None
    language: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UserLanguageUpdate(BaseModel):
    language: str


class UserProfileUpdate(BaseModel):
    display_name: Optional[str] = None


class NoteCreate(BaseModel):
    title: str
    content: str


class NoteOut(BaseModel):
    id: int
    title: str
    content: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ReminderCreate(BaseModel):
    message: str
    due_at: Optional[datetime] = None


class ReminderOut(BaseModel):
    id: int
    message: str
    due_at: Optional[datetime] = None
    completed: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class TodoCreate(BaseModel):
    task: str
    priority: str = "medium"


class TodoOut(BaseModel):
    id: int
    task: str
    priority: str
    completed: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ToolCallRequest(BaseModel):
    name: str
    arguments: dict = {}


class ToolCallEnvelope(BaseModel):
    tool_call: ToolCallRequest
