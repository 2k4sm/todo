from datetime import datetime

from pydantic import BaseModel


class TaskCreate(BaseModel):
    title: str
    notes: str | None = None
    due_at: datetime | None = None
    priority: int = 0
    tags: list[str] = []


class TaskUpdate(BaseModel):
    title: str | None = None
    notes: str | None = None
    due_at: datetime | None = None
    priority: int | None = None
    tags: list[str] | None = None
    completed_at: datetime | None = None


class TaskRead(BaseModel):
    id: int
    user_id: str
    title: str
    notes: str | None = None
    due_at: datetime | None = None
    priority: int
    tags: list[str] = []
    completed_at: datetime | None = None
    created_at: datetime
