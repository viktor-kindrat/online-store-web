import 'server-only';
import { unstable_rethrow } from 'next/navigation';
import { cache } from 'react';
import { isNotFound, serverGet } from '@/lib/api/server';
import type { Category, Paginated, Product, ProductDetail } from '@/lib/api/types';
import { defaultCatalogQuery, productsPath } from './catalog-query';

const HERO_CATEGORY_SLUGS = ['watches', 'bags', 'dresses'];

export const getCategories = cache(
  (): Promise<Category[]> => serverGet<Category[]>('/categories'),
);

export const findCategoryBySlug = cache(
  async (slug: string): Promise<Category | null> => {
    const categories = await getCategories();
    return categories.find((category) => category.slug === slug) ?? null;
  },
);

export const getFirstCatalogPage = cache(
  (categoryId: string | null): Promise<Paginated<Product>> =>
    serverGet<Paginated<Product>>(productsPath(defaultCatalogQuery(categoryId), 1)),
);

export const getProduct = cache(
  async (id: string): Promise<ProductDetail | null> => {
    try {
      return await serverGet<ProductDetail>(`/products/${encodeURIComponent(id)}`);
    } catch (cause) {
      unstable_rethrow(cause);
      if (isNotFound(cause)) {
        return null;
      }
      throw cause;
    }
  },
);

export function heroCategories(categories: readonly Category[]): Category[] {
  return HERO_CATEGORY_SLUGS.flatMap((slug) => {
    const category = categories.find((item) => item.slug === slug);
    return category ? [category] : [];
  });
}

export async function getMostExpensiveProduct(
  categoryId: string,
): Promise<Product | null> {
  try {
    const page = await serverGet<Paginated<Product>>(
      `/products?page=1&limit=1&sortBy=price&sortOrder=desc&categoryId=${encodeURIComponent(categoryId)}`,
    );
    return page.items[0] ?? null;
  } catch (cause) {
    unstable_rethrow(cause);
    return null;
  }
}
