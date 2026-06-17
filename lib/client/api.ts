// Shared client-side fetch helpers + API error normalization for AI Watch.
// Used by every page under /app. Keeps fetch + parse + error shape consistent
// so a route that 404s on a missing optional endpoint surfaces a readable
// message instead of "Unexpected token '<' is not valid JSON".

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

type FetchOpts = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

export async function apiFetch<T>(path: string, opts: FetchOpts = {}): Promise<T> {
  const { method = "GET", body, signal } = opts;
  const init: RequestInit = {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
    credentials: "same-origin"};
  const res = await fetch(path, init);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let message = text;
    let code: string | undefined;
    try {
      const parsed = JSON.parse(text);
      message = parsed?.error ?? text;
      code = parsed?.code;
    } catch {
      /* keep raw text */
    }
    throw new ApiError(message || `HTTP ${res.status}`, res.status, code);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status?: number };

/**
 * Wraps an async loader so a missing optional endpoint (404) doesn't crash
 * the page — it returns a structured `ok:false` result instead. Pages that
 * depend on data render the loading/error state from this.
 */
export async function tryApi<T>(loader: () => Promise<T>): Promise<ApiResult<T>> {
  try {
    const data = await loader();
    return { ok: true, data };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const status = err instanceof ApiError ? err.status : undefined;
    return { ok: false, error: message, status };
  }
}
