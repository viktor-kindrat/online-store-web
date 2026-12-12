'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { useSession } from '@/features/auth/session';
import { safeNextPath } from '@/features/auth/safe-next-path';
import { VerificationCodeForm } from './verification-code-form';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CARD =
  'mx-auto flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-1)] sm:p-8';

function EmailStep({ onSubmit }: { onSubmit: (email: string) => void }): ReactNode {
  const [email, setEmail] = useState('');
  const valid = EMAIL_PATTERN.test(email.trim());
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) {
          onSubmit(email.trim().toLowerCase());
        }
      }}
      className="flex flex-col gap-4"
    >
      <label className="flex flex-col gap-1 text-sm">
        Email, вказаний під час реєстрації
        <Input
          type="email"
          autoComplete="email"
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <Button variant="primary" size="lg" type="submit" disabled={!valid}>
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
          <VerificationCodeForm key={targetEmail} email={targetEmail} onVerified={verified} />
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
