'use client';

import { useCallback, useMemo } from 'react';
import type { ProductList, StockBalanceView } from '@/lib/api/types';
import { useApiResource, type ApiResource } from '@/lib/hooks/use-api-resource';
import { useClampedPage, useListParams } from '@/lib/hooks/use-list-params';

const SEARCH_PARAM = 'search';

export interface AdminProductPage {
  page: number;
  search: string;
  products: ApiResource<ProductList>;
  stock: ApiResource<StockBalanceView[]>;
  stockByProductId: ReadonlyMap<string, StockBalanceView>;
  setSearch: (search: string) => void;
  setPage: (page: number) => void;
}

function productsPath(page: number, limit: number, search: string): string {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) {
    query.set(SEARCH_PARAM, search);
  }
  return `/admin/products?${query.toString()}`;
}

function stockPath(productIds: readonly string[]): string | null {
  if (productIds.length === 0) {
    return null;
  }
  const query = new URLSearchParams();
  for (const productId of productIds) {
    query.append('productId', productId);
  }
  return `/admin/inventory?${query.toString()}`;
}

export function useAdminProductPage(pageSize: number): AdminProductPage {
  const { page, value, update } = useListParams();
  const search = value(SEARCH_PARAM);
  const products = useApiResource<ProductList>(productsPath(page, pageSize, search));
  useClampedPage(products.data, update);
  const visibleIds = products.data?.items.map((product) => product.id) ?? [];
  const stock = useApiResource<StockBalanceView[]>(stockPath(visibleIds));
  const stockByProductId = useMemo(
    () => new Map((stock.data ?? []).map((balance) => [balance.productId, balance])),
    [stock.data],
  );
  const setSearch = useCallback(
    (next: string) => update({ [SEARCH_PARAM]: next || null }),
    [update],
  );
  const setPage = useCallback((next: number) => update({ page: next }), [update]);

  return { page, search, products, stock, stockByProductId, setSearch, setPage };
}
