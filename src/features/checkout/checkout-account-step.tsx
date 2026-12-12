'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useToast } from '@/components/ui/toast';
import {
  credentialsSchema,
  EMPTY_CREDENTIALS,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type Credentials,
} from '@/features/auth/credentials-schema';
import { registrationErrorMessage } from '@/features/auth/email-verification/verification-errors';
import { pendingVerificationStore } from '@/features/auth/email-verification/pending-verification-store';
import { registrationPasswordMemory } from '@/features/auth/email-verification/registration-password-memory';
import { VerificationCodeForm } from '@/features/auth/email-verification/verification-code-form';
import { useSession } from '@/features/auth/session';
import { api } from '@/lib/api/client';
import type { PendingEmailVerificationView, UserView } from '@/lib/api/types';
import { MAX_EMAIL_LENGTH } from '@/lib/validation/fields';

type AuthMode = 'login' | 'register';

function StepHeading({ title, hint }: { title: string; hint: string }): ReactNode {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-sm text-muted">{hint}</p>
    </div>
  );
}

export function CheckoutAccountStep(): ReactNode {
  const { refresh } = useSession();
  const toast = useToast();
  const [mode, setMode] = useState<AuthMode>('register');
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(credentialsSchema),
    defaultValues: EMPTY_CREDENTIALS,
  });

  async function signIn(credentials: Credentials): Promise<void> {
    const ok = await toast.run(
      async () => {
        const user = await api.post<UserView>('/auth/login', credentials);
        if (!user.emailVerified) {
          registrationPasswordMemory.remember(user.email, credentials.password);
        }
      },
      { success: 'Вітаємо знову!', error: 'Не вдалося увійти' },
    );
    if (ok) {
      await refresh();
    }
  }

  async function signUp(credentials: Credentials): Promise<void> {
    try {
      const pending = await api.post<PendingEmailVerificationView>(
        '/auth/register',
        credentials,
      );
      pendingVerificationStore.remember(pending);
      registrationPasswordMemory.remember(pending.email, credentials.password);
      setPendingEmail(pending.email);
      toast.success('Акаунт створено — перевірте пошту');
    } catch (cause) {
      toast.error(registrationErrorMessage(cause));
    }
  }

  async function submit(credentials: Credentials): Promise<void> {
    await (mode === 'login' ? signIn(credentials) : signUp(credentials));
  }

  function restartRegistration(message: string): void {
    toast.error(message);
    setPendingEmail(null);
    setMode('register');
  }

  async function verified(): Promise<void> {
    await refresh();
    toast.success('Пошту підтверджено');
  }

  if (pendingEmail) {
    return (
      <div className="flex max-w-md flex-col gap-4">
        <StepHeading
          title="Крок 1 з 2 · Підтвердження пошти"
          hint="Введіть код із листа — після цього ви зможете оформити замовлення."
        />
        <VerificationCodeForm
          email={pendingEmail}
          submitLabel="Підтвердити та продовжити"
          onVerified={verified}
          onRegistrationChanged={restartRegistration}
        />
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(submit)(event)}
      className="flex max-w-md flex-col gap-4"
    >
      <StepHeading
        title="Крок 1 з 2 · Акаунт"
        hint="Створіть акаунт або увійдіть, щоб завершити замовлення. Кошик збережеться."
      />
      <SegmentedControl
        ariaLabel="Створити акаунт або увійти"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'register', label: 'Створити акаунт' },
          { value: 'login', label: 'Увійти' },
        ]}
      />
      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          maxLength={MAX_EMAIL_LENGTH}
          aria-invalid={errors.email ? true : undefined}
          {...register('email')}
        />
      </FormField>
      <FormField
        label="Пароль"
        error={errors.password?.message}
        hint={mode === 'register' ? `Щонайменше ${MIN_PASSWORD_LENGTH} символів` : null}
      >
        <PasswordInput
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          maxLength={MAX_PASSWORD_LENGTH}
          aria-invalid={errors.password ? true : undefined}
          {...register('password')}
        />
      </FormField>
      <Button variant="primary" size="lg" type="submit" disabled={isSubmitting}>
        {mode === 'login' ? 'Увійти та продовжити' : 'Створити акаунт та продовжити'}
      </Button>
    </form>
  );
}
