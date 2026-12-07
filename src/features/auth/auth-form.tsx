'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import { useSession } from '@/features/auth/session';
import type { UserView } from '@/lib/api/types';

const credentialsSchema = z.object({
  email: z
    .string()
    .email('Невірна адреса електронної пошти')
    .max(254, 'Не більше 254 символів'),
  password: z
    .string()
    .min(8, 'Мінімум 8 символів')
    .max(100, 'Не більше 100 символів'),
});

type Credentials = z.infer<typeof credentialsSchema>;

interface AuthFormProps {
  mode: 'login' | 'register';
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { refresh } = useSession();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Credentials>({ resolver: zodResolver(credentialsSchema) });

  async function onSubmit(values: Credentials): Promise<void> {
    const ok = await toast.run(() => api.post<UserView>(`/auth/${mode}`, values), {
      success: mode === 'login' ? 'Вітаємо знову!' : 'Акаунт створено',
      error: 'Неочікувана помилка',
    });
    if (ok) {
      await refresh();
      router.push('/');
      router.refresh();
    }
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="mx-auto flex max-w-sm flex-col gap-4"
    >
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        {mode === 'login' ? 'Вхід' : 'Реєстрація'}
      </h1>
      <label className="flex flex-col gap-1 text-sm">
        Email
        <Input
          type="email"
          autoComplete="email"
          maxLength={254}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'auth-email-error' : undefined}
          {...register('email')}
        />
        {errors.email ? (
          <span id="auth-email-error" className="text-danger">
            {errors.email.message}
          </span>
        ) : null}
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Пароль
        <Input
          type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          maxLength={100}
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? 'auth-password-error' : undefined}
          {...register('password')}
        />
        {errors.password ? (
          <span id="auth-password-error" className="text-danger">
            {errors.password.message}
          </span>
        ) : null}
      </label>
      <Button variant="primary" type="submit" disabled={isSubmitting}>
        {mode === 'login' ? 'Увійти' : 'Створити акаунт'}
      </Button>
    </form>
  );
}
