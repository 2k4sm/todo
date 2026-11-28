# 0001 — Stack and structure

Status: accepted (2026-11-29), from the Agent Office engineering standard.

- Monorepo: `apps/api` (FastAPI, Python 3.14, uv, ruff, ty,
  SQLModel + Alembic, pytest) and `apps/web` (Vite + React, TypeScript,
  Tailwind, shadcn/ui, TanStack Query, Biome, Vitest), one `justfile`.
- Database: a Neon Postgres project of its own; migrations with Alembic,
  tested on a Neon branch per pull request, applied on merge before deploy.
- Production: one Dokploy compose app (web + api containers, arm64 images from
  GHCR), `https://todo.sm2k4.dev`, web forwards `/api` to the API.
- Login, when needed: Neon Auth; the API verifies its JWTs (`core/auth.py`).

Record each later non-obvious decision as `docs/adr/NNNN-title.md`.
