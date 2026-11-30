import type { NeonAuth, ReactBetterAuthClient } from "@neon/auth";
import { createInternalNeonAuth } from "@neon/auth";
import type { BetterAuthReactAdapterInstance } from "@neon/auth/react/adapters";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";

/** Neon's Managed Better Auth client (React adapter: sessions + hooks). */
export type AuthClient = ReactBetterAuthClient;

type Auth = NeonAuth<BetterAuthReactAdapterInstance>;

let auth: Auth | null = null;
let authBaseUrl: string | null = null;
let cached: { token: string; expiresAt: number } | null = null;

/** Create the client once, at boot, from the runtime config. */
export function initAuth(baseUrl: string | null): AuthClient | null {
  authBaseUrl = baseUrl ? baseUrl.replace(/\/+$/, "") : null;
  auth = authBaseUrl ? createInternalNeonAuth(authBaseUrl, { adapter: BetterAuthReactAdapter() }) : null;
  cached = null;
  return auth?.adapter ?? null;
}

export function getAuth(): AuthClient | null {
  return auth?.adapter ?? null;
}

/**
 * Current Neon Auth JWT for API calls, or null when signed out.
 *
 * Managed Auth serves the signed JWT at `<auth url>/token`; it needs the
 * session cookie, so the request is credentialed. Cached for 10 of the JWT's
 * 15 minutes.
 */
export async function getAccessToken(): Promise<string | null> {
  if (!authBaseUrl) return null;
  if (cached && cached.expiresAt > Date.now()) return cached.token;
  try {
    const res = await fetch(`${authBaseUrl}/token`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { token?: unknown };
    if (typeof body.token !== "string" || body.token.length === 0) return null;
    cached = { token: body.token, expiresAt: Date.now() + 10 * 60 * 1000 };
    return body.token;
  } catch {
    return null;
  }
}

/** Drop the cached JWT (sign-in as another user, sign-out). */
export function clearAccessToken(): void {
  cached = null;
}

/** Only allow same-app paths after sign-in (no open redirects). */
export function safeRedirect(value: string | undefined): string {
  if (!value?.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}
