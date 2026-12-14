import { CreditCard, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const LOGO_SIZE = 36;
const FOOTER_LINK = 'text-muted transition-colors hover:text-foreground';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface-muted/40">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 text-sm sm:grid-cols-3">
        <div className="flex flex-col gap-3">
          <Image
            src="/logo.png"
            alt="M&amp;H"
            width={LOGO_SIZE}
            height={LOGO_SIZE}
            unoptimized
            className="h-9 w-fit"
          />
          <p className="max-w-xs text-muted">
            Одяг, взуття та аксесуари: від повсякденних речей до годинників і
            прикрас.
          </p>
        </div>
        <nav aria-label="Покупцям" className="flex flex-col gap-2">
          <h2 className="font-semibold">Покупцям</h2>
          <Link href="/" className={FOOTER_LINK}>
            Каталог
          </Link>
          <Link href="/cart" className={FOOTER_LINK}>
            Кошик
          </Link>
          <Link href="/orders" className={FOOTER_LINK}>
            Мої замовлення
          </Link>
          <Link href="/privacy" className={FOOTER_LINK}>
            Політика конфіденційності
          </Link>
        </nav>
        <div className="flex flex-col gap-2">
          <h2 className="font-semibold">Доставка та оплата</h2>
          <p className="flex items-start gap-2 text-muted">
            <Truck className="mt-0.5 size-4 shrink-0" aria-hidden />
            Кур&apos;єр, поштова служба або самовивіз. Вартість видно при
            оформленні.
          </p>
          <p className="flex items-start gap-2 text-muted">
            <CreditCard className="mt-0.5 size-4 shrink-0" aria-hidden />
            Онлайн-оплата карткою після підтвердження замовлення.
          </p>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-5xl px-4 py-4 text-xs text-muted">
          © M&amp;H
        </p>
      </div>
    </footer>
  );
}
