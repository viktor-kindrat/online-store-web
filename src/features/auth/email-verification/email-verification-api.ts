import { api } from '@/lib/api/client';
import type { PendingEmailVerificationView, UserView } from '@/lib/api/types';

export const VERIFY_EMAIL_PATH = '/verify-email';
export const VERIFICATION_CODE_LENGTH = 6;

export const emailVerificationApi = {
  requestCode: (email: string): Promise<PendingEmailVerificationView> =>
    api.post<PendingEmailVerificationView>('/auth/email-verification/code', { email }),
  confirm: (email: string, code: string, password?: string): Promise<UserView> =>
    api.post<UserView>('/auth/email-verification/confirm', {
      email,
      code,
      ...(password === undefined ? {} : { password }),
    }),
};

export function verifyEmailHref(email: string, next = '/'): string {
  const params = new URLSearchParams({ email });
  if (next !== '/') {
    params.set('next', next);
  }
  return `${VERIFY_EMAIL_PATH}?${params.toString()}`;
}
