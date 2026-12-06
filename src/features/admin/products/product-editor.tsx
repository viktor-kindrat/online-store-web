'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { Category } from '@/lib/api/types';
import { mediaUrl } from '@/lib/utils/media';
import { messageOf } from '../use-async-message';
import { ProductForm, type ProductFormValues } from './product-form';
import { catalogApi } from './products-api';
import {
  createProductStrategy,
  editProductStrategy,
  type ProductSubmitStrategy,
} from './product-submit-strategy';

const EMPTY_VALUES: ProductFormValues = {
  categoryId: '',
  name: '',
  description: '',
  priceMinor: 0,
  status: 'ACTIVE',
  attributes: [],
};

function FormSkeleton(): ReactNode {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-10 w-48" />
    </div>
  );
}

export function ProductEditor({ productId }: { productId?: string }): ReactNode {
  const router = useRouter();
  const strategy: ProductSubmitStrategy = useMemo(
    () => (productId ? editProductStrategy(productId) : createProductStrategy()),
    [productId],
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [initialValues, setInitialValues] = useState<ProductFormValues | null>(
    null,
  );
  const [initialImageUrl, setInitialImageUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load(): Promise<void> {
      try {
        const loadedCategories = await catalogApi.listCategories();
        if (!active) {
          return;
        }
        setCategories(loadedCategories);
        if (productId) {
          const detail = await catalogApi.getProduct(productId);
          if (!active) {
            return;
          }
          setInitialValues({
            categoryId: detail.categoryId,
            name: detail.name,
            description: detail.description,
            priceMinor: detail.priceMinor,
            status: detail.status,
            attributes: detail.attributes.map((row) => ({
              name: row.name,
              value: row.value,
            })),
          });
          setInitialImageUrl(mediaUrl(detail.primaryImageUrl));
        } else {
          setInitialValues({
            ...EMPTY_VALUES,
            categoryId: loadedCategories[0]?.id ?? '',
          });
        }
      } catch (cause) {
        if (active) {
          setLoadError(messageOf(cause, 'Не вдалося завантажити товар'));
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [productId]);

  async function handleSubmit(
    values: ProductFormValues,
    imageFile: File | null,
  ): Promise<void> {
    setSubmitError(null);
    setSubmitting(true);
    try {
      await strategy.submit(values, imageFile);
      router.push('/admin/products');
      router.refresh();
    } catch (cause) {
      setSubmitError(messageOf(cause, 'Не вдалося зберегти товар'));
      setSubmitting(false);
    }
  }

  if (loadError) {
    return <p className="text-red-600">{loadError}</p>;
  }
  if (!initialValues) {
    return <FormSkeleton />;
  }

  return (
    <ProductForm
      mode={strategy.mode}
      categories={categories}
      initialValues={initialValues}
      initialImageUrl={initialImageUrl}
      imageRequired={strategy.imageRequired}
      submitLabel={strategy.submitLabel}
      submittingLabel={strategy.submittingLabel}
      submitting={submitting}
      error={submitError}
      onSubmit={(values, imageFile) => void handleSubmit(values, imageFile)}
      onCancel={() => router.push('/admin/products')}
    />
  );
}
