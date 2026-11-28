import os

os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://u:p@localhost/db")
os.environ.setdefault("NEON_AUTH_BASE_URL", "https://example.neon.tech/auth")

import pytest
from fastapi import FastAPI
from httpx import AsyncClient

from todo.core.auth import User, current_user


def _override(app: FastAPI, user_id: str) -> None:
    app.dependency_overrides[current_user] = lambda: User(id=user_id)


@pytest.mark.asyncio
async def test_unauthenticated_returns_401(client: AsyncClient, app: FastAPI) -> None:
    r = await client.get("/api/tasks")
    assert r.status_code == 401


@pytest.mark.asyncio
async def test_crud_and_isolation(client: AsyncClient, app: FastAPI) -> None:
    _override(app, "u1")
    r = await client.post("/api/tasks", json={"title": "t1"})
    assert r.status_code == 201 or r.status_code == 200
    task = r.json()
    tid = task["id"]
    assert task["user_id"] == "u1"

    r = await client.get("/api/tasks")
    assert r.status_code == 200
    assert any(t["id"] == tid for t in r.json())

    r = await client.get(f"/api/tasks/{tid}")
    assert r.status_code == 200

    r = await client.patch(f"/api/tasks/{tid}", json={"title": "t2"})
    assert r.status_code == 200
    assert r.json()["title"] == "t2"

    # isolation: another user cannot access
    app.dependency_overrides[current_user] = lambda: User(id="u2")
    r = await client.get(f"/api/tasks/{tid}")
    assert r.status_code in (403, 404)

    r = await client.delete(f"/api/tasks/{tid}")
    assert r.status_code in (403, 404)

    # owner can delete
    app.dependency_overrides[current_user] = lambda: User(id="u1")
    r = await client.delete(f"/api/tasks/{tid}")
    assert r.status_code == 204
