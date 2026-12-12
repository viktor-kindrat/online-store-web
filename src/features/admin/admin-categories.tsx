'use client';

import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableSkeleton, Tbody, Td, Th, Thead, Tr } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { Category } from '@/lib/api/types';
import {
  CategoryCreateDialog,
  type CategoryDraft,
} from './category-create-dialog';

export function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function reload(): Promise<void> {
    const data = await api.get<Category[]>('/categories').catch(() => null);
    if (data) {
      setCategories(data);
    }
  }

  useEffect(() => {
    let active = true;
    api
      .get<Category[]>('/categories')
      .then((loaded) => {
        if (active) {
          setCategories(loaded);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          toast.reportError(cause, 'Не вдалося завантажити категорії');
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

  async function create(draft: CategoryDraft): Promise<void> {
    setSubmitting(true);
    const ok = await toast.run(
      async () => {
        await api.post<Category>('/admin/categories', draft);
        await reload();
      },
      { success: 'Категорію створено', error: 'Не вдалося створити категорію' },
    );
    if (ok) {
      setDialogOpen(false);
    }
    setSubmitting(false);
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <Button
          variant="secondary"
          className="w-fit"
          onClick={() => setDialogOpen(true)}
        >
          <Plus className="size-4" aria-hidden />
          Нова категорія
        </Button>
      </div>

      {loading ? (
        <TableSkeleton
          rows={4}
          columns={[
            { header: 'Назва', cell: 'h-4 w-40' },
            { header: 'Slug', cell: 'h-4 w-28' },
          ]}
        />
      ) : (
        <Table>
          <Thead>
            <Tr>
              <Th>Назва</Th>
              <Th>Slug</Th>
            </Tr>
          </Thead>
          <Tbody>
            {categories.map((category) => (
              <Tr key={category.id}>
                <Td>{category.name}</Td>
                <Td className="font-mono text-muted">{category.slug}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}

      <CategoryCreateDialog
        key={dialogOpen ? 'open' : 'closed'}
        open={dialogOpen}
        submitting={submitting}
        onSubmit={(draft) => void create(draft)}
        onClose={() => {
          if (!submitting) {
            setDialogOpen(false);
          }
        }}
      />
    </section>
  );
}
