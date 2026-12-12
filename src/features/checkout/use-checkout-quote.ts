'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CartLine } from '@/features/cart/cart-store';
import { api, ApiError } from '@/lib/api/client';
import type { CartView, DeliveryMethodCode, QuoteView } from '@/lib/api/types';

const PROMO_ERROR_MESSAGES: Record<string, string> = {
  PROMOTION_NOT_FOUND: 'Такого промокоду не існує.',
  PROMOTION_EXPIRED: 'Термін дії промокоду минув.',
  PROMOTION_USAGE_EXHAUSTED: 'Ліміт використань цього промокоду вичерпано.',
  PROMOTION_MINIMUM_NOT_MET: 'Сума замовлення замала для цього промокоду.',
};

export function promoErrorMessage(cause: unknown): string | undefined {
  return cause instanceof ApiError ? PROMO_ERROR_MESSAGES[cause.code] : undefined;
}

async function syncServerCart(lines: readonly CartLine[]): Promise<void> {
  const serverCart = await api.get<CartView>('/cart');
  const wanted = new Map(lines.map((line) => [line.productId, line.quantity]));
  for (const item of serverCart.items) {
    if (!wanted.has(item.productId)) {
      await api.del(`/cart/items/${item.id}`);
    }
  }
  for (const line of lines) {
    const existing = serverCart.items.find(
      (item) => item.productId === line.productId,
    );
    if (!existing) {
      await api.post('/cart/items', {
        productId: line.productId,
        quantity: line.quantity,
      });
    } else if (existing.quantity !== line.quantity) {
      await api.patch(`/cart/items/${existing.id}`, { quantity: line.quantity });
    }
  }
}

interface CartSync {
  lines: readonly CartLine[];
  promise: Promise<void>;
}

interface LoadedQuote {
  lines: readonly CartLine[];
  deliveryMethod: DeliveryMethodCode;
  promoCode: string | null;
  view: QuoteView | null;
}

export interface CheckoutQuote {
  quote: QuoteView | null;
  quoting: boolean;
  appliedPromo: string | null;
  promoError: string | null;
  applyPromo: (code: string) => void;
  removePromo: () => void;
  rejectPromo: (message: string) => void;
  syncCart: (lines: readonly CartLine[]) => Promise<void>;
}

export function useCheckoutQuote(
  lines: readonly CartLine[],
  deliveryMethod: DeliveryMethodCode,
  enabled: boolean,
): CheckoutQuote {
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<LoadedQuote | null>(null);
  const cartSync = useRef<CartSync | null>(null);

  const syncCart = useCallback((current: readonly CartLine[]): Promise<void> => {
    const previous = cartSync.current;
    if (previous && previous.lines === current) {
      return previous.promise;
    }
    const promise = (previous?.promise ?? Promise.resolve())
      .catch(() => undefined)
      .then(() => syncServerCart(current));
    cartSync.current = { lines: current, promise };
    promise.catch(() => {
      if (cartSync.current?.promise === promise) {
        cartSync.current = null;
      }
    });
    return promise;
  }, []);

  useEffect(() => {
    if (!enabled || lines.length === 0) {
      return;
    }
    let active = true;
    const request = { lines, deliveryMethod, promoCode: appliedPromo };
    syncCart(lines)
      .then(() =>
        api.post<QuoteView>('/checkout/quote', {
          deliveryMethod,
          ...(appliedPromo ? { promoCode: appliedPromo } : {}),
        }),
      )
      .then((view) => {
        if (active) {
          setLoaded({ ...request, view });
        }
      })
      .catch((cause: unknown) => {
        if (!active) {
          return;
        }
        const message = promoErrorMessage(cause);
        if (appliedPromo && message) {
          setAppliedPromo(null);
          setPromoError(message);
          return;
        }
        setLoaded({ ...request, view: null });
      });
    return () => {
      active = false;
    };
  }, [enabled, lines, deliveryMethod, appliedPromo, syncCart]);

  const upToDate =
    loaded !== null &&
    loaded.lines === lines &&
    loaded.deliveryMethod === deliveryMethod &&
    loaded.promoCode === appliedPromo;

  const applyPromo = useCallback((code: string): void => {
    const normalized = code.trim().toUpperCase();
    if (normalized.length === 0) {
      return;
    }
    setPromoError(null);
    setAppliedPromo(normalized);
  }, []);

  const removePromo = useCallback((): void => {
    setPromoError(null);
    setAppliedPromo(null);
  }, []);

  const rejectPromo = useCallback((message: string): void => {
    setAppliedPromo(null);
    setPromoError(message);
  }, []);

  return {
    quote: upToDate ? loaded.view : null,
    quoting: enabled && lines.length > 0 && !upToDate,
    appliedPromo,
    promoError,
    applyPromo,
    removePromo,
    rejectPromo,
    syncCart,
  };
}
