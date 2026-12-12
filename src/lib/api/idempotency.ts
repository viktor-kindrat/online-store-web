'use client';

import { useCallback, useMemo, useRef } from 'react';
import { ApiError } from './client';

export const IDEMPOTENCY_HEADER = 'Idempotency-Key';

const HTTP_CONFLICT = 409;
const IDEMPOTENCY_CODE_PREFIX = 'IDEMPOTENCY_';
const IN_PROGRESS_MARKER = 'IN_PROGRESS';

const IN_PROGRESS_MESSAGE =
  'Попередня спроба ще обробляється. Зачекайте кілька секунд і спробуйте знову.';
const REUSED_KEY_MESSAGE =
  'Цей запит уже надсилався з іншими даними. Перевірте дані та спробуйте ще раз.';

interface Attempt {
  fingerprint: string;
  key: string;
}

export interface IdempotencyKey {
  headersFor: (fingerprint: string) => Record<string, string>;
  reset: () => void;
}

export function useIdempotencyKey(): IdempotencyKey {
  const attempt = useRef<Attempt | null>(null);

  const headersFor = useCallback((fingerprint: string): Record<string, string> => {
    const current = attempt.current;
    const key =
      current && current.fingerprint === fingerprint ? current.key : crypto.randomUUID();
    attempt.current = { fingerprint, key };
    return { [IDEMPOTENCY_HEADER]: key };
  }, []);

  const reset = useCallback((): void => {
    attempt.current = null;
  }, []);

  return useMemo(() => ({ headersFor, reset }), [headersFor, reset]);
}

export function isIdempotencyConflict(cause: unknown): cause is ApiError {
  return (
    cause instanceof ApiError &&
    cause.status === HTTP_CONFLICT &&
    cause.code.startsWith(IDEMPOTENCY_CODE_PREFIX)
  );
}

export function isAttemptInProgress(cause: ApiError): boolean {
  return cause.code.includes(IN_PROGRESS_MARKER);
}

export function idempotencyConflictMessage(cause: ApiError): string {
  return isAttemptInProgress(cause) ? IN_PROGRESS_MESSAGE : REUSED_KEY_MESSAGE;
}
