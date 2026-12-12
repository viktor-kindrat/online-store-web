'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { useSession } from '@/features/auth/session';
import { emailStepSchema } from '@/features/auth/credentials-schema';
import { safeNextPath } from '@/features/auth/safe-next-path';
import { MAX_EMAIL_LENGTH } from '@/lib/validation/fields';
import { VerificationCodeForm } from './verification-code-form';

const CARD =
  'mx-auto flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-1)] sm:p-8';

function EmailStep({ onSubmit }: { onSubmit: (email: string) => void }): ReactNode {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(emailStepSchema),
    defaultValues: { email: '' },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit((values) => onSubmit(values.email))(event)}
      className="flex flex-col gap-4"
    >
      <FormField label="Email, вказаний під час реєстрації" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          maxLength={MAX_EMAIL_LENGTH}
          aria-invalid={errors.email ? true : undefined}
          {...register('email')}
        />
      </FormField>
      <Button variant="primary" size="lg" type="submit">
        Продовжити
      </Button>
    </form>
  );
}

export function VerifyEmailView(): ReactNode {
  const searchParams = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const { user, loading, refresh } = useSession();
  const next = safeNextPath(searchParams.get('next'));
  const [email, setEmail] = useState(() => searchParams.get('email')?.toLowerCase() ?? '');

  async function verified(): Promise<void> {
    await refresh();
    toast.success('Пошту підтверджено — ласкаво просимо до M&H!');
    router.push(next);
    router.refresh();
  }

  function restartRegistration(message: string): void {
    toast.error(message);
    router.push(next === '/' ? '/register' : `/register?next=${encodeURIComponent(next)}`);
  }

  if (loading) {
    return (
      <section className={CARD}>
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </section>
    );
  }

  if (user?.emailVerified) {
    return (
      <section className={CARD}>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Пошту підтверджено</h1>
        <p className="text-sm text-muted">Адреса {user.email} вже підтверджена.</p>
        <Link href={next} className="text-sm font-medium underline underline-offset-2">
          Перейти до магазину
        </Link>
      </section>
    );
  }

  const targetEmail = email || user?.email || '';

  return (
    <section className={CARD}>
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Підтвердження пошти</h1>
        <p className="text-sm text-muted">
          Введіть код із листа, щоб активувати акаунт і оформлювати замовлення.
        </p>
      </div>
      {targetEmail ? (
        <>
          <VerificationCodeForm
            key={targetEmail}
            email={targetEmail}
            onVerified={verified}
            onRegistrationChanged={restartRegistration}
          />
          {user ? null : (
            <button
              type="button"
              onClick={() => setEmail('')}
              className="text-center text-sm text-muted hover:text-foreground"
            >
              Змінити email
            </button>
          )}
        </>
      ) : (
        <EmailStep onSubmit={setEmail} />
      )}
    </section>
  );
}
