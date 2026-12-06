'use client';

import {
  ClipboardList,
  LayoutGrid,
  LogIn,
  LogOut,
  Shield,
  ShoppingCart,
  UserPlus,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/client';
import { useSession } from '@/features/auth/session';
import { useCart } from '@/features/cart/cart-store';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { useToast } from '@/components/ui/toast';

export function SiteHeader() {
  const router = useRouter();
  const toast = useToast();
  const { user, loading, refresh } = useSession();
  const { count } = useCart();

  async function logout(): Promise<void> {
    const ok = await toast.run(() => api.post('/auth/logout'), {
      success: 'Ви вийшли з акаунта',
      error: 'Не вдалося вийти',
    });
    if (ok) {
      await refresh();
      router.push('/login');
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="M&amp;H" className="h-9 w-auto" />
          <span className="sr-only">M&amp;H</span>
        </Link>
        <div className="flex flex-1 items-center gap-5 text-sm">
          <Link href="/" className="flex items-center gap-1.5 hover:underline">
            <LayoutGrid className="size-4" aria-hidden />
            Каталог
          </Link>
          <Link
            href="/cart"
            className="flex items-center gap-1.5 hover:underline"
          >
            <ShoppingCart className="size-4" aria-hidden />
            Кошик
            {count > 0 ? (
              <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 py-0.5 text-xs font-semibold text-accent-foreground">
                {count}
              </span>
            ) : null}
          </Link>
          {user ? (
            <Link
              href="/orders"
              className="flex items-center gap-1.5 hover:underline"
            >
              <ClipboardList className="size-4" aria-hidden />
              Замовлення
            </Link>
          ) : null}
          {user?.role === 'ADMIN' ? (
            <Link
              href="/admin"
              className="flex items-center gap-1.5 hover:underline"
            >
              <Shield className="size-4" aria-hidden />
              Адмінка
            </Link>
          ) : null}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <ThemeToggle />
          {loading ? null : user ? (
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-2 rounded-control border border-border px-3 py-1.5 transition-colors hover:border-border-strong hover:bg-surface-muted"
            >
              <LogOut className="size-4" aria-hidden />
              Вийти
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-1.5 hover:underline"
              >
                <LogIn className="size-4" aria-hidden />
                Увійти
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-1.5 hover:underline"
              >
                <UserPlus className="size-4" aria-hidden />
                Реєстрація
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
