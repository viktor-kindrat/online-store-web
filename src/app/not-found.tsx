import type { Metadata } from 'next';
import { NotFoundMessage } from '@/components/feedback/not-found-message';

export const metadata: Metadata = { title: 'Сторінку не знайдено' };

export default function NotFound() {
  return (
    <NotFoundMessage
      title="Сторінку не знайдено"
      description="Можливо, адресу введено з помилкою або сторінку вже прибрано."
    />
  );
}
