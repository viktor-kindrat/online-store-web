'use client';

import { Archive, Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { TableRowsSkeleton } from '@/components/ui/skeleton';
import type { Product } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { productStatusLabel } from '@/lib/utils/labels';
import { messageOf } from './use-async-message';
import { catalogApi } from './products/products-api';

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function reload(): Promise<void> {
    try {
      const page = await catalogApi.listProducts(100);
      setProducts(page.items);
    } catch (cause) {
      setError(messageOf(cause, 'Не вдалося завантажити товари'));
    }
  }

  useEffect(() => {
    let active = true;
    catalogApi
      .listProducts(100)
      .then((page) => {
        if (active) {
          setProducts(page.items);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(messageOf(cause, 'Не вдалося завантажити товари'));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function confirmDelete(): Promise<void> {
    if (!pendingDelete) {
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      await catalogApi.archiveProduct(pendingDelete.id);
      setPendingDelete(null);
      await reload();
    } catch (cause) {
      setError(messageOf(cause, 'Не вдалося архівувати товар'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/products/new"
          className="inline-flex w-fit items-center gap-2 rounded-md bg-foreground px-4 py-2 text-background"
        >
          <Plus className="size-4" aria-hidden />
          Новий товар
        </Link>
      </div>

      {error ? <p className="text-red-600">{error}</p> : null}

      {loading ? (
        <TableRowsSkeleton rows={5} cols={4} />
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="text-black/60 dark:text-white/60">
            <tr>
              <th className="py-2">Назва</th>
              <th>Ціна</th>
              <th>Статус</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10 dark:divide-white/15">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="py-2">{product.name}</td>
                <td>{formatMinor(product.priceMinor)}</td>
                <td>{productStatusLabel(product.status)}</td>
                <td className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-black/15 px-3 py-1 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
                    >
                      <Pencil className="size-4" aria-hidden />
                      Редагувати
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(product)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-black/15 px-3 py-1 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
                    >
                      <Archive className="size-4" aria-hidden />
                      Архівувати
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Архівувати товар?"
        description={
          pendingDelete ? (
            <>
              «{pendingDelete.name}» буде прибрано з вітрини та цього списку.
              Адміністратор може це скасувати.
            </>
          ) : null
        }
        confirmLabel="Архівувати"
        destructive
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deleting) {
            setPendingDelete(null);
          }
        }}
      />
    </section>
  );
}
