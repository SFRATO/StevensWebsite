/**
 * Minimal Supabase access for Node functions: PostgREST, RPC and Storage over
 * fetch with the service-role key. Deliberately not supabase-js, whose eager
 * realtime client needs a global WebSocket (see netlify.toml).
 */
const env = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set");
  return { url, key };
};

export const supabaseConfigured = (): boolean =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export class PostgrestError extends Error {
  constructor(message: string, readonly status: number, readonly code: string | undefined) {
    super(message);
  }
}

/** PostgREST request against /rest/v1/<path>. Returns parsed JSON (or null). */
export async function rest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { url, key } = env();
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  const body = await res.text();
  if (!res.ok) {
    let code: string | undefined;
    try {
      code = JSON.parse(body)?.code;
    } catch {
      /* not JSON */
    }
    throw new PostgrestError(`${path.split("?")[0]} -> ${res.status} ${body.slice(0, 300)}`, res.status, code);
  }
  return (body ? JSON.parse(body) : null) as T;
}

export const rpc = <T = unknown>(fn: string, args: Record<string, unknown>) =>
  rest<T>(`rpc/${fn}`, { method: "POST", body: JSON.stringify(args) });

/** INSERT one row and return the requested columns. */
export const insertRow = <T>(table: string, row: Record<string, unknown>, select = "id") =>
  rest<T[]>(`${table}?select=${select}`, {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(row),
  }).then((rows) => rows[0]);

export const updateRows = (table: string, filter: string, patch: Record<string, unknown>) =>
  rest(`${table}?${filter}`, { method: "PATCH", body: JSON.stringify(patch) });

/** Download a private Storage object with the service role. */
export async function downloadObject(bucket: string, path: string): Promise<Uint8Array> {
  const { url, key } = env();
  const res = await fetch(`${url}/storage/v1/object/${bucket}/${encodeURI(path)}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`Storage download ${bucket}/${path} -> ${res.status}`);
  return new Uint8Array(await res.arrayBuffer());
}
