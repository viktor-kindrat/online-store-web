import { ApiError } from '@/lib/api/client';
import { apiErrorMessage } from '@/lib/api/error-messages';

export function errorMessage(cause: unknown, fallback: string): string {
  return cause instanceof ApiError ? (apiErrorMessage(cause.code) ?? fallback) : fallback;
}
