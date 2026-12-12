'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { Paginated, Product } from '@/lib/api/types';
import { errorMessage } from '@/lib/utils/errors';
import { catalogQueryKey, productsPath, type CatalogQuery } from './catalog-query';

const LOAD_ERROR = 'Не вдалося завантажити товари';

interface CatalogResults {
  queryKey: string;
  items: Product[];
  loadedPages: number;
  totalPages: number;
  total: number;
}

interface CatalogFailure {
  queryKey: string;
  message: string;
}

interface PendingPage {
  queryKey: string;
  page: number;
  controller: AbortController;
}

export interface CatalogProducts {
  products: Product[];
  total: number;
  loadedPages: number;
  hasMore: boolean;
  loadingFirstPage: boolean;
  loadingMore: boolean;
  error: string | null;
  loadMore: () => void;
}

function resultsFor(queryKey: string, page: Paginated<Product>): CatalogResults {
  return {
    queryKey,
    items: page.items,
    loadedPages: 1,
    totalPages: page.totalPages,
    total: page.total,
  };
}

function appendUnique(current: readonly Product[], incoming: readonly Product[]): Product[] {
  const seen = new Set(current.map((product) => product.id));
  return [...current, ...incoming.filter((product) => !seen.has(product.id))];
}

export function useCatalogProducts(
  query: CatalogQuery,
  initialPage: Paginated<Product>,
): CatalogProducts {
  const toast = useToast();
  const queryKey = catalogQueryKey(query);
  const [results, setResults] = useState<CatalogResults>(() =>
    resultsFor(queryKey, initialPage),
  );
  const [failure, setFailure] = useState<CatalogFailure | null>(null);
  const [pendingMore, setPendingMore] = useState<PendingPage | null>(null);
  const pendingMoreRef = useRef<PendingPage | null>(null);
  const resultsMatch = results.queryKey === queryKey;

  useEffect(() => {
    if (resultsMatch) {
      return;
    }
    pendingMoreRef.current?.controller.abort();
    pendingMoreRef.current = null;
    const controller = new AbortController();
    api
      .get<Paginated<Product>>(productsPath(query, 1), { signal: controller.signal })
      .then((page) => {
        if (!controller.signal.aborted) {
          setResults(resultsFor(queryKey, page));
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setFailure({ queryKey, message: errorMessage(cause, LOAD_ERROR) });
        }
      });
    return () => controller.abort();
  }, [query, queryKey, resultsMatch]);

  const loadMore = useCallback((): void => {
    const page = results.loadedPages + 1;
    if (!resultsMatch || pendingMoreRef.current || page > results.totalPages) {
      return;
    }
    const pending: PendingPage = { queryKey, page, controller: new AbortController() };
    pendingMoreRef.current = pending;
    setPendingMore(pending);
    api
      .get<Paginated<Product>>(productsPath(query, page), {
        signal: pending.controller.signal,
      })
      .then((next) => {
        if (pending.controller.signal.aborted) {
          return;
        }
        setResults((current) =>
          current.queryKey === pending.queryKey && current.loadedPages === page - 1
            ? {
                ...current,
                items: appendUnique(current.items, next.items),
                loadedPages: page,
                totalPages: next.totalPages,
                total: next.total,
              }
            : current,
        );
      })
      .catch((cause: unknown) => {
        if (!pending.controller.signal.aborted) {
          toast.reportError(cause, LOAD_ERROR);
        }
      })
      .finally(() => {
        if (pendingMoreRef.current === pending) {
          pendingMoreRef.current = null;
        }
        setPendingMore((current) => (current === pending ? null : current));
      });
  }, [query, queryKey, results, resultsMatch, toast]);

  const failed = !resultsMatch && failure?.queryKey === queryKey;

  return {
    products: resultsMatch ? results.items : [],
    total: resultsMatch ? results.total : 0,
    loadedPages: resultsMatch ? results.loadedPages : 0,
    hasMore: resultsMatch && results.loadedPages < results.totalPages,
    loadingFirstPage: !resultsMatch && !failed,
    loadingMore: pendingMore?.queryKey === queryKey,
    error: failed ? (failure?.message ?? LOAD_ERROR) : null,
    loadMore,
  };
}
