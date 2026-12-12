import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  findCategoryBySlug,
  getCategories,
  getFirstCatalogPage,
} from './catalog-data';
import { CatalogHero } from './catalog-hero';
import { CatalogView } from './catalog-view';

const ALL_PRODUCTS_KEY = 'all';

export async function AllProductsSection(): Promise<ReactNode> {
  const [categories, firstPage] = await Promise.all([
    getCategories(),
    getFirstCatalogPage(null),
  ]);
  return (
    <CatalogView
      key={ALL_PRODUCTS_KEY}
      categories={categories}
      activeCategory={null}
      initialPage={firstPage}
      hero={<CatalogHero categories={categories} />}
    />
  );
}

export async function CategorySection({ slug }: { slug: string }): Promise<ReactNode> {
  const [categories, category] = await Promise.all([
    getCategories(),
    findCategoryBySlug(slug),
  ]);
  if (!category) {
    notFound();
  }
  const firstPage = await getFirstCatalogPage(category.id);
  return (
    <CatalogView
      key={category.id}
      categories={categories}
      activeCategory={category}
      initialPage={firstPage}
    />
  );
}
