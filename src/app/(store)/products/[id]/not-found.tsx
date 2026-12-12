import { NotFoundMessage } from '@/components/feedback/not-found-message';

export default function ProductNotFound() {
  return (
    <NotFoundMessage
      title="Товар не знайдено"
      description="Цього товару немає в каталозі або його знято з продажу."
    />
  );
}
