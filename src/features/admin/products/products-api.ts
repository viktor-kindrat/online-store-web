import { api } from '@/lib/api/client';
import type {
  Category,
  Paginated,
  Product,
  ProductDetail,
  ProductImageView,
  ProductStatus,
} from '@/lib/api/types';

export interface ProductAttributeInput {
  name: string;
  value: string;
}

export interface ProductInput {
  categoryId: string;
  name: string;
  description: string;
  priceMinor: number;
  maxPerOrder: number;
  status?: ProductStatus;
  attributes?: ProductAttributeInput[];
}

export const catalogApi = {
  listProducts: (limit = 100): Promise<Paginated<Product>> =>
    api.get<Paginated<Product>>(`/admin/products?page=1&limit=${limit}`),

  getProduct: (id: string): Promise<ProductDetail> =>
    api.get<ProductDetail>(`/admin/products/${id}`),

  listCategories: (): Promise<Category[]> => api.get<Category[]>('/categories'),

  createProduct: (input: ProductInput): Promise<Product> =>
    api.post<Product>('/admin/products', input),

  updateProduct: (id: string, input: Partial<ProductInput>): Promise<Product> =>
    api.patch<Product>(`/admin/products/${id}`, input),

  archiveProduct: (id: string): Promise<void> =>
    api.del<void>(`/admin/products/${id}`),

  uploadProductImage: (id: string, file: File): Promise<ProductImageView> =>
    api.upload<ProductImageView>(`/admin/products/${encodeURIComponent(id)}/images`, file),
};
