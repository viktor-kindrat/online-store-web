import { z } from 'zod';
import type { ProductStatus } from '@/lib/api/types';
import { optionalText, REQUIRED_MESSAGE, requiredText, wholeNumber } from '@/lib/validation/fields';

export const PRODUCT_LIMITS = {
  name: 200,
  description: 20_000,
  maxPriceMinor: 500_000_000,
  maxPerOrder: 100,
  attributes: 50,
  attributeName: 100,
  attributeValue: 500,
  imageBytes: 5 * 1024 * 1024,
} as const;

export const DEFAULT_MAX_PER_ORDER = 10;
export const PRODUCT_STATUSES = ['DRAFT', 'ACTIVE', 'ARCHIVED'] as const satisfies
  readonly ProductStatus[];
export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

const isFile = (value: unknown): value is File =>
  typeof File !== 'undefined' && value instanceof File;

const imageSchema = z
  .custom<File>(isFile, { error: 'Оберіть файл зображення' })
  .refine((file) => ACCEPTED_IMAGE_TYPES.includes(file.type), 'Підтримуються PNG, JPEG, WebP або GIF')
  .refine((file) => file.size <= PRODUCT_LIMITS.imageBytes, 'Файл має бути не більшим за 5 МБ')
  .nullable();

const attributeSchema = z
  .object({
    name: optionalText(PRODUCT_LIMITS.attributeName),
    value: optionalText(PRODUCT_LIMITS.attributeValue),
  })
  .superRefine((row, context) => {
    if (row.name && !row.value) {
      context.addIssue({ code: 'custom', path: ['value'], message: 'Вкажіть значення' });
    }
    if (!row.name && row.value) {
      context.addIssue({ code: 'custom', path: ['name'], message: 'Вкажіть назву' });
    }
  });

export function productFormSchema(imageRequired: boolean) {
  return z
    .object({
      categoryId: z.string().min(1, 'Оберіть категорію'),
      name: requiredText(PRODUCT_LIMITS.name),
      description: z
        .string()
        .max(PRODUCT_LIMITS.description, 'Опис задовгий'),
      priceMinor: wholeNumber(0, PRODUCT_LIMITS.maxPriceMinor),
      maxPerOrder: wholeNumber(1, PRODUCT_LIMITS.maxPerOrder),
      status: z.enum(PRODUCT_STATUSES),
      attributes: z
        .array(attributeSchema)
        .max(PRODUCT_LIMITS.attributes, `Не більше ${PRODUCT_LIMITS.attributes} характеристик`)
        .transform((rows) => rows.filter((row) => row.name && row.value)),
      image: imageSchema,
    })
    .refine((product) => !imageRequired || product.image !== null, {
      path: ['image'],
      message: REQUIRED_MESSAGE,
    });
}

type ProductFormSchema = ReturnType<typeof productFormSchema>;
export type ProductFormInput = z.input<ProductFormSchema>;
export type ProductFormOutput = z.output<ProductFormSchema>;
export type ProductFormValues = Omit<ProductFormOutput, 'image'>;
