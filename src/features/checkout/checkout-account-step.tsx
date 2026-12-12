'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useToast } from '@/components/ui/toast';
import { registrationErrorMessage } from '@/features/auth/email-verification/verification-errors';
import { pendingVerificationStore } from '@/features/auth/email-verification/pending-verification-store';
import { VerificationCodeForm } from '@/features/auth/email-verification/verification-code-form';
import { useSession } from '@/features/auth/session';
import { api } from '@/lib/api/client';
import type { PendingEmailVerificationView } from '@/lib/api/types';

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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  async function signIn(): Promise<void> {
    const ok = await toast.run(() => api.post('/auth/login', { email, password }), {
      success: 'Вітаємо знову!',
      error: 'Не вдалося увійти',
    });
    if (ok) {
      await refresh();
    }
  }

  async function signUp(): Promise<void> {
    try {
      const pending = await api.post<PendingEmailVerificationView>('/auth/register', {
        email,
        password,
      });
      pendingVerificationStore.remember(pending);
      setPendingEmail(pending.email);
      toast.success('Акаунт створено — перевірте пошту');
    } catch (cause) {
      toast.error(registrationErrorMessage(cause));
    }
  }

  async function submit(): Promise<void> {
    setSubmitting(true);
    await (mode === 'login' ? signIn() : signUp());
    setSubmitting(false);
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
        />
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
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
      <label className="flex flex-col gap-1 text-sm">
        Email
        <Input
          type="email"
          autoComplete="email"
          value={email}
          maxLength={254}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Пароль
        <PasswordInput
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          value={password}
          maxLength={100}
          onChange={(event) => setPassword(event.target.value)}
        />
        {mode === 'register' ? (
          <span className="text-muted">Щонайменше 8 символів</span>
        ) : null}
      </label>
      <Button variant="primary" size="lg" type="submit" disabled={submitting}>
        {mode === 'login' ? 'Увійти та продовжити' : 'Створити акаунт та продовжити'}
      </Button>
    </form>
  );
}
