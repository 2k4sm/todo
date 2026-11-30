/** Runtime configuration from the API, loaded once before the app renders.
 *
 * The web image is environment-agnostic: the Neon Auth URL differs per Neon
 * branch (production, each PR preview), so it is fetched at runtime instead of
 * being baked in at build time. Missing/blank means sign-in is not configured
 * in this environment and the login screen says so.
 */
export type AppConfig = {
  neon_auth_base_url: string | null;
};

const EMPTY: AppConfig = { neon_auth_base_url: null };

export async function loadAppConfig(): Promise<AppConfig> {
  try {
    const res = await fetch("/api/config", { headers: { Accept: "application/json" } });
    if (!res.ok) return EMPTY;
    const body = (await res.json()) as { neon_auth_base_url?: unknown };
    const url = typeof body.neon_auth_base_url === "string" ? body.neon_auth_base_url.trim() : "";
    return { neon_auth_base_url: url.length > 0 ? url : null };
  } catch {
    return EMPTY;
  }
}
