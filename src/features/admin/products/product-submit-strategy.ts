import { catalogApi } from './products-api';
import type { ProductFormValues } from './product-schema';

export interface ProductSubmitStrategy {
  readonly mode: 'create' | 'edit';
  readonly submitLabel: string;
  readonly submittingLabel: string;
  readonly imageRequired: boolean;
  submit(values: ProductFormValues, imageFile: File | null): Promise<void>;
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
      const { attributes } = values;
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
        attributes: values.attributes,
      });
      if (imageFile) {
        await catalogApi.uploadProductImage(productId, imageFile);
      }
    },
  };
}
