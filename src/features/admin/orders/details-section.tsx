import type { ReactNode } from 'react';

export function DetailsSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-md border border-border bg-surface p-4">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-muted">
        {title}
      </h3>
      {children}
    </section>
  );
}
