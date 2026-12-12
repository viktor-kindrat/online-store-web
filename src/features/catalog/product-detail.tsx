'use client';

import { Ban, Check, ChevronRight, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import { maxLineQuantity, useCart } from '@/features/cart/cart-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import type {
  Category,
  ProductDetail as ProductDetailModel,
} from '@/lib/api/types';
import { mediaUrl } from '@/lib/utils/media';
import { sanitizeRichText } from '@/lib/utils/rich-text';
import { formatMinor } from '@/lib/utils/money';

const ADDED_FEEDBACK_MS = 2000;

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

function ProductDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-4 w-64" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Skeleton className="aspect-square w-full rounded-xl" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

function Breadcrumbs({
  category,
  productName,
}: {
  category: Category | null;
  productName: string;
}) {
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

export function ProductDetail() {
  const params = useParams<{ id: string }>();
  const { addItem, lines } = useCart();
  const toast = useToast();
  const [product, setProduct] = useState<ProductDetailModel | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [buyBoxVisible, setBuyBoxVisible] = useState(true);
  const buyBoxRef = useRef<HTMLDivElement | null>(null);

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

  const categoryId = product?.categoryId ?? null;

  useEffect(() => {
    if (!categoryId) {
      return;
    }
    let active = true;
    api
      .get<Category[]>('/categories')
      .then((categories) => {
        if (active) {
          setCategory(categories.find((item) => item.id === categoryId) ?? null);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [categoryId]);

  useEffect(() => {
    if (!justAdded) {
      return;
    }
    const timer = setTimeout(() => setJustAdded(false), ADDED_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const hasProduct = product !== null;

  useEffect(() => {
    const box = buyBoxRef.current;
    if (!box) {
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      setBuyBoxVisible(entries[0]?.isIntersecting ?? true);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [hasProduct]);

  const sanitizedDescription = useMemo(
    () => (product ? sanitizeRichText(product.description) : ''),
    [product],
  );

  if (error && !product) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-danger-text">{error}</p>
        <Link href="/" className="w-fit text-sm underline underline-offset-2">
          Повернутися до каталогу
        </Link>
      </div>
    );
  }
  if (!product) {
    return <ProductDetailSkeleton />;
  }

  const galleryUrls = product.images
    .map((image) => mediaUrl(image.url))
    .filter((url): url is string => url !== null);
  const fallbackImage = mediaUrl(product.primaryImageUrl);
  const mainImage = galleryUrls[selectedImage] ?? galleryUrls[0] ?? fallbackImage;
  const inStock = product.availableQuantity > 0;
  const perOrderLimit = maxLineQuantity(product.maxPerOrder);
  const inCart =
    lines.find((line) => line.productId === product.id)?.quantity ?? 0;
  const maxQuantity = Math.min(
    product.availableQuantity,
    Math.max(0, perOrderLimit - inCart),
  );
  const canAdd = inStock && maxQuantity > 0;
  const selectedQuantity = Math.min(quantity, Math.max(1, maxQuantity));
  const price = formatMinor(product.priceMinor);

  function handleAddToCart(): void {
    if (!product || !canAdd) {
      return;
    }
    addItem(
      {
        productId: product.id,
        name: product.name,
        unitPriceMinor: product.priceMinor,
        maxPerOrder: product.maxPerOrder,
        imageUrl: product.primaryImageUrl,
      },
      selectedQuantity,
    );
    setJustAdded(true);
    toast.success(`«${product.name}» додано в кошик`, {
      label: 'Перейти до кошика',
      href: '/cart',
    });
  }

  const addButtonContent = !inStock ? (
    'Немає в наявності'
  ) : justAdded ? (
    <>
      <Check className="size-4" aria-hidden />
      Додано
    </>
  ) : !canAdd ? (
    'Ліміт уже в кошику'
  ) : (
    <>
      <ShoppingCart className="size-4" aria-hidden />
      Додати в кошик
    </>
  );

  return (
    <article className="flex flex-col gap-6 pb-20 lg:pb-0">
      <Breadcrumbs category={category} productName={product.name} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="flex flex-col gap-3">
          <div className="aspect-square w-full overflow-hidden rounded-xl border border-border bg-surface-muted">
            {mainImage ? (
              // eslint-disable-next-line @next/next/no-img-element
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
                  aria-label={`Фото ${index + 1}`}
                  aria-pressed={index === selectedImage}
                  className={`h-16 w-16 overflow-hidden rounded-control border transition-colors ${
                    index === selectedImage
                      ? 'border-foreground'
                      : 'border-border hover:border-border-strong'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-5 lg:sticky lg:top-24">
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            {product.name}
          </h1>

          <p className="text-3xl font-semibold tabular-nums">{price}</p>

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

          <div ref={buyBoxRef} className="flex items-end gap-3">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted">Кількість</span>
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                max={maxQuantity}
                value={selectedQuantity}
                disabled={!canAdd}
                onChange={(event) =>
                  setQuantity(
                    Math.min(maxQuantity, Math.max(1, Number(event.target.value))),
                  )
                }
                className="h-12 w-20"
              />
            </label>
            <Button
              variant="primary"
              size="lg"
              onClick={handleAddToCart}
              disabled={!canAdd}
              className="flex-1"
            >
              {addButtonContent}
            </Button>
          </div>

          {inStock ? (
            <p className="-mt-2 text-sm text-muted">
              Не більше {perOrderLimit} шт. в одному замовленні
              {inCart > 0 ? ` · у кошику вже ${inCart}` : ''}
            </p>
          ) : null}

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
          dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
        />
      </section>

      {inStock && !buyBoxVisible ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-5xl items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm text-muted">{product.name}</span>
              <span className="text-lg font-semibold tabular-nums">{price}</span>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={handleAddToCart}
              disabled={!canAdd}
            >
              {addButtonContent}
            </Button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
