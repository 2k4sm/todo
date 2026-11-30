// Typed API client. schema.d.ts is generated from the API's OpenAPI spec by
// `just gen-client`; never edit it by hand. A backend change that breaks the
// frontend then fails `just typecheck` instead of production.
import createClient from "openapi-fetch";
import { getAccessToken } from "@/lib/auth/client";
import type { paths } from "./schema";

export const api = createClient<paths>({ baseUrl: "" });

// Every API call carries the Neon Auth JWT; the API verifies it (core/auth.py).
api.use({
  async onRequest({ request }) {
    const token = await getAccessToken();
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
  },
});
