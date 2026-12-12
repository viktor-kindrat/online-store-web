import { NotFoundMessage } from '@/components/feedback/not-found-message';

export default function CategoryNotFound() {
  return (
    <NotFoundMessage
      title="Категорію не знайдено"
      description="Такої категорії немає. Перегляньте всі товари в каталозі."
    />
  );
}
