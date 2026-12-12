import { api } from '@/lib/api/client';
import type {
  Category,
  Paginated,
  Product,
  ProductDetail,
  ProductStatus,
} from '@/lib/api/types';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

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

function readCsrfCookie(): string | undefined {
  if (typeof document === 'undefined') {
    return undefined;
  }
  const entry = document.cookie
    .split('; ')
    .find((row) => row.startsWith('csrf_token='));
  return entry?.slice('csrf_token='.length);
}

async function ensureCsrf(): Promise<string | undefined> {
  const existing = readCsrfCookie();
  if (existing) {
    return existing;
  }
  try {
    const response = await fetch(`${API_BASE}/auth/csrf`, {
      credentials: 'include',
    });
    const data = (await response.json()) as { csrfToken?: string };
    return data.csrfToken;
  } catch {
    return undefined;
  }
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

  async uploadProductImage(id: string, file: File): Promise<void> {
    const csrf = await ensureCsrf();
    const form = new FormData();
    form.append('file', file);
    const headers: Record<string, string> = {};
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
    const response = await fetch(`${API_BASE}/admin/products/${id}/images`, {
      method: 'POST',
      credentials: 'include',
      headers,
      body: form,
    });
    if (!response.ok) {
      throw new Error('Не вдалося завантажити зображення');
    }
  },
};
