'use client';

import { useCallback, useState } from 'react';
import type { UserView } from '@/lib/api/types';
import { emailVerificationApi } from './email-verification-api';
import { pendingVerificationStore } from './pending-verification-store';
import { registrationPasswordMemory } from './registration-password-memory';
import {
  isRegistrationPasswordChanged,
  throttledUntil,
  verificationErrorMessage,
} from './verification-errors';
import { useResendCountdown } from './use-resend-countdown';

export type ConfirmOutcome =
  | { status: 'verified'; user: UserView }
  | { status: 'rejected' }
  | { status: 'registration-changed'; message: string };

export interface EmailVerificationState {
  secondsUntilResend: number;
  codeSent: boolean;
  sending: boolean;
  confirming: boolean;
  error: string | null;
  sendCode: () => Promise<void>;
  confirm: (code: string) => Promise<ConfirmOutcome>;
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
    async (code: string): Promise<ConfirmOutcome> => {
      setConfirming(true);
      setError(null);
      try {
        const user = await emailVerificationApi.confirm(
          email,
          code,
          registrationPasswordMemory.recall(email),
        );
        pendingVerificationStore.forget(email);
        registrationPasswordMemory.forget(email);
        return { status: 'verified', user };
      } catch (cause) {
        const message = verificationErrorMessage(cause);
        setError(message);
        if (isRegistrationPasswordChanged(cause)) {
          pendingVerificationStore.forget(email);
          registrationPasswordMemory.forget(email);
          return { status: 'registration-changed', message };
        }
        return { status: 'rejected' };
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
