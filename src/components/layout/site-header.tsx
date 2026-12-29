'use client';

import {
  ClipboardList,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Shield,
  ShoppingCart,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { api } from '@/lib/api/client';
import { useSession } from '@/features/auth/session';
import { useCart } from '@/features/cart/cart-store';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { useToast } from '@/components/ui/toast';

const LOGO_SIZE = 36;

const NAV_LINK =
  'flex min-h-10 items-center gap-1.5 rounded-control px-2 transition-colors hover:bg-surface-muted';
const MENU_LINK =
  'flex min-h-12 items-center gap-3 rounded-control px-3 text-base transition-colors hover:bg-surface-muted';

function CartBadge({ count }: { count: number }): ReactNode {
  if (count <= 0) {
    return null;
  }
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 py-0.5 text-xs font-semibold leading-none text-accent-foreground tabular-nums">
      {count}
    </span>
  );
}

export function SiteHeader() {
  const router = useRouter();
  const toast = useToast();
  const { user, loading, refresh } = useSession();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = (): void => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  async function logout(): Promise<void> {
    setMenuOpen(false);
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

  const cartLabel = count > 0 ? `Кошик, товарів: ${count}` : 'Кошик';

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <nav
        aria-label="Головна навігація"
        className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3 sm:gap-4"
      >
        <Link
          href="/"
          aria-label="M&H — на головну"
          className="mr-2 flex shrink-0 items-center"
        >
          <Image
            src="/logo.png"
            alt=""
            width={LOGO_SIZE}
            height={LOGO_SIZE}
            unoptimized
            preload
            className="h-9 w-auto"
          />
        </Link>

        <div className="hidden flex-1 items-center gap-1 text-sm md:flex">
          <Link href="/" className={NAV_LINK}>
            <LayoutGrid className="size-4" aria-hidden />
            Каталог
          </Link>
          {user ? (
            <Link href="/orders" className={NAV_LINK}>
              <ClipboardList className="size-4" aria-hidden />
              Замовлення
            </Link>
          ) : null}
          {user ? (
            <Link href="/profile" className={NAV_LINK}>
              <User className="size-4" aria-hidden />
              Профіль
            </Link>
          ) : null}
          {user?.role === 'ADMIN' ? (
            <Link href="/admin" className={NAV_LINK}>
              <Shield className="size-4" aria-hidden />
              Керування
            </Link>
          ) : null}
        </div>

        <div className="ml-auto flex items-center gap-1 text-sm">
          <ThemeToggle />
          <Link href="/cart" aria-label={cartLabel} className={NAV_LINK}>
            <ShoppingCart className="size-5 md:size-4" aria-hidden />
            <span className="hidden md:inline">Кошик</span>
            <CartBadge count={count} />
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            {loading ? null : user ? (
              <button
                type="button"
                onClick={() => void logout()}
                className={NAV_LINK}
              >
                <LogOut className="size-4" aria-hidden />
                Вийти
              </button>
            ) : (
              <>
                <Link href="/login" className={NAV_LINK}>
                  <LogIn className="size-4" aria-hidden />
                  Увійти
                </Link>
                <Link href="/register" className={NAV_LINK}>
                  <UserPlus className="size-4" aria-hidden />
                  Реєстрація
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Закрити меню' : 'Відкрити меню'}
            className="flex size-10 items-center justify-center rounded-control transition-colors hover:bg-surface-muted md:hidden"
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden />
            ) : (
              <Menu className="size-5" aria-hidden />
            )}
          </button>
        </div>
      </nav>

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="border-t border-border bg-background px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            <li>
              <Link href="/" className={MENU_LINK} onClick={closeMenu}>
                <LayoutGrid className="size-5" aria-hidden />
                Каталог
              </Link>
            </li>
            {user ? (
              <li>
                <Link href="/orders" className={MENU_LINK} onClick={closeMenu}>
                  <ClipboardList className="size-5" aria-hidden />
                  Замовлення
                </Link>
              </li>
            ) : null}
            {user ? (
              <li>
                <Link href="/profile" className={MENU_LINK} onClick={closeMenu}>
                  <User className="size-5" aria-hidden />
                  Профіль
                </Link>
              </li>
            ) : null}
            {user?.role === 'ADMIN' ? (
              <li>
                <Link href="/admin" className={MENU_LINK} onClick={closeMenu}>
                  <Shield className="size-5" aria-hidden />
                  Керування
                </Link>
              </li>
            ) : null}
            {loading ? null : user ? (
              <li>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className={`${MENU_LINK} w-full`}
                >
                  <LogOut className="size-5" aria-hidden />
                  Вийти
                </button>
              </li>
            ) : (
              <>
                <li>
                  <Link href="/login" className={MENU_LINK} onClick={closeMenu}>
                    <LogIn className="size-5" aria-hidden />
                    Увійти
                  </Link>
                </li>
                <li>
                  <Link href="/register" className={MENU_LINK} onClick={closeMenu}>
                    <UserPlus className="size-5" aria-hidden />
                    Реєстрація
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
