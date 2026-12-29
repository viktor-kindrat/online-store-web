'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { ProductDetail } from '@/lib/api/types';
import type { CartLine } from './cart-store';

export type CartStock = ReadonlyMap<string, number>;

const EMPTY_STOCK: CartStock = new Map();
const NOT_FOUND = 404;

async function loadAvailable(productId: string): Promise<number | null> {
  try {
    const product = await api.get<ProductDetail>(
      `/products/${encodeURIComponent(productId)}`,
    );
    return product.availableQuantity;
  } catch (cause) {
    return cause instanceof ApiError && cause.status === NOT_FOUND ? 0 : null;
  }
}

export function useCartStock(lines: readonly CartLine[]): CartStock {
  const [stock, setStock] = useState<CartStock>(EMPTY_STOCK);
  const productIds = lines.map((line) => line.productId).join(',');

  useEffect(() => {
    if (productIds.length === 0) {
      return;
    }
    let active = true;
    void Promise.all(
      productIds
        .split(',')
        .map(async (id) => [id, await loadAvailable(id)] as const),
    ).then((entries) => {
      if (active) {
        setStock(
          new Map(
            entries.filter(
              (entry): entry is readonly [string, number] => entry[1] !== null,
            ),
          ),
        );
      }
    });
    return () => {
      active = false;
    };
  }, [productIds]);

  return stock;
}
