# 0002 — Neon Auth in the web app: runtime config and bearer JWTs

Status: accepted (2026-11-30)

## Context

The web app is a static Vite build served by Caddy; the API verifies Neon Auth
JWTs. Neon Auth is per branch: production (`main`) and every PR preview
(`preview/pr-<n>`) have their own Auth URL, and the API needs the same URL to
verify tokens. `office-preview` currently sets `NEON_AUTH_BASE_URL` empty, so a
preview has no auth server to talk to.

A value baked into the image with `VITE_NEON_AUTH_URL` would be wrong for every
other environment and would require a rebuild to rotate.

## Decision

- The API exposes `GET /api/config` with the public `neon_auth_base_url` from
  its own settings. The web fetches it once at boot (before the router is
  created) and builds the Neon auth client from it.
- Missing/blank config is not fatal: the login screen renders with disabled
  fields and an explanatory message (previews), while protected routes redirect
  to `/login`.
- API calls get `Authorization: Bearer <JWT>` from the Auth server's
  `<auth url>/token` endpoint, cached for 10 of the token's 15 minutes. The
  request is credentialed because the endpoint needs the session cookie.
- The API derives the expected JWT issuer as the Auth URL's origin
  (`https://<auth-host>`), not the full Auth URL: Neon's `iss` claim omits the
  `/neondb/auth` path while the JWKS URL includes it.

## Consequences

- One image works in production and previews; changing the Auth URL is an
  environment change, not a rebuild.
- Previews show the login UI but cannot complete a real sign-in until
  `office-preview` provides the preview branch's Auth URL. Authenticated flows
  are verified in production (and locally against a Neon branch).
- `/api/config` is public and exposes only the Auth URL, which the browser
  must know anyway.
