'use client';

import { ImageOff, Search, SearchX } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import { Button, buttonClasses } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import {
  ProductCardGridSkeleton,
  ProductCardSkeleton,
  Skeleton,
} from '@/components/ui/skeleton';
import type { Category, Paginated, Product } from '@/lib/api/types';
import { excerpt, toPlainText } from '@/lib/utils/html';
import { mediaUrl } from '@/lib/utils/media';
import { formatMinor } from '@/lib/utils/money';

const PAGE_SIZE = 12;
const DEFAULT_SORT = 'name-asc';

type SortField = 'name' | 'price';
type SortOrder = 'asc' | 'desc';

const SORT_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'name-asc', label: 'Назва: А–Я' },
  { value: 'name-desc', label: 'Назва: Я–А' },
  { value: 'price-asc', label: 'Ціна: від дешевих' },
  { value: 'price-desc', label: 'Ціна: від дорогих' },
];

function pluralizeProducts(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return `${count} товар`;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} товари`;
  }
  return `${count} товарів`;
}

const HERO_CATEGORY_SLUGS = ['watches', 'bags', 'dresses'];

function CatalogHero({ categories }: { categories: Category[] }) {
  const featured = HERO_CATEGORY_SLUGS.map((slug) =>
    categories.find((category) => category.slug === slug),
  ).filter((category): category is Category => category !== undefined);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface px-5 py-6 shadow-[var(--shadow-1)] sm:px-10 sm:py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        M&amp;H
      </p>
      <p className="max-w-xl font-display text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
        Одяг, взуття та аксесуари, які залишаються з вами надовго
      </p>
      <p className="hidden max-w-lg text-muted sm:block">
        Швейцарські годинники, прикраси, сумки й повсякденний гардероб в одному каталозі.
      </p>
      {featured.length > 0 ? (
        <div className="flex flex-wrap gap-2 pt-1">
          {featured.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              className={buttonClasses({ variant: 'outline' })}
            >
              {category.name}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function CatalogView() {
  const params = useParams();
  const toast = useToast();
  const slug = typeof params.slug === 'string' ? params.slug : null;

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState(DEFAULT_SORT);

  const activeCategory =
    slug !== null ? (categories.find((item) => item.slug === slug) ?? null) : null;
  const categoryId = activeCategory?.id ?? null;
  const slugMissing =
    slug !== null && categoriesLoaded && activeCategory === null;
  const ready = slug === null || categoriesLoaded;

  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loadedCount, setLoadedCount] = useState(0);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const [sortBy, sortOrder] = sort.split('-') as [SortField, SortOrder];

  const buildUrl = useCallback(
    (page: number): string => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
        sortBy,
        sortOrder,
      });
      if (categoryId) {
        params.set('categoryId', categoryId);
      }
      if (search) {
        params.set('search', search);
      }
      return `/products?${params.toString()}`;
    },
    [categoryId, search, sortBy, sortOrder],
  );

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    api
      .get<Category[]>('/categories')
      .then((loaded) => {
        if (active) {
          setCategories(loaded);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) {
          setCategoriesLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || slugMissing) {
      return;
    }
    let active = true;
    loadingRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    api
      .get<Paginated<Product>>(buildUrl(1))
      .then((result) => {
        if (!active) {
          return;
        }
        setProducts(result.items);
        setTotalPages(result.totalPages);
        setTotal(result.total);
        setLoadedCount(1);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!active) {
          return;
        }
        setProducts([]);
        setLoadedCount(0);
        setTotalPages(1);
        setTotal(0);
        setError(
          cause instanceof ApiError
            ? cause.message
            : 'Не вдалося завантажити товари',
        );
      })
      .finally(() => {
        if (!active) {
          return;
        }
        loadingRef.current = false;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buildUrl, ready, slugMissing]);

  const loadMore = useCallback((): void => {
    if (loadingRef.current || loadedCount === 0) {
      return;
    }
    const page = loadedCount + 1;
    if (page > totalPages) {
      return;
    }
    loadingRef.current = true;
    setLoading(true);
    api
      .get<Paginated<Product>>(buildUrl(page))
      .then((result) => {
        setProducts((current) => [...current, ...result.items]);
        setTotalPages(result.totalPages);
        setTotal(result.total);
        setLoadedCount(page);
      })
      .catch((cause: unknown) => {
        toast.reportError(cause, 'Не вдалося завантажити товари');
      })
      .finally(() => {
        loadingRef.current = false;
        setLoading(false);
      });
  }, [loadedCount, totalPages, buildUrl, toast]);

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
    return () => {
      observer.disconnect();
    };
  }, [loadMore]);

  const hasMore = loadedCount < totalPages;
  const firstLoading = loading && loadedCount === 0;
  const filtersActive = search !== '' || sort !== DEFAULT_SORT;

  function resetFilters(): void {
    setSearchInput('');
    setSearch('');
    setSort(DEFAULT_SORT);
  }

  const pillClass = (isActive: boolean): string =>
    `inline-flex h-9 items-center whitespace-nowrap rounded-full border px-4 text-sm transition-colors ${
      isActive
        ? 'border-foreground bg-foreground text-background'
        : 'border-border hover:border-border-strong hover:bg-surface-muted'
    }`;

  return (
    <section className="flex flex-col gap-6">
      {slug === null ? <CatalogHero categories={categories} /> : null}

      {slug !== null && !categoriesLoaded ? (
        <Skeleton className="h-8 w-48" />
      ) : (
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {activeCategory ? activeCategory.name : 'Усі товари'}
          </h1>
          {!firstLoading && total > 0 ? (
            <p className="text-sm text-muted tabular-nums" aria-live="polite">
              {pluralizeProducts(total)}
            </p>
          ) : null}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            type="search"
            value={searchInput}
            maxLength={200}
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
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <Link
            href="/"
            aria-current={slug === null ? 'page' : undefined}
            className={pillClass(slug === null)}
          >
            Усі товари
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              aria-current={slug === category.slug ? 'page' : undefined}
              className={pillClass(slug === category.slug)}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>

      {slugMissing ? (
        <p className="text-muted">
          Категорію не знайдено.{' '}
          <Link href="/" className="underline">
            До всіх товарів
          </Link>
        </p>
      ) : error && products.length === 0 ? (
        <p className="text-danger-text">{error}</p>
      ) : firstLoading ? (
        <ProductCardGridSkeleton count={6} />
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center">
          <SearchX className="size-8 text-muted" aria-hidden />
          <p className="font-medium">
            {search ? `За запитом «${search}» нічого не знайдено` : 'У цій категорії поки немає товарів'}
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
            {slug !== null ? (
              <Link href="/" className={buttonClasses({ variant: 'secondary' })}>
                Усі товари
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const image = mediaUrl(product.primaryImageUrl);
              return (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-1)] transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-2)]"
                >
                  <div className="aspect-square w-full overflow-hidden bg-surface-muted">
                    {image ? (
                      <img
                        src={image}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-sm text-muted">
                        <ImageOff className="size-6" aria-hidden />
                        Немає зображення
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <h2 className="line-clamp-2 font-medium">{product.name}</h2>
                    <p className="line-clamp-2 flex-1 text-sm text-muted">
                      {excerpt(toPlainText(product.description), 110)}
                    </p>
                    <p className="text-lg font-semibold tabular-nums">
                      {formatMinor(product.priceMinor)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
          {loading && hasMore ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          ) : null}
          <div ref={sentinelRef} className="h-8" aria-hidden />
          {!hasMore && !loading && loadedCount > 1 ? (
            <p className="text-center text-sm text-muted">
              Ви переглянули всі товари ({total})
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
