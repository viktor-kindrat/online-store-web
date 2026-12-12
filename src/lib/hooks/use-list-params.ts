'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import type { Paginated } from '@/lib/api/types';

const PAGE_PARAM = 'page';

export type ListParamChanges = Readonly<Record<string, string | number | null>>;

export interface ListParams {
  page: number;
  value: (name: string) => string;
  update: (changes: ListParamChanges) => void;
}

function parsePage(raw: string | null): number {
  const page = Number(raw);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function useListParams(): ListParams {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const update = useCallback(
    (changes: ListParamChanges): void => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [name, value] of Object.entries(changes)) {
        if (value === null || value === '') {
          next.delete(name);
        } else {
          next.set(name, String(value));
        }
      }
      const pageChanged = PAGE_PARAM in changes;
      if (!pageChanged || next.get(PAGE_PARAM) === '1') {
        next.delete(PAGE_PARAM);
      }
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: pageChanged });
    },
    [pathname, router, searchParams],
  );

  const value = useCallback((name: string): string => searchParams.get(name) ?? '', [searchParams]);

  return { page: parsePage(searchParams.get(PAGE_PARAM)), value, update };
}

export function useClampedPage(
  list: Paginated<unknown> | null,
  update: ListParams['update'],
): void {
  const overflow = list !== null && list.total > 0 && list.page > list.totalPages;
  const lastPage = list?.totalPages ?? 1;
  useEffect(() => {
    if (overflow) {
      update({ page: lastPage });
    }
  }, [overflow, lastPage, update]);
}
