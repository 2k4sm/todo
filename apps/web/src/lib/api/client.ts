// Typed API client. schema.d.ts is generated from the API's OpenAPI spec by
// `just gen-client`; never edit it by hand. A backend change that breaks the
// frontend then fails `just typecheck` instead of production.
import createClient from "openapi-fetch";
import type { paths } from "./schema";

export const api = createClient<paths>({ baseUrl: "" });
