import 'server-only';
import type { Metadata } from 'next';
import { unstable_rethrow } from 'next/navigation';
import { SITE_NAME, SITE_OPEN_GRAPH } from '@/lib/config/site';
import { excerpt, toPlainText } from '@/lib/utils/html';
import { mediaUrl } from '@/lib/utils/media';
import { formatMinor } from '@/lib/utils/money';
import { pluralizeProducts } from '@/lib/utils/plural';
import { findCategoryBySlug, getFirstCatalogPage, getProduct } from './catalog-data';

const DESCRIPTION_LENGTH = 160;
const NOT_INDEXED: Metadata['robots'] = { index: false, follow: true };

async function loadOrNull<TValue>(load: () => Promise<TValue | null>): Promise<TValue | null> {
  try {
    return await load();
  } catch (cause) {
    unstable_rethrow(cause);
    return null;
  }
}

export async function categoryMetadata(slug: string): Promise<Metadata> {
  const category = await loadOrNull(() => findCategoryBySlug(slug));
  if (!category) {
    return { title: 'Категорію не знайдено', robots: NOT_INDEXED };
  }
  const firstPage = await loadOrNull(() => getFirstCatalogPage(category.id));
  const assortment = firstPage ? `${pluralizeProducts(firstPage.total)} з фото, цінами` : 'фото, ціни';
  const description = `${category.name} в інтернет-магазині ${SITE_NAME}: ${assortment} та характеристиками.`;
  const url = `/category/${category.slug}`;
  return {
    title: category.name,
    description,
    alternates: { canonical: url },
    openGraph: { ...SITE_OPEN_GRAPH, title: category.name, description, url },
    twitter: { card: 'summary_large_image', title: category.name, description },
  };
}

export async function productMetadata(id: string): Promise<Metadata> {
  const product = await loadOrNull(() => getProduct(id));
  if (!product) {
    return { title: 'Товар не знайдено', robots: NOT_INDEXED };
  }
  const description =
    excerpt(toPlainText(product.description), DESCRIPTION_LENGTH) ||
    `${product.name} за ${formatMinor(product.priceMinor)} в інтернет-магазині ${SITE_NAME}.`;
  const url = `/products/${product.id}`;
  const image = mediaUrl(product.primaryImageUrl);
  const images = image ? [{ url: image, alt: product.name }] : undefined;
  return {
    title: product.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...SITE_OPEN_GRAPH,
      title: product.name,
      description,
      url,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
      ...(images ? { images } : {}),
    },
  };
}
