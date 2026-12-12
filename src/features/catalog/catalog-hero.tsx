'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import { buttonClasses } from '@/components/ui/button';
import type { Category, Paginated, Product } from '@/lib/api/types';
import { mediaUrl } from '@/lib/utils/media';

const HERO_CATEGORY_SLUGS = ['watches', 'bags', 'dresses'];

const TILE_LAYOUT = [
  'left-1/2 top-1/2 z-20 size-52 -translate-x-1/2 -translate-y-1/2',
  'bottom-2 left-0 z-10 size-36 -rotate-6',
  'right-0 top-2 z-10 size-36 rotate-6',
];

interface HeroTile {
  id: string;
  name: string;
  imageUrl: string;
}

function useHeroTiles(featured: Category[]): HeroTile[] {
  const [tiles, setTiles] = useState<HeroTile[]>([]);
  const key = featured.map((category) => category.id).join(',');

  useEffect(() => {
    if (!key) {
      return;
    }
    let active = true;
    Promise.all(
      key.split(',').map((categoryId) =>
        api
          .get<Paginated<Product>>(
            `/products?page=1&limit=1&sortBy=price&sortOrder=desc&categoryId=${categoryId}`,
          )
          .then((result) => result.items[0] ?? null)
          .catch(() => null),
      ),
    ).then((products) => {
      if (!active) {
        return;
      }
      setTiles(
        products.flatMap((product) => {
          const imageUrl = product ? mediaUrl(product.primaryImageUrl) : null;
          return product && imageUrl
            ? [{ id: product.id, name: product.name, imageUrl }]
            : [];
        }),
      );
    });
    return () => {
      active = false;
    };
  }, [key]);

  return tiles;
}

function HeroCollage({ tiles }: { tiles: HeroTile[] }) {
  if (tiles.length === 0) {
    return null;
  }
  return (
    <div className="relative hidden h-64 w-80 shrink-0 lg:block xl:w-96">
      {tiles.map((tile, index) => (
        <Link
          key={tile.id}
          href={`/products/${tile.id}`}
          aria-label={tile.name}
          className={`absolute overflow-hidden rounded-2xl border-4 border-surface bg-surface-muted shadow-[var(--shadow-3)] transition-transform duration-300 hover:z-30 hover:scale-[1.04] ${TILE_LAYOUT[index] ?? ''}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tile.imageUrl} alt="" className="h-full w-full object-cover" />
        </Link>
      ))}
    </div>
  );
}

export function CatalogHero({ categories }: { categories: Category[] }) {
  const featured = HERO_CATEGORY_SLUGS.map((slug) =>
    categories.find((category) => category.slug === slug),
  ).filter((category): category is Category => category !== undefined);
  const tiles = useHeroTiles(featured);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-1)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-2/3 bg-[radial-gradient(circle_at_75%_50%,var(--accent-soft)_0%,transparent_65%)] md:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 bg-[radial-gradient(var(--border-strong)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(to_left,black,transparent)] md:block"
      />
      <div className="relative flex items-center justify-between gap-8 px-5 py-6 sm:px-10 sm:py-10">
        <div className="flex flex-col gap-4">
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
        <HeroCollage tiles={tiles} />
      </div>
    </div>
  );
}
