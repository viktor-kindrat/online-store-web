export const CATALOG_PAGE_SIZE = 12;
export const DEFAULT_SORT = 'name-asc';

export type SortField = 'name' | 'price';
export type SortOrder = 'asc' | 'desc';

export const SORT_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'name-asc', label: 'Назва: А–Я' },
  { value: 'name-desc', label: 'Назва: Я–А' },
  { value: 'price-asc', label: 'Ціна: від дешевих' },
  { value: 'price-desc', label: 'Ціна: від дорогих' },
];

export interface CatalogQuery {
  categoryId: string | null;
  search: string;
  sort: string;
}

function parseSort(sort: string): [SortField, SortOrder] {
  const [field, order] = sort.split('-');
  const sortBy: SortField = field === 'price' ? 'price' : 'name';
  const sortOrder: SortOrder = order === 'desc' ? 'desc' : 'asc';
  return [sortBy, sortOrder];
}

export function defaultCatalogQuery(categoryId: string | null): CatalogQuery {
  return { categoryId, search: '', sort: DEFAULT_SORT };
}

export function catalogQueryKey(query: CatalogQuery): string {
  return JSON.stringify([query.categoryId, query.search, query.sort]);
}

export function productsPath(query: CatalogQuery, page: number): string {
  const [sortBy, sortOrder] = parseSort(query.sort);
  const params = new URLSearchParams({
    page: String(page),
    limit: String(CATALOG_PAGE_SIZE),
    sortBy,
    sortOrder,
  });
  if (query.categoryId) {
    params.set('categoryId', query.categoryId);
  }
  if (query.search) {
    params.set('search', query.search);
  }
  return `/products?${params.toString()}`;
}
