'use client';

import { Archive, Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge, productStatusTone } from '@/components/ui/badge';
import { Button, buttonClasses } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { TableRowsSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import type { Product } from '@/lib/api/types';
import { formatMinor } from '@/lib/utils/money';
import { productStatusLabel } from '@/lib/utils/labels';
import { catalogApi } from './products/products-api';

export function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function reload(): Promise<void> {
    const page = await catalogApi.listProducts(100).catch(() => null);
    if (page) {
      setProducts(page.items);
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
          toast.reportError(cause, 'Не вдалося завантажити товари');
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
  }, [toast]);

  async function confirmDelete(): Promise<void> {
    if (!pendingDelete) {
      return;
    }
    setDeleting(true);
    const ok = await toast.run(
      async () => {
        await catalogApi.archiveProduct(pendingDelete.id);
        await reload();
      },
      { success: 'Товар архівовано', error: 'Не вдалося архівувати товар' },
    );
    if (ok) {
      setPendingDelete(null);
    }
    setDeleting(false);
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/products/new"
          className={buttonClasses({ variant: 'secondary', className: 'w-fit' })}
        >
          <Plus className="size-4" aria-hidden />
          Новий товар
        </Link>
      </div>

      {loading ? (
        <TableRowsSkeleton rows={5} cols={4} />
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-2">Назва</th>
              <th>Ціна</th>
              <th>Статус</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="py-2">{product.name}</td>
                <td className="tabular-nums font-semibold">
                  {formatMinor(product.priceMinor)}
                </td>
                <td>
                  <Badge tone={productStatusTone(product.status)}>
                    {productStatusLabel(product.status)}
                  </Badge>
                </td>
                <td className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className={buttonClasses({ variant: 'outline', size: 'sm' })}
                    >
                      <Pencil className="size-4" aria-hidden />
                      Редагувати
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPendingDelete(product)}
                    >
                      <Archive className="size-4" aria-hidden />
                      Архівувати
                    </Button>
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
