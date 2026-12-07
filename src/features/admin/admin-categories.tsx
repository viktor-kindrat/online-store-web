'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { Category } from '@/lib/api/types';

export function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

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
      });
    return () => {
      active = false;
    };
  }, [toast]);

  async function create(): Promise<void> {
    await toast.run(
      async () => {
        await api.post<Category>('/admin/categories', { name, slug });
        setName('');
        setSlug('');
        await reload();
      },
      { success: 'Категорію створено', error: 'Не вдалося створити категорію' },
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex max-w-md flex-wrap items-end gap-3">
        <Input
          placeholder="Назва"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Input
          placeholder="slug (латиницею)"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
        />
        <Button onClick={() => void create()}>Додати</Button>
      </div>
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
    </section>
  );
}
