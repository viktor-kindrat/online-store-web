'use client';

import { Archive, Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge, productStatusTone } from '@/components/ui/badge';
import { Button, buttonClasses } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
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
        <TableSkeleton
          rows={5}
          columns={[
            { header: 'Назва', cell: 'h-4 w-44' },
            { header: 'Ціна', align: 'right', cell: 'h-4 w-20' },
            { header: 'Статус', cell: 'h-5 w-20 rounded-full' },
            { header: 'Дії', align: 'right', cell: 'h-8 w-52 rounded-control' },
          ]}
        />
      ) : (
        <Table>
          <Thead>
            <Tr>
              <Th>Назва</Th>
              <Th align="right">Ціна</Th>
              <Th>Статус</Th>
              <Th align="right">Дії</Th>
            </Tr>
          </Thead>
          <Tbody>
            {products.map((product) => (
              <Tr key={product.id}>
                <Td>{product.name}</Td>
                <Td numeric className="font-semibold">
                  {formatMinor(product.priceMinor)}
                </Td>
                <Td>
                  <Badge tone={productStatusTone(product.status)}>
                    {productStatusLabel(product.status)}
                  </Badge>
                </Td>
                <Td align="right">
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
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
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
