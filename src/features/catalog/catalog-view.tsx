'use client';

import { Search, SearchX } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, buttonClasses } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  ProductCardGridSkeleton,
  ProductCardSkeleton,
} from '@/components/ui/skeleton';
import type { Category, Paginated, Product } from '@/lib/api/types';
import { pluralizeProducts } from '@/lib/utils/plural';
import { DEFAULT_SORT, SORT_OPTIONS, type CatalogQuery } from './catalog-query';
import { ProductCard } from './product-card';
import { useCatalogProducts } from './use-catalog-products';

const SEARCH_DEBOUNCE_MS = 350;
const SEARCH_MAX_LENGTH = 200;

interface CatalogViewProps {
  categories: Category[];
  activeCategory: Category | null;
  initialPage: Paginated<Product>;
  hero?: ReactNode;
}

function pillClass(isActive: boolean): string {
  return `inline-flex h-9 items-center whitespace-nowrap rounded-full border px-4 text-sm transition-colors ${
    isActive
      ? 'border-foreground bg-foreground text-background'
      : 'border-border hover:border-border-strong hover:bg-surface-muted'
  }`;
}

export function CatalogView({
  categories,
  activeCategory,
  initialPage,
  hero = null,
}: CatalogViewProps) {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState(DEFAULT_SORT);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const categoryId = activeCategory?.id ?? null;
  const query = useMemo<CatalogQuery>(
    () => ({ categoryId, search, sort }),
    [categoryId, search, sort],
  );
  const catalog = useCatalogProducts(query, initialPage);
  const { loadMore } = catalog;

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        loadMore();
      }
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  const filtersActive = search !== '' || sort !== DEFAULT_SORT;

  function resetFilters(): void {
    setSearchInput('');
    setSearch('');
    setSort(DEFAULT_SORT);
  }

  return (
    <section className="flex flex-col gap-6">
      {hero}

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {activeCategory ? activeCategory.name : 'Усі товари'}
        </h1>
        {!catalog.loadingFirstPage && catalog.total > 0 ? (
          <p className="text-sm text-muted tabular-nums" aria-live="polite">
            {pluralizeProducts(catalog.total)}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            type="search"
            value={searchInput}
            maxLength={SEARCH_MAX_LENGTH}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Пошук за назвою…"
            aria-label="Пошук товарів"
            leadingIcon={<Search className="size-4" aria-hidden />}
            className="flex-1"
          />
          <label className="flex shrink-0 items-center gap-2 text-sm">
            <span className="text-muted">Сортування</span>
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Сортування"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <nav
          aria-label="Категорії"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          <Link
            href="/"
            aria-current={activeCategory === null ? 'page' : undefined}
            className={pillClass(activeCategory === null)}
          >
            Усі товари
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              aria-current={category.id === categoryId ? 'page' : undefined}
              className={pillClass(category.id === categoryId)}
            >
              {category.name}
            </Link>
          ))}
        </nav>
      </div>

      {catalog.error ? (
        <p className="text-danger-text">{catalog.error}</p>
      ) : catalog.loadingFirstPage ? (
        <ProductCardGridSkeleton count={6} />
      ) : catalog.products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center">
          <SearchX className="size-8 text-muted" aria-hidden />
          <p className="font-medium">
            {search
              ? `За запитом «${search}» нічого не знайдено`
              : 'У цій категорії поки немає товарів'}
          </p>
          <p className="max-w-sm text-sm text-muted">
            Перевірте написання, спробуйте коротший запит або перегляньте інші категорії.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {filtersActive ? (
              <Button variant="outline" onClick={resetFilters}>
                Скинути пошук
              </Button>
            ) : null}
            {activeCategory !== null ? (
              <Link href="/" className={buttonClasses({ variant: 'secondary' })}>
                Усі товари
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {catalog.loadingMore && catalog.hasMore ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          ) : null}
          <div ref={sentinelRef} className="h-8" aria-hidden />
          {!catalog.hasMore && !catalog.loadingMore && catalog.loadedPages > 1 ? (
            <p className="text-center text-sm text-muted">
              Ви переглянули всі товари ({catalog.total})
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
