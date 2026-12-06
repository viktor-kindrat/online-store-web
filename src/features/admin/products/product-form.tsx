'use client';

import { ImagePlus, Plus, Save, Trash2, X } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { RichTextEditor } from '@/features/admin/rich-text-editor';
import type { Category, ProductStatus } from '@/lib/api/types';
import { productStatusLabel } from '@/lib/utils/labels';
import type { ProductAttributeInput } from './products-api';

export interface ProductFormValues {
  categoryId: string;
  name: string;
  description: string;
  priceMinor: number;
  status: ProductStatus;
  attributes: ProductAttributeInput[];
}

const MAX_ATTRIBUTES = 50;
const PRODUCT_STATUSES: readonly ProductStatus[] = ['DRAFT', 'ACTIVE', 'ARCHIVED'];

interface ProductFormProps {
  mode: 'create' | 'edit';
  categories: Category[];
  initialValues: ProductFormValues;
  initialImageUrl?: string | null;
  imageRequired: boolean;
  submitLabel: string;
  submittingLabel: string;
  submitting: boolean;
  error: string | null;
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
  error,
  onSubmit,
  onCancel,
}: ProductFormProps): ReactNode {
  const [categoryId, setCategoryId] = useState(initialValues.categoryId);
  const [name, setName] = useState(initialValues.name);
  const [description, setDescription] = useState(initialValues.description);
  const [priceMinor, setPriceMinor] = useState(String(initialValues.priceMinor));
  const [status, setStatus] = useState<ProductStatus>(initialValues.status);
  const [attributes, setAttributes] = useState<ProductAttributeInput[]>(
    initialValues.attributes,
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditing = mode === 'edit';
  const preview = imagePreview ?? initialImageUrl;

  function selectImage(file: File | null): void {
    setImagePreview((previous) => {
      if (previous) {
        URL.revokeObjectURL(previous);
      }
      return file ? URL.createObjectURL(file) : null;
    });
    setImageFile(file);
  }

  function updateAttribute(
    index: number,
    field: keyof ProductAttributeInput,
    next: string,
  ): void {
    setAttributes((current) =>
      current.map((row, i) => (i === index ? { ...row, [field]: next } : row)),
    );
  }

  function addAttribute(): void {
    setAttributes((current) =>
      current.length >= MAX_ATTRIBUTES
        ? current
        : [...current, { name: '', value: '' }],
    );
  }

  function removeAttribute(index: number): void {
    setAttributes((current) => current.filter((_, i) => i !== index));
  }

  function handleSubmit(): void {
    if (imageRequired && !imageFile) {
      setLocalError("Зображення товару обов'язкове.");
      return;
    }
    setLocalError(null);
    onSubmit(
      {
        categoryId,
        name,
        description,
        priceMinor: Number(priceMinor),
        status,
        attributes,
      },
      imageFile,
    );
  }

  const shownError = localError ?? error;

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          aria-label="Категорія"
          className="rounded-md border border-black/15 px-3 py-2 dark:border-white/20"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Назва"
          value={name}
          maxLength={200}
          onChange={(event) => setName(event.target.value)}
          className="rounded-md border border-black/15 px-3 py-2 dark:border-white/20"
        />
        <input
          type="number"
          min={0}
          placeholder="Ціна (в копійках)"
          value={priceMinor}
          onChange={(event) => setPriceMinor(event.target.value)}
          className="w-36 rounded-md border border-black/15 px-3 py-2 dark:border-white/20"
        />
        {isEditing ? (
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as ProductStatus)}
            aria-label="Статус"
            className="rounded-md border border-black/15 px-3 py-2 dark:border-white/20"
          >
            {PRODUCT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {productStatusLabel(value)}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-sm text-black/60 dark:text-white/60">
          Опис
        </span>
        <RichTextEditor value={description} onChange={setDescription} />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-black/60 dark:text-white/60">
            Характеристики
          </span>
          <button
            type="button"
            onClick={addAttribute}
            disabled={attributes.length >= MAX_ATTRIBUTES}
            className="inline-flex items-center gap-1.5 rounded-md border border-black/15 px-3 py-1 text-sm hover:bg-black/5 disabled:opacity-50 dark:border-white/20 dark:hover:bg-white/10"
          >
            <Plus className="size-4" aria-hidden />
            Додати характеристику
          </button>
        </div>
        {attributes.map((row, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              placeholder="Назва"
              value={row.name}
              maxLength={100}
              onChange={(event) =>
                updateAttribute(index, 'name', event.target.value)
              }
              className="w-48 rounded-md border border-black/15 px-3 py-2 dark:border-white/20"
            />
            <input
              placeholder="Значення"
              value={row.value}
              maxLength={500}
              onChange={(event) =>
                updateAttribute(index, 'value', event.target.value)
              }
              className="flex-1 rounded-md border border-black/15 px-3 py-2 dark:border-white/20"
            />
            <button
              type="button"
              onClick={() => removeAttribute(index)}
              aria-label="Видалити характеристику"
              title="Видалити характеристику"
              className="inline-flex items-center gap-1 text-sm text-red-600 hover:underline"
            >
              <Trash2 className="size-4" aria-hidden />
              Видалити
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm text-black/60 dark:text-white/60">
          Зображення товару{' '}
          {imageRequired ? <span className="text-red-600">*</span> : null}
        </span>
        <div className="flex items-center gap-4">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Перегляд"
              className="h-20 w-20 rounded-md border border-black/10 object-cover dark:border-white/15"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-md border border-dashed border-black/20 text-black/30 dark:border-white/25 dark:text-white/30">
              <ImagePlus className="size-6" aria-hidden />
            </div>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-black/15 px-3 py-2 text-sm hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
          >
            <ImagePlus className="size-4" aria-hidden />
            {imageFile || isEditing ? 'Змінити зображення' : 'Вибрати зображення'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => selectImage(event.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      {shownError ? <p className="text-red-600">{shownError}</p> : null}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="inline-flex w-fit items-center gap-2 rounded-md bg-foreground px-4 py-2 text-background disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isEditing ? (
            <Save className="size-4" aria-hidden />
          ) : (
            <Plus className="size-4" aria-hidden />
          )}
          {submitting ? submittingLabel : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="inline-flex w-fit items-center gap-1.5 rounded-md border border-black/15 px-4 py-2 text-sm hover:bg-black/5 disabled:opacity-50 dark:border-white/20 dark:hover:bg-white/10"
        >
          <X className="size-4" aria-hidden />
          Скасувати
        </button>
      </div>
    </div>
  );
}
