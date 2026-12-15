/**
 * Minimal API client for the Collabhosting REST API.
 * - Session is an HttpOnly cookie set by the API (credentials: 'include').
 * - The CSRF token is kept in memory only (never localStorage) and sent on writes.
 */
const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
const PREFIX = '';

let csrfToken: string | null = null;
export const setCsrfToken = (t: string | null) => {
  csrfToken = t;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
    readonly requestId?: string,
  ) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const method = init.method ?? (init.body || init.form ? 'POST' : 'GET');
  const headers: Record<string, string> = {};
  if (init.body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;
  const res = await fetch(`${BASE}${PREFIX}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: init.form ?? (init.body !== undefined ? JSON.stringify(init.body) : undefined),
  });
  if (res.status === 204) return undefined as T;
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = json.error ?? {};
    throw new ApiError(res.status, e.code ?? 'internal_error', e.message ?? res.statusText, e.details, e.requestId);
  }
  if (json?.data?.csrfToken) setCsrfToken(json.data.csrfToken);
  return json as T;
}

export const errorMessage = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
