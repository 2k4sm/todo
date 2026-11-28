# Todo

A fast, clean web app for tracking your own tasks, with per-user accounts.

Live at https://todo.sm2k4.dev

## Develop

Requirements: [uv](https://docs.astral.sh/uv/), Node 26 with pnpm
12.23.0, [just](https://just.systems).

```sh
cp .env.example .env   # fill in DATABASE_URL
just setup
just dev               # http://localhost:5173 (Vite) or :3000 (Next.js)
```

See [AGENTS.md](AGENTS.md) for the project rules. Contributions need the
[CLA](CLA.md) (the bot asks on your first pull request).

## License

GNU AGPL-3.0 ([LICENSE](LICENSE)). Commercial licenses: see [COMMERCIAL.md](COMMERCIAL.md).
