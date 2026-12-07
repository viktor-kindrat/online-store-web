'use client';

import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { TableRowsSkeleton } from '@/components/ui/skeleton';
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
        <TableRowsSkeleton rows={4} cols={2} />
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-2">Назва</th>
              <th>Slug</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {categories.map((category) => (
              <tr key={category.id}>
                <td className="py-2">{category.name}</td>
                <td className="font-mono text-muted">{category.slug}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
