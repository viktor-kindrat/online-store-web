'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import type { OrderLimits } from '@/lib/api/types';

let cachedLimits: Promise<OrderLimits> | null = null;

function loadOrderLimits(): Promise<OrderLimits> {
  if (!cachedLimits) {
    cachedLimits = api.get<OrderLimits>('/checkout/limits').catch((cause: unknown) => {
      cachedLimits = null;
      throw cause;
    });
  }
  return cachedLimits;
}

export function useOrderLimits(): OrderLimits | null {
  const [limits, setLimits] = useState<OrderLimits | null>(null);

  useEffect(() => {
    let active = true;
    loadOrderLimits()
      .then((loaded) => {
        if (active) {
          setLimits(loaded);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return limits;
}

export function exceedsSubtotalLimit(
  subtotalMinor: number,
  limits: OrderLimits | null,
): boolean {
  return limits !== null && subtotalMinor > limits.maxSubtotalMinor;
}
