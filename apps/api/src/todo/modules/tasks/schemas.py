from datetime import datetime
from typing import cast

from pydantic import BaseModel, ConfigDict, Field, field_validator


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
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: str
    title: str
    notes: str | None = None
    due_at: datetime | None = None
    priority: int
    tags: list[str] = Field(default_factory=list)

    @field_validator("tags", mode="before")
    @classmethod
    def _coerce_none_tags(cls, v: object) -> list[str]:
        return [] if v is None else cast(list[str], v)

    completed_at: datetime | None = None
    created_at: datetime
