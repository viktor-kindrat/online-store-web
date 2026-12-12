import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonClasses } from '@/components/ui/button';

interface NotFoundMessageProps {
  title: string;
  description: string;
}

export function NotFoundMessage({ title, description }: NotFoundMessageProps): ReactNode {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-3 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">404</p>
      <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="text-muted">{description}</p>
      <Link href="/" className={buttonClasses({ variant: 'secondary', className: 'mt-2' })}>
        До каталогу
      </Link>
    </section>
  );
}
