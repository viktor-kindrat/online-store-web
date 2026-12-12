import { Ban, Check, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Category, ProductDetail as ProductDetailModel } from '@/lib/api/types';
import { mediaUrl } from '@/lib/utils/media';
import { formatMinor } from '@/lib/utils/money';
import { sanitizeRichText } from '@/lib/utils/rich-text';
import { ProductGallery } from './product-gallery';
import { ProductPurchase } from './product-purchase';

const RICH_TEXT_CLASSES = [
  'max-w-none',
  'leading-relaxed',
  '[&_p]:my-2',
  '[&_h1]:text-2xl',
  '[&_h1]:font-semibold',
  '[&_h2]:text-xl',
  '[&_h2]:font-semibold',
  '[&_h3]:text-lg',
  '[&_h3]:font-semibold',
  '[&_strong]:font-semibold',
  '[&_em]:italic',
  '[&_u]:underline',
  '[&_a]:underline',
  '[&_a]:text-info',
  '[&_ul]:list-disc',
  '[&_ul]:pl-6',
  '[&_ol]:list-decimal',
  '[&_ol]:pl-6',
  '[&_img]:max-w-full',
  '[&_img]:h-auto',
  '[&_img]:rounded-control',
].join(' ');

function Breadcrumbs({
  category,
  productName,
}: {
  category: Category | null;
  productName: string;
}): ReactNode {
  return (
    <nav aria-label="Навігаційний ланцюжок" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link href="/" className="hover:text-foreground hover:underline">
            Каталог
          </Link>
        </li>
        {category ? (
          <>
            <ChevronRight className="size-3.5" aria-hidden />
            <li>
              <Link
                href={`/category/${category.slug}`}
                className="hover:text-foreground hover:underline"
              >
                {category.name}
              </Link>
            </li>
          </>
        ) : null}
        <ChevronRight className="size-3.5" aria-hidden />
        <li aria-current="page" className="line-clamp-1 text-foreground">
          {productName}
        </li>
      </ol>
    </nav>
  );
}

function galleryUrls(product: ProductDetailModel): string[] {
  const urls = product.images
    .map((image) => mediaUrl(image.url))
    .filter((url): url is string => url !== null);
  const fallback = mediaUrl(product.primaryImageUrl);
  return urls.length > 0 || !fallback ? urls : [fallback];
}

export function ProductDetail({
  product,
  category,
}: {
  product: ProductDetailModel;
  category: Category | null;
}): ReactNode {
  const inStock = product.availableQuantity > 0;
  const description = sanitizeRichText(product.description);

  return (
    <article className="flex flex-col gap-6 pb-20 lg:pb-0">
      <Breadcrumbs category={category} productName={product.name} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <ProductGallery name={product.name} imageUrls={galleryUrls(product)} />

        <div className="flex flex-col gap-5 lg:sticky lg:top-24">
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {product.name}
          </h1>

          <p className="text-3xl font-semibold tabular-nums">
            {formatMinor(product.priceMinor)}
          </p>

          {inStock ? (
            <p className="inline-flex items-center gap-1.5 text-sm text-success-text">
              <Check className="size-4" aria-hidden />
              В наявності: {product.availableQuantity} шт.
            </p>
          ) : (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-danger-text">
              <Ban className="size-4" aria-hidden />
              Товар закінчився, замовлення наразі недоступне
            </p>
          )}

          <ProductPurchase
            product={{
              id: product.id,
              name: product.name,
              priceMinor: product.priceMinor,
              maxPerOrder: product.maxPerOrder,
              primaryImageUrl: product.primaryImageUrl,
              availableQuantity: product.availableQuantity,
            }}
          />

          {product.attributes.length > 0 ? (
            <section className="flex flex-col gap-2 border-t border-border pt-5">
              <h2 className="text-lg font-semibold">Характеристики</h2>
              <dl className="flex flex-col">
                {product.attributes.map((attribute) => (
                  <div
                    key={`${attribute.name}:${attribute.value}`}
                    className="flex justify-between gap-4 border-b border-border py-2 text-sm"
                  >
                    <dt className="text-muted">{attribute.name}</dt>
                    <dd className="text-right font-medium">{attribute.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>
      </div>

      <section className="flex max-w-3xl flex-col gap-2">
        <h2 className="text-lg font-semibold">Опис</h2>
        <div
          className={RICH_TEXT_CLASSES}
          dangerouslySetInnerHTML={{ __html: description }}
        />
      </section>
    </article>
  );
}
