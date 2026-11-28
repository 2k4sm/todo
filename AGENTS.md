# AGENTS.md — how to work on Todo

For coding agents and people alike. Read this before changing anything.

## Layout

```
apps/api     FastAPI backend (Python, uv, ruff, ty, SQLModel, Alembic, pytest)
apps/web     Vite + React frontend (TypeScript, pnpm, Tailwind, shadcn/ui, Biome, Vitest)
deploy/      compose file Dokploy runs in production (web + api)
docs/adr/    architecture decisions, one file each
docs/specs/  one spec per feature card (<card-id>.md), numbered criteria AC-1...
PRODUCT.md   problem, users, value, scope, voice: read before building anything
DESIGN.md    the look (written with Impeccable once the first screen exists)
```

## Commands (run from the repo root)

| Command | What it does |
|---|---|
| `just setup` | install both apps |
| `just dev` | API on :8000 + web with hot reload |
| `just lint` / `just fmt` | ruff + ty, Biome + tsc / format everything |
| `just test` | pytest + Vitest |
| `just migration "msg"` | new Alembic migration from model changes |
| `just migrate` | apply migrations to `DATABASE_URL` |
| `just gen-client` | regenerate `apps/api/openapi.json` and the typed web client |

`just setup` also installs pre-commit hooks (lefthook): staged files are
formatted and linted on every commit, as CI does.

`.env` (copy of `.env.example`) holds `DATABASE_URL`. **For now it points at
production**: never run destructive commands or test data against it.

## Backend rules (apps/api)

- Code lives in `src/todo/`: `core/` (config, db, errors, logging, auth) and
  one package per feature in `modules/<feature>/` with `models.py`,
  `schemas.py`, `repository.py`, `service.py`, `router.py`.
- Calls go one way: router → service → repository → models. Routers stay thin;
  business rules live in services; queries live in repositories.
- Services raise `core.errors` (`NotFoundError`, ...), never `HTTPException`.
- Every route is under `/api` and has typed request/response models.
- Config only from environment variables (`core/config.py`); never hard-code secrets.
- Every model change ships with an Alembic migration in the same PR. Migrations
  must be additive or reversible; a data-destroying change only when asked
  for, called out in the PR (`DATA:` in the title).
- Tests: `tests/`, async, through the HTTP API (`client` fixture). CI runs them
  against a Neon branch of production created for the PR.

## Frontend rules (apps/web)

- Feature folders; shared UI in `components/ui` (shadcn/ui: add with
  `pnpm dlx shadcn@latest add <component>`), never hand-rolled copies.
- Server data only through TanStack Query and the typed client (`lib/api`);
  forms with react-hook-form + zod.
- Tailwind classes and the theme tokens in the global CSS; no inline styles.
- Run `just gen-client` after any API change; CI fails if it is stale.

## Specs

- Build from the card's spec. Copy it to `docs/specs/<card-id>.md` in the PR.
- Every acceptance criterion `AC-n` is covered by a test or a review check;
  name it in the test (`test_ac2_...`) or the PR description.
- If the work changes who the product is for or what it does, update
  `PRODUCT.md` in the same PR.

## Git and pull requests

- Branch from `main`, one change per PR, Conventional Commit titles
  (`feat:`, `fix:`, `chore:` ...). Fill in the PR template.
- `main` is protected: PR + green CI (`api`, `web`, `images`) to merge.
- Merging to `main` deploys: images → migrations → Dokploy. Roll back by
  redeploying the previous `sha-` image tag.
- Never commit secrets, `.env` files or real customer data.
