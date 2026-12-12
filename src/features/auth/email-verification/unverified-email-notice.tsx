'use client';

import { MailWarning } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEmailVerificationPrompt } from './email-verification-provider';

export function UnverifiedEmailNotice({ email }: { email: string }): ReactNode {
  const { openVerification } = useEmailVerificationPrompt();

  return (
    <div
      role="status"
      className="flex gap-3 rounded-xl border border-info/30 bg-info-soft p-4 text-sm"
    >
      <MailWarning className="mt-0.5 size-5 shrink-0 text-info" aria-hidden />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">Підтвердіть електронну пошту</p>
        <p className="text-muted">
          Оформити замовлення можна лише з підтвердженою поштою. Ми надішлемо код на{' '}
          <span className="font-medium text-foreground">{email}</span>.
        </p>
        <button
          type="button"
          onClick={openVerification}
          className="w-fit font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
        >
          Підтвердити пошту
        </button>
      </div>
    </div>
  );
}
