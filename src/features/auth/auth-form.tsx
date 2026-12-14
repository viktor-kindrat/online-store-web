'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { useToast } from '@/components/ui/toast';
import { registrationErrorMessage } from '@/features/auth/email-verification/verification-errors';
import { api } from '@/lib/api/client';
import { pendingVerificationStore } from '@/features/auth/email-verification/pending-verification-store';
import { registrationPasswordMemory } from '@/features/auth/email-verification/registration-password-memory';
import { verifyEmailHref } from '@/features/auth/email-verification/email-verification-api';
import { safeNextPath } from '@/features/auth/safe-next-path';
import { useSession } from '@/features/auth/session';
import {
  credentialsSchema,
  EMPTY_CREDENTIALS,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type Credentials,
} from '@/features/auth/credentials-schema';
import { MAX_EMAIL_LENGTH } from '@/lib/validation/fields';
import type { PendingEmailVerificationView, UserView } from '@/lib/api/types';

interface AuthFormProps {
  mode: 'login' | 'register';
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const isLogin = mode === 'login';
  const next = safeNextPath(searchParams.get('next'));
  const otherPath = isLogin ? '/register' : '/login';
  const otherHref =
    next === '/' ? otherPath : `${otherPath}?next=${encodeURIComponent(next)}`;
  const { refresh } = useSession();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(credentialsSchema),
    defaultValues: EMPTY_CREDENTIALS,
  });

  async function signIn(values: Credentials): Promise<void> {
    const ok = await toast.run(
      async () => {
        const user = await api.post<UserView>('/auth/login', values);
        if (!user.emailVerified) {
          registrationPasswordMemory.remember(user.email, values.password);
        }
      },
      { success: 'Вітаємо знову!', error: 'Не вдалося увійти' },
    );
    if (ok) {
      reset();
      await refresh();
      router.push(next);
      router.refresh();
    }
  }

  async function signUp(values: Credentials): Promise<void> {
    try {
      const pending = await api.post<PendingEmailVerificationView>('/auth/register', values);
      pendingVerificationStore.remember(pending);
      registrationPasswordMemory.remember(pending.email, values.password);
      reset();
      toast.success('Акаунт створено — перевірте пошту');
      router.push(verifyEmailHref(pending.email, next));
    } catch (cause) {
      toast.error(registrationErrorMessage(cause));
    }
  }

  async function onSubmit(values: Credentials): Promise<void> {
    await (isLogin ? signIn(values) : signUp(values));
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="mx-auto flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-1)] sm:p-8"
    >
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {isLogin ? 'Вхід' : 'Реєстрація'}
        </h1>
        <p className="text-sm text-muted">
          {isLogin
            ? 'Увійдіть, щоб оформлювати замовлення та бачити їхню історію.'
            : 'Створіть акаунт, щоб оформлювати замовлення та відстежувати їх.'}
        </p>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        Email
        <Input
          type="email"
          autoComplete="email"
          maxLength={MAX_EMAIL_LENGTH}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'auth-email-error' : undefined}
          {...register('email')}
        />
        {errors.email ? (
          <span id="auth-email-error" className="text-danger-text">
            {errors.email.message}
          </span>
        ) : null}
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Пароль
        <PasswordInput
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          maxLength={MAX_PASSWORD_LENGTH}
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? 'auth-password-error' : undefined}
          {...register('password')}
        />
        {errors.password ? (
          <span id="auth-password-error" className="text-danger-text">
            {errors.password.message}
          </span>
        ) : !isLogin ? (
          <span className="text-muted">Щонайменше {MIN_PASSWORD_LENGTH} символів</span>
        ) : null}
      </label>
      {!isLogin ? (
        <p className="text-xs text-muted">
          Створюючи акаунт, ви погоджуєтеся з{' '}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
            політикою конфіденційності
          </Link>
          .
        </p>
      ) : null}
      <Button variant="primary" size="lg" type="submit" disabled={isSubmitting}>
        {isSubmitting
          ? isLogin
            ? 'Вхід…'
            : 'Створення…'
          : isLogin
            ? 'Увійти'
            : 'Створити акаунт'}
      </Button>
      <p className="text-center text-sm text-muted">
        {isLogin ? 'Ще немає акаунта?' : 'Вже маєте акаунт?'}{' '}
        <Link href={otherHref} className="font-medium text-foreground underline underline-offset-2">
          {isLogin ? 'Зареєструватися' : 'Увійти'}
        </Link>
      </p>
    </form>
  );
}
