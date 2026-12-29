'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Plus, Save, Trash2, X } from 'lucide-react';
import Image from 'next/image';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { RichTextEditor } from '@/features/admin/rich-text-editor';
import type { Category } from '@/lib/api/types';
import { productStatusLabel } from '@/lib/utils/labels';
import { minorToHryvnia } from '@/lib/validation/fields';
import { ACCEPTED_IMAGE_HINT, ACCEPTED_IMAGE_TYPES } from '@/lib/validation/images';
import {
  PRODUCT_LIMITS,
  PRODUCT_STATUSES,
  productFormSchema,
  type ProductFormInput,
  type ProductFormOutput,
  type ProductFormValues,
} from './product-schema';

const PREVIEW_SIZE = '80px';

interface ProductFormProps {
  mode: 'create' | 'edit';
  categories: Category[];
  initialValues: ProductFormInput;
  initialImageUrl?: string | null;
  imageRequired: boolean;
  submitLabel: string;
  submittingLabel: string;
  submitting: boolean;
  onSubmit: (values: ProductFormValues, imageFile: File | null) => void;
  onCancel: () => void;
}

export function ProductForm({
  mode,
  categories,
  initialValues,
  initialImageUrl = null,
  imageRequired,
  submitLabel,
  submittingLabel,
  submitting,
  onSubmit,
  onCancel,
}: ProductFormProps): ReactNode {
  const schema = useMemo(() => productFormSchema(imageRequired), [imageRequired]);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });
  const attributes = useFieldArray({ control, name: 'attributes' });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditing = mode === 'edit';
  const preview = imagePreview ?? initialImageUrl;
  const attributesFull = attributes.fields.length >= PRODUCT_LIMITS.attributes;

  function showPreview(file: File | null): void {
    setImagePreview((previous) => {
      if (previous) {
        URL.revokeObjectURL(previous);
      }
      return file ? URL.createObjectURL(file) : null;
    });
  }

  function submit({ image, ...values }: ProductFormOutput): void {
    onSubmit(values, image);
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(submit)(event)}
      className="flex max-w-3xl flex-col gap-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Назва" error={errors.name?.message} required className="sm:col-span-2">
          <Input
            maxLength={PRODUCT_LIMITS.name}
            aria-invalid={errors.name ? true : undefined}
            {...register('name')}
          />
        </FormField>
        <FormField label="Категорія" error={errors.categoryId?.message} required>
          <Select fullWidth {...register('categoryId')}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </FormField>
        {isEditing ? (
          <FormField label="Статус" error={errors.status?.message}>
            <Select fullWidth {...register('status')}>
              {PRODUCT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {productStatusLabel(status)}
                </option>
              ))}
            </Select>
          </FormField>
        ) : null}
        <FormField label="Ціна, ₴" error={errors.price?.message} required>
          <Input
            type="number"
            inputMode="decimal"
            step={0.01}
            min={0}
            max={minorToHryvnia(PRODUCT_LIMITS.maxPriceMinor)}
            aria-invalid={errors.price ? true : undefined}
            {...register('price', { valueAsNumber: true })}
          />
        </FormField>
        <FormField label="Макс. в замовленні, шт." error={errors.maxPerOrder?.message} required>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            max={PRODUCT_LIMITS.maxPerOrder}
            aria-invalid={errors.maxPerOrder ? true : undefined}
            {...register('maxPerOrder', { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-1 text-sm">
        <span>Опис</span>
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <RichTextEditor value={field.value} onChange={field.onChange} />
          )}
        />
        {errors.description ? (
          <span role="alert" className="text-danger-text">
            {errors.description.message}
          </span>
        ) : null}
      </div>

      <div role="group" aria-label="Характеристики" className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-sm">Характеристики</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => attributes.append({ name: '', value: '' })}
            disabled={attributesFull}
          >
            <Plus className="size-4" aria-hidden />
            Додати характеристику
          </Button>
        </div>
        {errors.attributes?.message ? (
          <p role="alert" className="text-sm text-danger-text">
            {errors.attributes.message}
          </p>
        ) : null}
        {attributes.fields.map((row, index) => {
          const rowErrors = errors.attributes?.[index];
          return (
            <div key={row.id} className="flex items-start gap-2">
              <FormField label="Назва" error={rowErrors?.name?.message} className="w-48">
                <Input
                  maxLength={PRODUCT_LIMITS.attributeName}
                  aria-invalid={rowErrors?.name ? true : undefined}
                  {...register(`attributes.${index}.name`)}
                />
              </FormField>
              <FormField label="Значення" error={rowErrors?.value?.message} className="flex-1">
                <Input
                  maxLength={PRODUCT_LIMITS.attributeValue}
                  aria-invalid={rowErrors?.value ? true : undefined}
                  {...register(`attributes.${index}.value`)}
                />
              </FormField>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => attributes.remove(index)}
                aria-label="Видалити характеристику"
                title="Видалити характеристику"
                className="mt-6 text-danger hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 className="size-4" aria-hidden />
                Видалити
              </Button>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 text-sm">
        <span>
          Зображення товару {imageRequired ? <span className="text-danger">*</span> : null}
        </span>
        <div className="flex items-center gap-4">
          <div className="relative flex size-20 items-center justify-center overflow-hidden rounded-control border border-dashed border-border-strong text-muted">
            {preview ? (
              <Image
                src={preview}
                alt="Перегляд"
                fill
                unoptimized
                sizes={PREVIEW_SIZE}
                className="object-cover"
              />
            ) : (
              <ImagePlus className="size-6" aria-hidden />
            )}
          </div>
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <ImagePlus className="size-4" aria-hidden />
            {preview ? 'Змінити зображення' : 'Вибрати зображення'}
          </Button>
          <Controller
            control={control}
            name="image"
            render={({ field }) => (
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(',')}
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null;
                  showPreview(file);
                  field.onChange(file);
                }}
              />
            )}
          />
        </div>
        <span className="text-muted">{ACCEPTED_IMAGE_HINT}</span>
        {errors.image ? (
          <span role="alert" className="text-danger-text">
            {errors.image.message}
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={submitting} className="w-fit">
          {isEditing ? <Save className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
          {submitting ? submittingLabel : submitLabel}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={submitting} className="w-fit">
          <X className="size-4" aria-hidden />
          Скасувати
        </Button>
      </div>
    </form>
  );
}
