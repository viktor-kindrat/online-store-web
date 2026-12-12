import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Product } from '@/lib/api/types';
import { excerpt, toPlainText } from '@/lib/utils/html';
import { mediaUrl } from '@/lib/utils/media';
import { formatMinor } from '@/lib/utils/money';

const CARD_DESCRIPTION_LENGTH = 110;
const CARD_IMAGE_SIZES = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw';

export function ProductCard({ product }: { product: Product }): ReactNode {
  const image = mediaUrl(product.primaryImageUrl);
  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-1)] transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-2)]"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-surface-muted">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            unoptimized
            sizes={CARD_IMAGE_SIZES}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-sm text-muted">
            <ImageOff className="size-6" aria-hidden />
            Немає зображення
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="line-clamp-2 font-medium">{product.name}</h2>
        <p className="line-clamp-2 flex-1 text-sm text-muted">
          {excerpt(toPlainText(product.description), CARD_DESCRIPTION_LENGTH)}
        </p>
        <p className="text-lg font-semibold tabular-nums">
          {formatMinor(product.priceMinor)}
        </p>
      </div>
    </Link>
  );
}
