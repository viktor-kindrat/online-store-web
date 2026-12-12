import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { OrderItemView } from '@/lib/api/types';
import { mediaUrl } from '@/lib/utils/media';

const MAX_THUMBNAILS = 4;

function OrderItemThumbnail({ item }: { item: OrderItemView }) {
  const src = mediaUrl(item.imageUrl);
  return (
    <Link
      href={`/products/${item.productId}`}
      title={item.productName}
      className="relative block size-14 shrink-0 overflow-hidden rounded-control border border-border bg-surface-muted"
    >
      {src ? (
        <Image
          src={src}
          alt={item.productName}
          fill
          unoptimized
          sizes="56px"
          className="object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-muted">
          <ImageOff className="size-4" aria-hidden />
        </span>
      )}
      {item.quantity > 1 ? (
        <span className="absolute right-0.5 bottom-0.5 rounded-full bg-surface/90 px-1.5 text-[11px] font-medium tabular-nums">
          ×{item.quantity}
        </span>
      ) : null}
    </Link>
  );
}

export function OrderItemsPreview({ items }: { items: OrderItemView[] }) {
  const visible = items.slice(0, MAX_THUMBNAILS);
  const hiddenCount = items.length - visible.length;
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <ul className="flex shrink-0 gap-2" aria-label="Товари в замовленні">
        {visible.map((item) => (
          <li key={item.productId}>
            <OrderItemThumbnail item={item} />
          </li>
        ))}
        {hiddenCount > 0 ? (
          <li
            className="flex size-14 items-center justify-center rounded-control border border-dashed border-border text-sm text-muted tabular-nums"
            aria-label={`Ще ${hiddenCount}`}
          >
            +{hiddenCount}
          </li>
        ) : null}
      </ul>
      <p className="line-clamp-2 min-w-0 text-sm text-muted">
        {items.map((item) => item.productName).join(', ')}
      </p>
    </div>
  );
}
