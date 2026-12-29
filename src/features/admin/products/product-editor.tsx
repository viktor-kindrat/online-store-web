'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import type { Category } from '@/lib/api/types';
import { mediaUrl } from '@/lib/utils/media';
import { minorToHryvnia } from '@/lib/validation/fields';
import { errorMessage } from '@/lib/utils/errors';
import { ProductForm } from './product-form';
import {
  DEFAULT_MAX_PER_ORDER,
  type ProductFormInput,
  type ProductFormValues,
} from './product-schema';
import { catalogApi } from './products-api';
import {
  createProductStrategy,
  editProductStrategy,
  type ProductSubmitStrategy,
} from './product-submit-strategy';

const EMPTY_VALUES: ProductFormInput = {
  categoryId: '',
  name: '',
  description: '',
  price: 0,
  maxPerOrder: DEFAULT_MAX_PER_ORDER,
  status: 'ACTIVE',
  attributes: [],
  image: null,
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
  const toast = useToast();
  const strategy: ProductSubmitStrategy = useMemo(
    () => (productId ? editProductStrategy(productId) : createProductStrategy()),
    [productId],
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [initialValues, setInitialValues] = useState<ProductFormInput | null>(null);
  const [initialImageUrl, setInitialImageUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
            price: minorToHryvnia(detail.priceMinor),
            maxPerOrder: detail.maxPerOrder,
            status: detail.status,
            attributes: detail.attributes.map((row) => ({
              name: row.name,
              value: row.value,
            })),
            image: null,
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
          setLoadError(errorMessage(cause, 'Не вдалося завантажити товар'));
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
    setSubmitting(true);
    const ok = await toast.run(() => strategy.submit(values, imageFile), {
      success: strategy.mode === 'edit' ? 'Товар збережено' : 'Товар створено',
      error: 'Не вдалося зберегти товар',
    });
    if (ok) {
      router.push('/admin/products');
      router.refresh();
    } else {
      setSubmitting(false);
    }
  }

  if (loadError) {
    return <p className="text-danger">{loadError}</p>;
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
      onSubmit={(values, imageFile) => void handleSubmit(values, imageFile)}
      onCancel={() => router.push('/admin/products')}
    />
  );
}
