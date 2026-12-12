'use client';

import { MailCheck } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { UserView } from '@/lib/api/types';
import { VERIFICATION_CODE_LENGTH } from './email-verification-api';
import { useEmailVerification } from './use-email-verification';
import { formatCountdown } from './use-resend-countdown';

interface VerificationCodeFormProps {
  email: string;
  sendOnMount?: boolean;
  submitLabel?: string;
  onVerified: (user: UserView) => void | Promise<void>;
}

const NON_DIGITS = /\D/g;

export function VerificationCodeForm({
  email,
  sendOnMount = false,
  submitLabel = 'Підтвердити',
  onVerified,
}: VerificationCodeFormProps): ReactNode {
  const verification = useEmailVerification(email);
  const [code, setCode] = useState('');
  const sentOnMount = useRef(false);
  const { codeSent, sendCode } = verification;

  useEffect(() => {
    if (sendOnMount && !codeSent && !sentOnMount.current) {
      sentOnMount.current = true;
      void sendCode();
    }
  }, [sendOnMount, codeSent, sendCode]);

  async function submit(): Promise<void> {
    const user = await verification.confirm(code);
    if (user) {
      await onVerified(user);
    } else {
      setCode('');
    }
  }

  const codeComplete = code.length === VERIFICATION_CODE_LENGTH;
  const errorId = 'verification-code-error';

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="flex flex-col gap-4"
    >
      <p className="flex items-start gap-2 text-sm text-muted">
        <MailCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <span>
          {verification.sending && !codeSent ? 'Надсилаємо код на ' : 'Ми надіслали 6-значний код на '}
          <span className="font-medium text-foreground">{email}</span>. Він дійсний 10 хвилин.
        </span>
      </p>
      <label className="flex flex-col gap-1 text-sm">
        Код підтвердження
        <Input
          value={code}
          onChange={(event) =>
            setCode(event.target.value.replace(NON_DIGITS, '').slice(0, VERIFICATION_CODE_LENGTH))
          }
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={VERIFICATION_CODE_LENGTH}
          placeholder="000000"
          aria-invalid={verification.error ? true : undefined}
          aria-describedby={verification.error ? errorId : undefined}
          className="h-12 text-center font-mono text-xl tracking-[0.5em]"
        />
        {verification.error ? (
          <span id={errorId} role="alert" className="text-danger-text">
            {verification.error}
          </span>
        ) : null}
      </label>
      <Button
        variant="primary"
        size="lg"
        type="submit"
        disabled={!codeComplete || verification.confirming}
      >
        {verification.confirming ? 'Перевірка…' : submitLabel}
      </Button>
      <p className="text-center text-sm text-muted">
        Не отримали лист?{' '}
        {verification.secondsUntilResend > 0 ? (
          <span className="tabular-nums">
            Надіслати ще раз можна через {formatCountdown(verification.secondsUntilResend)}
          </span>
        ) : (
          <button
            type="button"
            disabled={verification.sending}
            onClick={() => void sendCode()}
            className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover disabled:opacity-50"
          >
            {verification.sending ? 'Надсилаємо…' : 'Надіслати код ще раз'}
          </button>
        )}
      </p>
    </form>
  );
}
