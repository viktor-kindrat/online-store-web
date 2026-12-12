import { ApiError } from '@/lib/api/client';

const THROTTLED_CODE = 'VERIFICATION_CODE_THROTTLED';

const MESSAGES: Record<string, string> = {
  INVALID_VERIFICATION_CODE: 'Невірний код. Перевірте лист і спробуйте ще раз.',
  VERIFICATION_CODE_EXPIRED: 'Термін дії коду минув. Надішліть новий код.',
  VERIFICATION_ATTEMPTS_EXCEEDED: 'Забагато невдалих спроб. Надішліть новий код.',
  VERIFICATION_CODE_THROTTLED: 'Новий код можна буде надіслати трохи згодом.',
  EMAIL_ALREADY_VERIFIED: 'Цю пошту вже підтверджено — увійдіть у свій акаунт.',
  USER_NOT_FOUND: 'Акаунт з такою поштою не знайдено.',
  TOO_MANY_REQUESTS: 'Забагато запитів. Зачекайте хвилину й спробуйте знову.',
};

const FALLBACK_MESSAGE = 'Не вдалося підтвердити пошту. Спробуйте ще раз.';

export function verificationErrorMessage(cause: unknown): string {
  return cause instanceof ApiError ? (MESSAGES[cause.code] ?? FALLBACK_MESSAGE) : FALLBACK_MESSAGE;
}

export function throttledUntil(cause: unknown): string | null {
  if (!(cause instanceof ApiError) || cause.code !== THROTTLED_CODE) {
    return null;
  }
  const availableAt = cause.details.resendAvailableAt;
  return typeof availableAt === 'string' ? availableAt : null;
}

export function isAlreadyVerified(cause: unknown): boolean {
  return cause instanceof ApiError && cause.code === 'EMAIL_ALREADY_VERIFIED';
}
