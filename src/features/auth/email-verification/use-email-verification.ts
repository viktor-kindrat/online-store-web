'use client';

import { useCallback, useState } from 'react';
import type { UserView } from '@/lib/api/types';
import { emailVerificationApi } from './email-verification-api';
import { pendingVerificationStore } from './pending-verification-store';
import { throttledUntil, verificationErrorMessage } from './verification-errors';
import { useResendCountdown } from './use-resend-countdown';

export interface EmailVerificationState {
  secondsUntilResend: number;
  codeSent: boolean;
  sending: boolean;
  confirming: boolean;
  error: string | null;
  sendCode: () => Promise<void>;
  confirm: (code: string) => Promise<UserView | null>;
}

export function useEmailVerification(email: string): EmailVerificationState {
  const [resendAvailableAt, setResendAvailableAt] = useState<string | null>(() =>
    pendingVerificationStore.resendAvailableAt(email),
  );
  const [sending, setSending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const secondsUntilResend = useResendCountdown(resendAvailableAt);

  const sendCode = useCallback(async (): Promise<void> => {
    setSending(true);
    setError(null);
    try {
      const pending = await emailVerificationApi.requestCode(email);
      pendingVerificationStore.remember(pending);
      setResendAvailableAt(pending.resendAvailableAt);
    } catch (cause) {
      const availableAt = throttledUntil(cause);
      if (availableAt) {
        pendingVerificationStore.rememberResendAt(email, availableAt);
        setResendAvailableAt(availableAt);
      } else {
        setError(verificationErrorMessage(cause));
      }
    } finally {
      setSending(false);
    }
  }, [email]);

  const confirm = useCallback(
    async (code: string): Promise<UserView | null> => {
      setConfirming(true);
      setError(null);
      try {
        const user = await emailVerificationApi.confirm(email, code);
        pendingVerificationStore.forget(email);
        return user;
      } catch (cause) {
        setError(verificationErrorMessage(cause));
        return null;
      } finally {
        setConfirming(false);
      }
    },
    [email],
  );

  return {
    secondsUntilResend,
    codeSent: resendAvailableAt !== null,
    sending,
    confirming,
    error,
    sendCode,
    confirm,
  };
}
