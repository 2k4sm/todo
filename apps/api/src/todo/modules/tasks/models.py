from datetime import UTC, datetime

from sqlalchemy import Column
from sqlalchemy.dialects.postgresql import ARRAY, TEXT
from sqlmodel import Field, SQLModel


class Task(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    title: str
    notes: str | None = None
    due_at: datetime | None = None
    priority: int = 0
    tags: list[str] = Field(default_factory=list, sa_column=Column(ARRAY(TEXT), default=[]))
    completed_at: datetime | None = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
