"""Async database engine and session (SQLModel on SQLAlchemy + asyncpg).

Neon hands out URLs with libpq options (sslmode, channel_binding) that asyncpg
does not accept: they are stripped and TLS is required through connect_args.
"""

from collections.abc import AsyncIterator
from functools import lru_cache
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine
from sqlmodel.ext.asyncio.session import AsyncSession

from todo.core.config import get_settings

_LIBPQ_ONLY = {"sslmode", "channel_binding", "sslrootcert", "sslcert", "sslkey"}


def asyncpg_url(url: str) -> str:
    """postgres[ql]://... -> postgresql+asyncpg://... without libpq-only options."""
    parts = urlsplit(url)
    scheme = "postgresql+asyncpg"
    query = urlencode([(k, v) for k, v in parse_qsl(parts.query) if k not in _LIBPQ_ONLY])
    return urlunsplit((scheme, parts.netloc, parts.path, query, parts.fragment))


def needs_tls(url: str) -> bool:
    host = urlsplit(url).hostname or ""
    return host not in {"localhost", "127.0.0.1", "db"}


@lru_cache
def get_engine() -> AsyncEngine:
    url = get_settings().database_url
    return create_async_engine(
        asyncpg_url(url),
        pool_pre_ping=True,  # Neon scales to zero; reconnect transparently
        connect_args={"ssl": True} if needs_tls(url) else {},
    )


async def get_session() -> AsyncIterator[AsyncSession]:
    """FastAPI dependency: one session per request."""
    async with AsyncSession(get_engine(), expire_on_commit=False) as session:
        yield session
