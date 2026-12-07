'use client';

import DOMPurify from 'isomorphic-dompurify';
import { Ban, Check, ShoppingCart } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import { useCart } from '@/features/cart/cart-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import type { ProductDetail as ProductDetailModel } from '@/lib/api/types';
import { mediaUrl } from '@/lib/utils/media';
import { formatMinor } from '@/lib/utils/money';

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

export function ProductDetail() {
  const params = useParams<{ id: string }>();
  const { addItem } = useCart();
  const toast = useToast();
  const [product, setProduct] = useState<ProductDetailModel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get<ProductDetailModel>(`/products/${params.id}`)
      .then((loaded) => {
        if (active) {
          setProduct(loaded);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof ApiError ? cause.message : 'Товар не знайдено');
        }
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  const sanitizedDescription = useMemo(
    () => (product ? DOMPurify.sanitize(product.description) : ''),
    [product],
  );

  if (error && !product) {
    return <p className="text-danger">{error}</p>;
  }
  if (!product) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-6 w-24" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const galleryUrls = product.images
    .map((image) => mediaUrl(image.url))
    .filter((url): url is string => url !== null);
  const fallbackImage = mediaUrl(product.primaryImageUrl);
  const mainImage = galleryUrls[selectedImage] ?? galleryUrls[0] ?? fallbackImage;
  const inStock = product.availableQuantity > 0;
  const maxQuantity = Math.min(product.availableQuantity, 99);

  function handleAddToCart(): void {
    if (!product || !inStock) {
      return;
    }
    addItem(
      {
        productId: product.id,
        name: product.name,
        unitPriceMinor: product.priceMinor,
        imageUrl: product.primaryImageUrl,
      },
      quantity,
    );
    toast.success('Додано в кошик');
  }

  return (
    <article className="flex flex-col gap-6">
      <div className="aspect-video w-full overflow-hidden rounded-xl border border-border bg-surface-muted">
        {mainImage ? (
          <img
            src={mainImage}
            alt={product.name}
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-muted">
            Немає зображення
          </div>
        )}
      </div>
      {galleryUrls.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {galleryUrls.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setSelectedImage(index)}
              className={`h-16 w-16 overflow-hidden rounded-control border transition-colors ${
                index === selectedImage
                  ? 'border-foreground'
                  : 'border-border hover:border-border-strong'
              }`}
            >
              <img src={url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <h1 className="font-display text-3xl font-semibold tracking-tight">
        {product.name}
      </h1>

      {inStock ? (
        <p className="inline-flex items-center gap-1.5 text-sm text-success">
          <Check className="size-4" aria-hidden />
          В наявності: {product.availableQuantity}
        </p>
      ) : (
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-danger">
          <Ban className="size-4" aria-hidden />
          Немає в наявності
        </p>
      )}

      <p className="text-2xl font-semibold tabular-nums">
        {formatMinor(product.priceMinor)}
      </p>

      {product.attributes.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Характеристики</h2>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            {product.attributes.map((attribute) => (
              <div
                key={`${attribute.name}:${attribute.value}`}
                className="flex justify-between gap-4 border-b border-border py-1"
              >
                <dt className="text-muted">{attribute.name}</dt>
                <dd className="text-right font-medium">{attribute.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Опис</h2>
        <div
          className={RICH_TEXT_CLASSES}
          dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
        />
      </section>

      <div className="flex items-center gap-3">
        <Input
          type="number"
          min={1}
          max={maxQuantity}
          value={quantity}
          disabled={!inStock}
          onChange={(event) =>
            setQuantity(
              Math.min(maxQuantity, Math.max(1, Number(event.target.value))),
            )
          }
          className="w-20"
        />
        <Button variant="primary" onClick={handleAddToCart} disabled={!inStock}>
          <ShoppingCart className="size-4" aria-hidden />
          {inStock ? 'Додати в кошик' : 'Недоступно'}
        </Button>
      </div>
      {!inStock ? (
        <p className="text-sm text-danger">
          Товар закінчився — замовлення наразі недоступне.
        </p>
      ) : null}
    </article>
  );
}
