'use client';

import { ImagePlus, Plus, Save, Trash2, X } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { RichTextEditor } from '@/features/admin/rich-text-editor';
import type { Category, ProductStatus } from '@/lib/api/types';
import { productStatusLabel } from '@/lib/utils/labels';
import type { ProductAttributeInput } from './products-api';

export interface ProductFormValues {
  categoryId: string;
  name: string;
  description: string;
  priceMinor: number;
  maxPerOrder: number;
  status: ProductStatus;
  attributes: ProductAttributeInput[];
}

export const DEFAULT_MAX_PER_ORDER = 10;
const MAX_PER_ORDER = 100;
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
  const [categoryId, setCategoryId] = useState(initialValues.categoryId);
  const [name, setName] = useState(initialValues.name);
  const [description, setDescription] = useState(initialValues.description);
  const [priceMinor, setPriceMinor] = useState(String(initialValues.priceMinor));
  const [maxPerOrder, setMaxPerOrder] = useState(
    String(initialValues.maxPerOrder),
  );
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
    const parsedMaxPerOrder = Number(maxPerOrder);
    if (
      !Number.isInteger(parsedMaxPerOrder) ||
      parsedMaxPerOrder < 1 ||
      parsedMaxPerOrder > MAX_PER_ORDER
    ) {
      setLocalError(
        `Ліміт в одному замовленні — ціле число від 1 до ${MAX_PER_ORDER}.`,
      );
      return;
    }
    setLocalError(null);
    onSubmit(
      {
        categoryId,
        name,
        description,
        priceMinor: Number(priceMinor),
        maxPerOrder: parsedMaxPerOrder,
        status,
        attributes,
      },
      imageFile,
    );
  }

  const shownError = localError;

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          aria-label="Категорія"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        <Input
          placeholder="Назва"
          value={name}
          maxLength={200}
          onChange={(event) => setName(event.target.value)}
        />
        <Input
          type="number"
          min={0}
          placeholder="Ціна (в копійках)"
          value={priceMinor}
          onChange={(event) => setPriceMinor(event.target.value)}
          className="w-36"
        />
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Макс. в замовленні, шт.</span>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_PER_ORDER}
            value={maxPerOrder}
            onChange={(event) => setMaxPerOrder(event.target.value)}
            className="w-36"
          />
        </label>
        {isEditing ? (
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value as ProductStatus)}
            aria-label="Статус"
          >
            {PRODUCT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {productStatusLabel(value)}
              </option>
            ))}
          </Select>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-sm text-muted">Опис</span>
        <RichTextEditor value={description} onChange={setDescription} />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">Характеристики</span>
          <Button
            variant="outline"
            size="sm"
            onClick={addAttribute}
            disabled={attributes.length >= MAX_ATTRIBUTES}
          >
            <Plus className="size-4" aria-hidden />
            Додати характеристику
          </Button>
        </div>
        {attributes.map((row, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              placeholder="Назва"
              value={row.name}
              maxLength={100}
              onChange={(event) =>
                updateAttribute(index, 'name', event.target.value)
              }
              className="w-48"
            />
            <Input
              placeholder="Значення"
              value={row.value}
              maxLength={500}
              onChange={(event) =>
                updateAttribute(index, 'value', event.target.value)
              }
              className="flex-1"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeAttribute(index)}
              aria-label="Видалити характеристику"
              title="Видалити характеристику"
              className="text-danger hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 className="size-4" aria-hidden />
              Видалити
            </Button>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm text-muted">
          Зображення товару{' '}
          {imageRequired ? <span className="text-danger">*</span> : null}
        </span>
        <div className="flex items-center gap-4">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Перегляд"
              className="h-20 w-20 rounded-control border border-border object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-control border border-dashed border-border-strong text-muted">
              <ImagePlus className="size-6" aria-hidden />
            </div>
          )}
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus className="size-4" aria-hidden />
            {imageFile || isEditing ? 'Змінити зображення' : 'Вибрати зображення'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => selectImage(event.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      {shownError ? <p className="text-danger">{shownError}</p> : null}

      <div className="flex items-center gap-2">
        <Button onClick={handleSubmit} disabled={submitting} className="w-fit">
          {isEditing ? (
            <Save className="size-4" aria-hidden />
          ) : (
            <Plus className="size-4" aria-hidden />
          )}
          {submitting ? submittingLabel : submitLabel}
        </Button>
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={submitting}
          className="w-fit"
        >
          <X className="size-4" aria-hidden />
          Скасувати
        </Button>
      </div>
    </div>
  );
}
