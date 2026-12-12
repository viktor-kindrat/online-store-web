'use client';

import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function StoreError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-3 py-16 text-center"
    >
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        Не вдалося завантажити сторінку
      </h1>
      <p className="text-muted">
        Сервер магазину тимчасово недоступний. Спробуйте ще раз за хвилину.
      </p>
      <Button variant="secondary" onClick={() => retry()} className="mt-2">
        <RotateCcw className="size-4" aria-hidden />
        Спробувати ще раз
      </Button>
    </section>
  );
}
