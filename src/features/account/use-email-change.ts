'use client';

import { useState } from 'react';
import {
  emailChangeErrorMessage,
  throttledUntil,
} from '@/features/auth/email-verification/verification-errors';
import { useResendCountdown } from '@/features/auth/email-verification/use-resend-countdown';
import { emailChangeApi } from './email-change-api';

export interface EmailChangeState {
  pendingEmail: string | null;
  secondsUntilResend: number;
  sending: boolean;
  confirming: boolean;
  error: string | null;
  requestCode: (newEmail: string) => Promise<void>;
  confirm: (code: string) => Promise<boolean>;
  reset: () => void;
}

export function useEmailChange(): EmailChangeState {
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [resendAvailableAt, setResendAvailableAt] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const secondsUntilResend = useResendCountdown(resendAvailableAt);

  async function requestCode(newEmail: string): Promise<void> {
    setSending(true);
    setError(null);
    try {
      const pending = await emailChangeApi.requestCode(newEmail);
      setPendingEmail(pending.email);
      setResendAvailableAt(pending.resendAvailableAt);
    } catch (cause) {
      const availableAt = throttledUntil(cause);
      if (availableAt) {
        setResendAvailableAt(availableAt);
      }
      setError(emailChangeErrorMessage(cause));
    } finally {
      setSending(false);
    }
  }

  async function confirm(code: string): Promise<boolean> {
    setConfirming(true);
    setError(null);
    try {
      await emailChangeApi.confirm(code);
      return true;
    } catch (cause) {
      setError(emailChangeErrorMessage(cause));
      return false;
    } finally {
      setConfirming(false);
    }
  }

  function reset(): void {
    setPendingEmail(null);
    setError(null);
  }

  return {
    pendingEmail,
    secondsUntilResend,
    sending,
    confirming,
    error,
    requestCode,
    confirm,
    reset,
  };
}
