import { api } from '@/lib/api/client';
import type { PendingEmailVerificationView, UserView } from '@/lib/api/types';

export const emailChangeApi = {
  requestCode: (newEmail: string): Promise<PendingEmailVerificationView> =>
    api.post<PendingEmailVerificationView>('/auth/email-change/code', { newEmail }),
  confirm: (code: string): Promise<UserView> =>
    api.post<UserView>('/auth/email-change/confirm', { code }),
};
