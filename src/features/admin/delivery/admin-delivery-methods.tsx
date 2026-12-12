'use client';

import { LoadFailed } from '@/components/feedback/load-failed';
import { Table, TableSkeleton, Tbody, Th, Thead, Tr } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { api } from '@/lib/api/client';
import type { DeliveryMethod, DeliveryMethodUpdate } from '@/lib/api/types';
import { useApiResource } from '@/lib/hooks/use-api-resource';
import { errorMessage } from '@/lib/utils/errors';
import { DeliveryMethodRow } from './delivery-method-row';

export function AdminDeliveryMethods() {
  const toast = useToast();
  const methods = useApiResource<DeliveryMethod[]>('/admin/delivery-methods');
  const { mutate } = methods;

  async function save(code: DeliveryMethod['code'], update: DeliveryMethodUpdate): Promise<void> {
    await toast.run(
      async () => {
        const saved = await api.patch<DeliveryMethod>(
          `/admin/delivery-methods/${encodeURIComponent(code)}`,
          update,
        );
        mutate((current) =>
          current.map((method) => (method.code === saved.code ? saved : method)),
        );
      },
      { success: 'Спосіб доставки оновлено', error: 'Не вдалося оновити спосіб доставки' },
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <p className="max-w-prose text-sm text-muted">
        Назва та вартість одразу зʼявляться на сторінці оформлення замовлення. Уже
        оформлені замовлення зберігають вартість доставки на момент покупки.
      </p>
      {methods.data === null ? (
        methods.loading ? (
          <TableSkeleton
            rows={3}
            columns={[
              { header: 'Код', cell: 'h-4 w-24' },
              { header: 'Назва', cell: 'h-10 w-56 rounded-control' },
              { header: 'Вартість, ₴', align: 'right', cell: 'h-10 w-32 rounded-control' },
              { header: 'Дія', align: 'right', cell: 'h-8 w-28 rounded-control' },
            ]}
          />
        ) : (
          <LoadFailed
            message={errorMessage(methods.error, 'Не вдалося завантажити способи доставки')}
            onRetry={methods.reload}
          />
        )
      ) : (
        <Table>
          <Thead>
            <Tr>
              <Th>Код</Th>
              <Th>Назва</Th>
              <Th align="right">Вартість, ₴</Th>
              <Th align="right">Дія</Th>
            </Tr>
          </Thead>
          <Tbody>
            {methods.data.map((method) => (
              <DeliveryMethodRow
                key={`${method.code}:${method.name}:${method.feeMinor}`}
                method={method}
                onSave={save}
              />
            ))}
          </Tbody>
        </Table>
      )}
    </section>
  );
}
