import type { PendingEmailVerificationView } from '@/lib/api/types';

const STORAGE_PREFIX = 'email-verification:resend-at:';

function storage(): Storage | null {
  return typeof window === 'undefined' ? null : window.sessionStorage;
}

export const pendingVerificationStore = {
  remember(pending: PendingEmailVerificationView): void {
    storage()?.setItem(STORAGE_PREFIX + pending.email.toLowerCase(), pending.resendAvailableAt);
  },
  rememberResendAt(email: string, resendAvailableAt: string): void {
    storage()?.setItem(STORAGE_PREFIX + email.toLowerCase(), resendAvailableAt);
  },
  resendAvailableAt(email: string): string | null {
    return storage()?.getItem(STORAGE_PREFIX + email.toLowerCase()) ?? null;
  },
  forget(email: string): void {
    storage()?.removeItem(STORAGE_PREFIX + email.toLowerCase());
  },
};
