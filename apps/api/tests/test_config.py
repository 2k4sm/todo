import os

os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://u:***@localhost/db")
os.environ.setdefault("NEON_AUTH_BASE_URL", "https://example.neon.tech/auth")

from fastapi import FastAPI
from httpx import AsyncClient

from todo.core.config import get_settings


async def test_config_exposes_the_auth_url(client: AsyncClient, app: FastAPI) -> None:
    get_settings.cache_clear()
    os.environ["NEON_AUTH_BASE_URL"] = "https://auth.example.com/auth"

    r = await client.get("/api/config")

    assert r.status_code == 200
    assert r.json() == {"neon_auth_base_url": "https://auth.example.com/auth"}
    app.dependency_overrides.clear()
    get_settings.cache_clear()
