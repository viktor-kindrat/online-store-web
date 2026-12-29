'use client';

import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { LoadFailed } from '@/components/feedback/load-failed';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { useApiResource } from '@/lib/hooks/use-api-resource';
import { errorMessage } from '@/lib/utils/errors';
import type { CustomerAddress } from '@/lib/api/types';
import { AddressForm } from './address-form';
import { customersApi } from './customers-api';

export function AddressSection(): ReactNode {
  const toast = useToast();
  const addresses = useApiResource<CustomerAddress[]>('/customers/me/addresses');
  const [editing, setEditing] = useState<CustomerAddress | null>(null);
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<CustomerAddress | null>(null);
  const [deleting, setDeleting] = useState(false);

  const formOpen = creating || editing !== null;

  function closeForm(): void {
    setCreating(false);
    setEditing(null);
  }

  function saved(): void {
    closeForm();
    addresses.reload();
  }

  async function confirmRemove(): Promise<void> {
    if (!removing) {
      return;
    }
    setDeleting(true);
    try {
      await customersApi.removeAddress(removing.id);
      toast.success('Адресу видалено');
      setRemoving(null);
      addresses.reload();
    } catch (cause) {
      toast.reportError(cause, 'Не вдалося видалити адресу');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-1)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Збережені адреси</h2>
        <Button variant="outline" size="sm" onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden />
          Додати адресу
        </Button>
      </div>

      {addresses.data === null ? (
        addresses.loading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 2 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <LoadFailed
            message={errorMessage(addresses.error, 'Не вдалося завантажити адреси')}
            onRetry={addresses.reload}
          />
        )
      ) : addresses.data.length === 0 ? (
        <p className="text-muted">Збережених адрес ще немає.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {addresses.data.map((address) => (
            <li
              key={address.id}
              className="flex flex-col gap-2 rounded-control border border-border p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
            >
              <div className="flex min-w-0 items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
                <div className="flex min-w-0 flex-col text-sm wrap-anywhere">
                  <span className="font-medium">{address.street}</span>
                  <span className="text-muted">
                    {address.city}, {address.postalCode}
                  </span>
                </div>
              </div>
              <div className="-mx-3 flex flex-wrap items-center gap-1 sm:mx-0 sm:shrink-0 sm:flex-nowrap">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(address)}
                  aria-label="Редагувати адресу"
                >
                  <Pencil className="size-4" aria-hidden />
                  Змінити
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setRemoving(address)}
                  aria-label="Видалити адресу"
                  className="text-danger hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 className="size-4" aria-hidden />
                  Видалити
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={formOpen}
        title={editing ? 'Редагувати адресу' : 'Нова адреса'}
        onClose={closeForm}
      >
        {formOpen ? (
          <AddressForm address={editing} onSaved={saved} onCancel={closeForm} />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        title="Видалити адресу?"
        description={removing ? `${removing.street}, ${removing.city}` : undefined}
        confirmLabel="Так, видалити"
        cancelLabel="Залишити"
        destructive
        loading={deleting}
        onConfirm={() => void confirmRemove()}
        onCancel={() => {
          if (!deleting) {
            setRemoving(null);
          }
        }}
      />
    </section>
  );
}
