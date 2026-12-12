import 'server-only';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import { ApiError, type ProblemDetails } from './client';

const SERVER_API_URL =
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3000/api/v1';

const FORWARDED_FOR_HEADER = 'x-forwarded-for';

async function forwardedClientHeaders(): Promise<Record<string, string>> {
  const incoming = await headers();
  const forwardedFor = incoming.get(FORWARDED_FOR_HEADER);
  return forwardedFor ? { [FORWARDED_FOR_HEADER]: forwardedFor } : {};
}

export async function serverGet<TResponse>(path: string): Promise<TResponse> {
  await connection();
  const response = await fetch(`${SERVER_API_URL}${path}`, {
    cache: 'no-store',
    headers: { Accept: 'application/json', ...(await forwardedClientHeaders()) },
  });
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

export function isNotFound(cause: unknown): boolean {
  return cause instanceof ApiError && (cause.status === 404 || cause.status === 400);
}
