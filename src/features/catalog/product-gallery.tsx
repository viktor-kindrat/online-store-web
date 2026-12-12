'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';

const MAIN_IMAGE_SIZES = '(min-width: 1024px) 560px, 100vw';
const THUMBNAIL_SIZE = '64px';

interface ProductGalleryProps {
  name: string;
  imageUrls: readonly string[];
}

export function ProductGallery({ name, imageUrls }: ProductGalleryProps): ReactNode {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const mainImage = imageUrls[selectedIndex] ?? imageUrls[0] ?? null;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-border bg-surface-muted">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={name}
            fill
            unoptimized
            preload
            sizes={MAIN_IMAGE_SIZES}
            className="object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-muted">
            Немає зображення
          </div>
        )}
      </div>
      {imageUrls.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {imageUrls.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`Фото ${index + 1}`}
              aria-pressed={index === selectedIndex}
              className={`relative h-16 w-16 overflow-hidden rounded-control border transition-colors ${
                index === selectedIndex
                  ? 'border-foreground'
                  : 'border-border hover:border-border-strong'
              }`}
            >
              <Image
                src={url}
                alt=""
                fill
                unoptimized
                sizes={THUMBNAIL_SIZE}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
