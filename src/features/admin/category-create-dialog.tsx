'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { requiredText } from '@/lib/validation/fields';

const CATEGORY_NAME_MAX_LENGTH = 150;
const CATEGORY_SLUG_MAX_LENGTH = 160;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const categorySchema = z.object({
  name: requiredText(CATEGORY_NAME_MAX_LENGTH),
  slug: requiredText(CATEGORY_SLUG_MAX_LENGTH).regex(
    SLUG_PATTERN,
    'Лише малі латинські літери, цифри та дефіси між ними',
  ),
});

export type CategoryDraft = z.output<typeof categorySchema>;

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
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', slug: '' },
  });

  return (
    <Modal
      open={open}
      title="Нова категорія"
      description="Назва відображається покупцям, slug формує адресу розділу."
      dismissible={!submitting}
      onClose={onClose}
    >
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      >
        <FormField label="Назва" error={errors.name?.message} required>
          <Input
            autoFocus
            placeholder="Напр. Чоловіче взуття"
            maxLength={CATEGORY_NAME_MAX_LENGTH}
            aria-invalid={errors.name ? true : undefined}
            {...register('name')}
          />
        </FormField>
        <FormField
          label="Slug"
          error={errors.slug?.message}
          hint="Напр. cholovche-vzuttia"
          required
        >
          <Input
            placeholder="latynytseyu"
            maxLength={CATEGORY_SLUG_MAX_LENGTH}
            aria-invalid={errors.slug ? true : undefined}
            className="font-mono"
            {...register('slug')}
          />
        </FormField>
        <div className="mt-1 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            Скасувати
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Зачекайте…' : 'Створити'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
