import { Badge } from '@/components/ui/badge';

export function EmailVerifiedBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <Badge tone="success">Підтверджена</Badge>
  ) : (
    <Badge tone="warning">Не підтверджена</Badge>
  );
}
