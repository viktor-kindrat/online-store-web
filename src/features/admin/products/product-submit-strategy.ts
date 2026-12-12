import { catalogApi, type ProductAttributeInput } from './products-api';
import type { ProductFormValues } from './product-form';

export interface ProductSubmitStrategy {
  readonly mode: 'create' | 'edit';
  readonly submitLabel: string;
  readonly submittingLabel: string;
  readonly imageRequired: boolean;
  submit(values: ProductFormValues, imageFile: File | null): Promise<void>;
}

function cleanAttributes(values: ProductFormValues): ProductAttributeInput[] {
  return values.attributes
    .map((row) => ({ name: row.name.trim(), value: row.value.trim() }))
    .filter((row) => row.name.length > 0 && row.value.length > 0);
}

export function createProductStrategy(): ProductSubmitStrategy {
  return {
    mode: 'create',
    submitLabel: 'Створити',
    submittingLabel: 'Створення…',
    imageRequired: true,
    async submit(values, imageFile) {
      if (!imageFile) {
        throw new Error("Зображення товару обов'язкове.");
      }
      const attributes = cleanAttributes(values);
      const product = await catalogApi.createProduct({
        categoryId: values.categoryId,
        name: values.name,
        description: values.description,
        priceMinor: values.priceMinor,
        maxPerOrder: values.maxPerOrder,
        ...(attributes.length > 0 ? { attributes } : {}),
      });
      await catalogApi.uploadProductImage(product.id, imageFile);
    },
  };
}

export function editProductStrategy(productId: string): ProductSubmitStrategy {
  return {
    mode: 'edit',
    submitLabel: 'Зберегти',
    submittingLabel: 'Збереження…',
    imageRequired: false,
    async submit(values, imageFile) {
      await catalogApi.updateProduct(productId, {
        categoryId: values.categoryId,
        name: values.name,
        description: values.description,
        priceMinor: values.priceMinor,
        maxPerOrder: values.maxPerOrder,
        status: values.status,
        attributes: cleanAttributes(values),
      });
      if (imageFile) {
        await catalogApi.uploadProductImage(productId, imageFile);
      }
    },
  };
}
