'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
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
const CODE_PATTERN = new RegExp(`^\\d{${VERIFICATION_CODE_LENGTH}}$`);

const verificationCodeSchema = z.object({
  code: z
    .string()
    .regex(CODE_PATTERN, `Код складається з ${VERIFICATION_CODE_LENGTH} цифр`),
});

type VerificationCodeValues = z.infer<typeof verificationCodeSchema>;

function digitsOnly(raw: string): string {
  return raw.replace(NON_DIGITS, '').slice(0, VERIFICATION_CODE_LENGTH);
}

export function VerificationCodeForm({
  email,
  sendOnMount = false,
  submitLabel = 'Підтвердити',
  onVerified,
}: VerificationCodeFormProps): ReactNode {
  const verification = useEmailVerification(email);
  const { control, handleSubmit, resetField, formState } = useForm({
    resolver: zodResolver(verificationCodeSchema),
    defaultValues: { code: '' },
  });
  const code = useWatch({ control, name: 'code' });
  const sentOnMount = useRef(false);
  const { codeSent, sendCode } = verification;

  useEffect(() => {
    if (sendOnMount && !codeSent && !sentOnMount.current) {
      sentOnMount.current = true;
      void sendCode();
    }
  }, [sendOnMount, codeSent, sendCode]);

  async function submit(values: VerificationCodeValues): Promise<void> {
    const user = await verification.confirm(values.code);
    if (user) {
      await onVerified(user);
    } else {
      resetField('code');
    }
  }

  const codeComplete = code.length === VERIFICATION_CODE_LENGTH;
  const errorId = 'verification-code-error';
  const shownError = formState.errors.code?.message ?? verification.error;

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(submit)(event)}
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
        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <Input
              {...field}
              onChange={(event) => field.onChange(digitsOnly(event.target.value))}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={VERIFICATION_CODE_LENGTH}
              placeholder="000000"
              aria-invalid={shownError ? true : undefined}
              aria-describedby={shownError ? errorId : undefined}
              className="h-12 text-center font-mono text-xl tracking-[0.5em]"
            />
          )}
        />
        {shownError ? (
          <span id={errorId} role="alert" className="text-danger-text">
            {shownError}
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
