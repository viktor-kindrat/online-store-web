'use client';

import { TicketPercent, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const PROMO_CODE_MAX_LENGTH = 50;
const PROMO_ERROR_ID = 'promo-code-error';

interface PromoCodeFieldProps {
  appliedPromo: string | null;
  error: string | null;
  checking: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
}

export function PromoCodeField({
  appliedPromo,
  error,
  checking,
  onApply,
  onRemove,
}: PromoCodeFieldProps) {
  const [code, setCode] = useState('');

  if (appliedPromo) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-surface-muted px-3 py-2 text-sm">
        <span className="inline-flex items-center gap-2">
          <TicketPercent className="size-4" aria-hidden />
          Промокод <span className="font-mono font-medium">{appliedPromo}</span>
          {checking ? 'перевіряється…' : 'застосовано'}
        </span>
        <button
          type="button"
          onClick={() => {
            setCode('');
            onRemove();
          }}
          aria-label="Прибрати промокод"
          className="rounded-control p-1 text-muted transition-colors hover:text-foreground"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  const apply = (): void => {
    onApply(code);
  };

  return (
    <div className="flex flex-col gap-1 text-sm">
      <label htmlFor="promo-code">Промокод</label>
      <div className="flex gap-2">
        <Input
          id="promo-code"
          className="min-w-0 flex-1"
          autoComplete="off"
          value={code}
          maxLength={PROMO_CODE_MAX_LENGTH}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? PROMO_ERROR_ID : undefined}
          onChange={(event) => setCode(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              apply();
            }
          }}
        />
        <Button
          variant="outline"
          onClick={apply}
          disabled={code.trim().length === 0}
        >
          Застосувати
        </Button>
      </div>
      {error ? (
        <p id={PROMO_ERROR_ID} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
