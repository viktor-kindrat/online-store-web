'use client';

import { Mail } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { CodeEntryForm } from '@/features/auth/email-verification/code-entry-form';
import { useSession } from '@/features/auth/session';
import { NewEmailForm } from './new-email-form';
import { useEmailChange } from './use-email-change';

export function EmailSection({ email }: { email: string }): ReactNode {
  const toast = useToast();
  const { refresh } = useSession();
  const [open, setOpen] = useState(false);
  const change = useEmailChange();
  const { pendingEmail } = change;

  async function confirm(code: string): Promise<boolean> {
    const accepted = await change.confirm(code);
    if (accepted) {
      setOpen(false);
      change.reset();
      await refresh();
      toast.success('Пошту змінено');
    }
    return accepted;
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-1)]">
      <h2 className="text-lg font-semibold">Електронна пошта</h2>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-sm">
          <Mail className="size-4 shrink-0 text-muted" aria-hidden />
          <span className="break-all font-medium">{email}</span>
        </p>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          Змінити пошту
        </Button>
      </div>
      <Modal
        open={open}
        size="md"
        title="Зміна електронної пошти"
        description={
          <>
            Поточна пошта <span className="break-all font-medium text-foreground">{email}</span>{' '}
            діятиме, доки ви не введете код, надісланий на нову адресу.
          </>
        }
        onClose={() => setOpen(false)}
      >
        {pendingEmail === null ? (
          <NewEmailForm
            sending={change.sending}
            error={change.error}
            secondsUntilResend={change.secondsUntilResend}
            onSubmit={change.requestCode}
          />
        ) : (
          <>
            <CodeEntryForm
              email={pendingEmail}
              codeSent
              sending={change.sending}
              confirming={change.confirming}
              error={change.error}
              secondsUntilResend={change.secondsUntilResend}
              submitLabel="Змінити пошту"
              onResend={() => void change.requestCode(pendingEmail)}
              onSubmit={confirm}
            />
            <button
              type="button"
              onClick={change.reset}
              className="mt-3 w-full text-center text-sm text-muted hover:text-foreground"
            >
              Вказати іншу адресу
            </button>
          </>
        )}
      </Modal>
    </section>
  );
}
