'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';

export interface CategoryDraft {
  name: string;
  slug: string;
}

interface CategoryCreateDialogProps {
  open: boolean;
  submitting: boolean;
  onSubmit: (draft: CategoryDraft) => void;
  onClose: () => void;
}

export function CategoryCreateDialog({
  open,
  submitting,
  onSubmit,
  onClose,
}: CategoryCreateDialogProps): ReactNode {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  const canSubmit = name.trim().length > 0 && slug.trim().length > 0 && !submitting;

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }
    onSubmit({ name: name.trim(), slug: slug.trim() });
  }

  return (
    <Modal
      open={open}
      title="Нова категорія"
      description="Назва відображається покупцям, slug формує адресу розділу."
      dismissible={!submitting}
      onClose={onClose}
    >
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Назва</span>
          <Input
            autoFocus
            placeholder="Напр. Чоловіче взуття"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Slug</span>
          <Input
            placeholder="latynytseyu"
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
          />
        </label>
        <div className="mt-1 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={submitting}
          >
            Скасувати
          </Button>
          <Button type="submit" disabled={!canSubmit}>
            {submitting ? 'Зачекайте…' : 'Створити'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
