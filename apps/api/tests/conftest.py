"""Tests run against DATABASE_URL: in CI a fresh Neon branch of production per
pull request (migrations already applied), never production itself."""

import os
from collections.abc import AsyncIterator

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

os.environ.setdefault("ENVIRONMENT", "test")


@pytest.fixture
def app() -> FastAPI:
    """The real app. Override dependencies per test, e.g. login:
    app.dependency_overrides[current_user] = lambda: User(id="u1")."""
    from todo.main import create_app

    return create_app()


@pytest.fixture
async def client(app: FastAPI) -> AsyncIterator[AsyncClient]:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c
