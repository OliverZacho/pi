// Hard guard: importing the service-role key into a client bundle would leak
// it to the browser. `server-only` throws at build time if this module is
// ever pulled into a Client Component, so the key can never escape the server.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

export type PirolSupabaseClient = SupabaseClient<Database>;

/**
 * Upper bound on any single service-role request (PostgREST, Storage, RPC).
 * Without it a socket that Supabase's gateway stops answering leaves the
 * await pending until Vercel kills the whole function at 300s, taking every
 * other step of a cron or ingest run with it. service_role's
 * statement_timeout is 30s, so no query that could still succeed is cut off.
 */
const REQUEST_TIMEOUT_MS = 45_000;

/** `fetch` with {@link REQUEST_TIMEOUT_MS}, keeping any caller `.abortSignal()`. */
const fetchWithTimeout: typeof fetch = (input, init) => {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
  return fetch(input, { ...init, signal });
};

export function getSupabaseAdmin(): PirolSupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  }

  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY");
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    },
    global: { fetch: fetchWithTimeout }
  });
}
