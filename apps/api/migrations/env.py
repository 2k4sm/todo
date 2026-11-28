"""Alembic, async, against DATABASE_URL. Autogenerate sees every SQLModel table
imported in migrations/models.py."""

import asyncio

from alembic import context
from sqlalchemy.ext.asyncio import create_async_engine
from sqlmodel import SQLModel

import migrations.models  # noqa: F401  (registers every table)
from todo.core.config import get_settings
from todo.core.db import asyncpg_url, needs_tls

target_metadata = SQLModel.metadata


def _url() -> str:
    return get_settings().database_url


def run_migrations_offline() -> None:
    context.configure(url=asyncpg_url(_url()), target_metadata=target_metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()


def _do_run(connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata, compare_type=True)
    with context.begin_transaction():
        context.run_migrations()


async def run_migrations_online() -> None:
    url = _url()
    engine = create_async_engine(asyncpg_url(url), connect_args={"ssl": True} if needs_tls(url) else {})
    async with engine.connect() as connection:
        await connection.run_sync(_do_run)
    await engine.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    asyncio.run(run_migrations_online())
