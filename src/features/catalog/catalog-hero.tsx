import Image from 'next/image';
import Link from 'next/link';
import { Suspense, type ReactNode } from 'react';
import { buttonClasses } from '@/components/ui/button';
import type { Category } from '@/lib/api/types';
import { mediaUrl } from '@/lib/utils/media';
import { getMostExpensiveProduct, heroCategories } from './catalog-data';

const TILE_LAYOUT = [
  'left-1/2 top-1/2 z-20 size-52 -translate-x-1/2 -translate-y-1/2',
  'bottom-2 left-0 z-10 size-36 -rotate-6',
  'right-0 top-2 z-10 size-36 rotate-6',
];
const MAIN_TILE_SIZE = '208px';
const SIDE_TILE_SIZE = '144px';

interface HeroTile {
  id: string;
  name: string;
  imageUrl: string;
}

async function loadHeroTiles(featured: readonly Category[]): Promise<HeroTile[]> {
  const products = await Promise.all(
    featured.map((category) => getMostExpensiveProduct(category.id)),
  );
  return products.flatMap((product) => {
    const imageUrl = product ? mediaUrl(product.primaryImageUrl) : null;
    return product && imageUrl ? [{ id: product.id, name: product.name, imageUrl }] : [];
  });
}

async function HeroCollage({ featured }: { featured: readonly Category[] }) {
  const tiles = await loadHeroTiles(featured);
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
          <Image
            src={tile.imageUrl}
            alt=""
            fill
            unoptimized
            sizes={index === 0 ? MAIN_TILE_SIZE : SIDE_TILE_SIZE}
            className="object-cover"
          />
        </Link>
      ))}
    </div>
  );
}

export function CatalogHero({ categories }: { categories: readonly Category[] }): ReactNode {
  const featured = heroCategories(categories);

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
        <Suspense fallback={null}>
          <HeroCollage featured={featured} />
        </Suspense>
      </div>
    </div>
  );
}
