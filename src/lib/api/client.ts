const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
const CSRF_COOKIE = 'csrf_token';
const CSRF_HEADER = 'X-CSRF-Token';
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const NO_REFRESH_PATHS = new Set([
  '/auth/refresh',
  '/auth/login',
  '/auth/register',
  '/auth/logout',
  '/auth/email-verification/code',
  '/auth/email-verification/confirm',
]);

export type ProblemDetails = Readonly<Record<string, unknown>>;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details: ProblemDetails = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') {
    return undefined;
  }
  const entry = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return entry?.slice(name.length + 1);
}

async function ensureCsrfToken(): Promise<string | undefined> {
  const existing = readCookie(CSRF_COOKIE);
  if (existing) {
    return existing;
  }
  try {
    const response = await fetch(`${BASE_URL}/auth/csrf`, {
      credentials: 'include',
    });
    const data = (await response.json()) as { csrfToken?: string };
    return data.csrfToken;
  } catch {
    return undefined;
  }
}

let refreshInFlight: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((response) => response.ok)
      .catch(() => false);
  }
  const pending = refreshInFlight;
  try {
    return await pending;
  } finally {
    if (refreshInFlight === pending) {
      refreshInFlight = null;
    }
  }
}

async function request<TResponse>(
  path: string,
  init?: RequestInit,
  allowRefresh = true,
): Promise<TResponse> {
  const method = (init?.method ?? 'GET').toUpperCase();
  const isMultipart = init?.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isMultipart ? {} : { 'Content-Type': 'application/json' }),
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (UNSAFE_METHODS.has(method)) {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken) {
      headers[CSRF_HEADER] = csrfToken;
    }
  }
  const response = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    ...init,
    headers,
  });
  if (
    response.status === 401 &&
    allowRefresh &&
    !NO_REFRESH_PATHS.has(path) &&
    (await refreshSession())
  ) {
    return request<TResponse>(path, init, false);
  }
  if (response.status === 204) {
    return undefined as TResponse;
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const problem = (data ?? {}) as ProblemDetails & { code?: string; title?: string };
    throw new ApiError(
      response.status,
      problem.code ?? 'ERROR',
      problem.title ?? response.statusText,
      problem,
    );
  }
  return data as TResponse;
}

export interface RequestOptions {
  headers?: Readonly<Record<string, string>>;
  signal?: AbortSignal;
}

function buildInit(
  method: string,
  body: unknown,
  options: RequestOptions = {},
): RequestInit {
  return {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    ...(options.headers ? { headers: { ...options.headers } } : {}),
    ...(options.signal ? { signal: options.signal } : {}),
  };
}

export const api = {
  get: <TResponse>(path: string, options?: RequestOptions): Promise<TResponse> =>
    request<TResponse>(path, buildInit('GET', undefined, options)),
  post: <TResponse>(
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<TResponse> => request<TResponse>(path, buildInit('POST', body, options)),
  patch: <TResponse>(path: string, body?: unknown): Promise<TResponse> =>
    request<TResponse>(path, buildInit('PATCH', body)),
  del: <TResponse>(path: string): Promise<TResponse> =>
    request<TResponse>(path, buildInit('DELETE', undefined)),
  upload: <TResponse>(path: string, file: File): Promise<TResponse> => {
    const form = new FormData();
    form.append('file', file);
    return request<TResponse>(path, { method: 'POST', body: form });
  },
};
