'use client';

import { Check, ShoppingCart } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { maxLineQuantity, useCart } from '@/features/cart/cart-store';
import type { ProductDetail } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';

const ADDED_FEEDBACK_MS = 2000;

export type PurchasableProduct = Pick<
  ProductDetail,
  'id' | 'name' | 'priceMinor' | 'maxPerOrder' | 'primaryImageUrl' | 'availableQuantity'
>;

export function ProductPurchase({ product }: { product: PurchasableProduct }): ReactNode {
  const { addItem, lines } = useCart();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [buyBoxVisible, setBuyBoxVisible] = useState(true);
  const buyBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!justAdded) {
      return;
    }
    const timer = setTimeout(() => setJustAdded(false), ADDED_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [justAdded]);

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
  }, []);

  const inStock = product.availableQuantity > 0;
  const perOrderLimit = maxLineQuantity(product.maxPerOrder);
  const inCart = lines.find((line) => line.productId === product.id)?.quantity ?? 0;
  const purchaseLimit = Math.min(product.availableQuantity, perOrderLimit);
  const maxQuantity = Math.max(0, purchaseLimit - inCart);
  const canAdd = inStock && maxQuantity > 0;
  const selectedQuantity = Math.min(quantity, Math.max(1, maxQuantity));
  const price = formatMinor(product.priceMinor);

  function handleAddToCart(): void {
    if (!canAdd) {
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
    'Максимум уже в кошику'
  ) : (
    <>
      <ShoppingCart className="size-4" aria-hidden />
      Додати в кошик
    </>
  );

  return (
    <>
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
              setQuantity(Math.min(maxQuantity, Math.max(1, Number(event.target.value))))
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
          {product.availableQuantity < perOrderLimit
            ? `На складі лише ${product.availableQuantity} шт.`
            : `Не більше ${perOrderLimit} шт. в одному замовленні`}
          {inCart > 0 ? ` · у кошику вже ${inCart}` : ''}
        </p>
      ) : null}

      {inStock && !buyBoxVisible ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-5xl items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm text-muted">{product.name}</span>
              <span className="text-lg font-semibold tabular-nums">{price}</span>
            </div>
            <Button variant="primary" size="lg" onClick={handleAddToCart} disabled={!canAdd}>
              {addButtonContent}
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}
