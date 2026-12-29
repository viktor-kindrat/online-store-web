'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import type { CustomerProfile, UpdateProfileInput } from '@/lib/api/types';
import { customersApi } from './customers-api';
import {
  PROFILE_FIELD_LIMITS,
  profileSchema,
  type ProfileFormValues,
} from './profile-schema';

interface ProfileFormProps {
  profile: CustomerProfile;
  onSaved: (profile: CustomerProfile) => void;
}

export function ProfileForm({ profile, onSaved }: ProfileFormProps): ReactNode {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: profile.firstName ?? '',
      lastName: profile.lastName ?? '',
      phone: profile.phone ?? '',
    },
  });

  async function save(values: ProfileFormValues): Promise<void> {
    setSaving(true);
    try {
      const payload: UpdateProfileInput = {};
      if (values.firstName) {
        payload.firstName = values.firstName;
      }
      if (values.lastName) {
        payload.lastName = values.lastName;
      }
      if (values.phone) {
        payload.phone = values.phone;
      }
      const updated = await customersApi.updateProfile(payload);
      onSaved(updated);
      toast.success('Профіль оновлено');
    } catch (cause) {
      toast.reportError(cause, 'Не вдалося оновити профіль');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(save)(event)}
      className="flex max-w-xl flex-col gap-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Ім'я" error={errors.firstName?.message}>
          <Input
            autoComplete="given-name"
            maxLength={PROFILE_FIELD_LIMITS.firstName}
            aria-invalid={errors.firstName ? true : undefined}
            {...register('firstName')}
          />
        </FormField>
        <FormField label="Прізвище" error={errors.lastName?.message}>
          <Input
            autoComplete="family-name"
            maxLength={PROFILE_FIELD_LIMITS.lastName}
            aria-invalid={errors.lastName ? true : undefined}
            {...register('lastName')}
          />
        </FormField>
        <FormField label="Телефон" error={errors.phone?.message} className="sm:col-span-2">
          <Input
            type="tel"
            autoComplete="tel"
            maxLength={PROFILE_FIELD_LIMITS.phone}
            aria-invalid={errors.phone ? true : undefined}
            {...register('phone')}
          />
        </FormField>
      </div>
      <Button type="submit" disabled={saving} className="w-fit">
        <Save className="size-4" aria-hidden />
        {saving ? 'Збереження…' : 'Зберегти'}
      </Button>
    </form>
  );
}
