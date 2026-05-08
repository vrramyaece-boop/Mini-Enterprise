# schemas.py — Defines what data goes IN and comes OUT of each API
# Pydantic checks that the data is correct before it hits the database

from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# ───── USER SCHEMAS ─────

class UserCreate(BaseModel):
    """Used when registering a new user — what the user must send"""
    name:     str
    email:    EmailStr       # auto-validates email format
    password: str
    role:     Optional[str] = "employee"  # defaults to employee if not given


class UserOut(BaseModel):
    """What we send BACK to the client — never include password!"""
    id:         int
    name:       str
    email:      str
    role:       str
    is_active:  bool
    created_at: datetime

    class Config:
        from_attributes = True   # lets Pydantic read SQLAlchemy objects directly


# ───── AUTH SCHEMAS ─────

class LoginRequest(BaseModel):
    """Used when logging in"""
    email:    EmailStr
    password: str


class Token(BaseModel):
    """What we return after a successful login"""
    access_token: str
    token_type:   str = "bearer"


# ───── TASK SCHEMAS ─────

class TaskCreate(BaseModel):
    """Used when creating a new task"""
    title:          str
    description:    Optional[str] = None
    status:         Optional[str] = "todo"
    priority:       Optional[str] = "medium"
    due_date:       Optional[datetime] = None
    assigned_to_id: Optional[int] = None


class TaskUpdate(BaseModel):
    """Used when editing a task — all fields optional (only update what's sent)"""
    title:          Optional[str] = None
    description:    Optional[str] = None
    status:         Optional[str] = None
    priority:       Optional[str] = None
    due_date:       Optional[datetime] = None


class TaskAssign(BaseModel):
    """Used only for the assign endpoint"""
    assigned_to_id: int


class TaskOut(BaseModel):
    """What we return when showing a task"""
    id:             int
    title:          str
    description:    Optional[str]
    status:         str
    priority:       str
    due_date:       Optional[datetime]
    created_by_id:  int
    assigned_to_id: Optional[int]
    created_at:     datetime
    updated_at:     datetime

    class Config:
        from_attributes = True
