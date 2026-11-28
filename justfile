# One set of commands for agents and people. `just` lists them.
set dotenv-load := true

default:
    @just --list

# Install everything (run once after cloning).
setup:
    cd apps/api && uv sync
    cd apps/web && pnpm install
    -cd apps/web && pnpm exec lefthook install

# API on :8000 and web with hot reload. Uses DATABASE_URL from .env.
dev:
    #!/usr/bin/env sh
    trap 'kill 0' EXIT
    (cd apps/api && uv run uvicorn todo.main:app --reload --port 8000) &
    (cd apps/web && pnpm dev) &
    wait

# Lint and type-check both apps (what CI runs).
lint:
    cd apps/api && uv run ruff check . && uv run ruff format --check . && uv run ty check
    cd apps/web && pnpm lint && pnpm typecheck

# Format both apps.
fmt:
    cd apps/api && uv run ruff check --fix . && uv run ruff format .
    cd apps/web && pnpm fmt

# Run the tests (the API tests need DATABASE_URL).
test:
    cd apps/api && uv run pytest
    cd apps/web && pnpm test

# Apply migrations to DATABASE_URL.
migrate:
    cd apps/api && uv run alembic upgrade head

# New migration from model changes: just migration "add notes"
migration message:
    cd apps/api && uv run alembic revision --autogenerate -m "{{message}}"

# Regenerate the OpenAPI spec and the typed web client after any API change.
gen-client:
    cd apps/api && uv run python scripts/export_openapi.py openapi.json
    cd apps/web && pnpm gen-client
