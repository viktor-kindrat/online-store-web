import { Button } from '@/components/ui/button';

export function LoadFailed({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3" role="alert">
      <p className="text-danger-text">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Спробувати ще раз
      </Button>
    </div>
  );
}
