# models.py — Defines the database tables as Python classes

from sqlalchemy import Column, Integer, String, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class User(Base):
    __tablename__ = "users"  # actual table name in DB

    id              = Column(Integer, primary_key=True, index=True)
    name            = Column(String(100), nullable=False)
    email           = Column(String(100), unique=True, nullable=False)   # no two users can share email
    hashed_password = Column(String(255), nullable=False)                # never store plain password
    role            = Column(String(20), default="employee")             # admin / manager / employee
    is_active       = Column(Boolean, default=True)
    created_at      = Column(DateTime, default=datetime.utcnow)
    updated_at      = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # one user can create many tasks, one user can be assigned many tasks
    tasks_created  = relationship("Task", foreign_keys="Task.created_by_id", back_populates="creator")
    tasks_assigned = relationship("Task", foreign_keys="Task.assigned_to_id", back_populates="assignee")


class Task(Base):
    __tablename__ = "tasks"

    id             = Column(Integer, primary_key=True, index=True)
    title          = Column(String(200), nullable=False)                 # required field
    description    = Column(Text, nullable=True)
    status         = Column(String(20), default="todo")                  # todo / in_progress / done
    priority       = Column(String(20), default="medium")               # low / medium / high
    due_date       = Column(DateTime, nullable=True)

    # Foreign keys — link tasks to users
    created_by_id  = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_to_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    created_at     = Column(DateTime, default=datetime.utcnow)
    updated_at     = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # relationships — lets us do task.creator.name instead of a separate query
    creator  = relationship("User", foreign_keys=[created_by_id], back_populates="tasks_created")
    assignee = relationship("User", foreign_keys=[assigned_to_id], back_populates="tasks_assigned")
