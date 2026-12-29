'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { emailStepSchema } from '@/features/auth/credentials-schema';
import { formatCountdown } from '@/features/auth/email-verification/use-resend-countdown';
import { MAX_EMAIL_LENGTH } from '@/lib/validation/fields';

interface NewEmailFormProps {
  sending: boolean;
  error: string | null;
  secondsUntilResend: number;
  onSubmit: (newEmail: string) => Promise<void>;
}

export function NewEmailForm({
  sending,
  error,
  secondsUntilResend,
  onSubmit,
}: NewEmailFormProps): ReactNode {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(emailStepSchema),
    defaultValues: { email: '' },
  });
  const shownError = formState.errors.email?.message ?? error ?? undefined;
  const waiting = secondsUntilResend > 0;

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(({ email }) => onSubmit(email))(event)}
      className="flex flex-col gap-4"
    >
      <FormField label="Нова пошта" error={shownError}>
        <Input
          type="email"
          autoComplete="email"
          autoFocus
          maxLength={MAX_EMAIL_LENGTH}
          aria-invalid={shownError ? true : undefined}
          {...register('email')}
        />
      </FormField>
      <Button variant="primary" size="lg" type="submit" disabled={sending || waiting}>
        {sending
          ? 'Надсилаємо…'
          : waiting
            ? `Новий код через ${formatCountdown(secondsUntilResend)}`
            : 'Надіслати код'}
      </Button>
    </form>
  );
}
