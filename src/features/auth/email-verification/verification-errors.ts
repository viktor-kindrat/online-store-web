import { ApiError } from '@/lib/api/client';

const THROTTLED_CODE = 'VERIFICATION_CODE_THROTTLED';
const REGISTRATION_PASSWORD_CHANGED = 'REGISTRATION_PASSWORD_CHANGED';

const MESSAGES: Record<string, string> = {
  INVALID_VERIFICATION_CODE: 'Невірний код. Перевірте лист і спробуйте ще раз.',
  VERIFICATION_CODE_EXPIRED: 'Термін дії коду минув. Надішліть новий код.',
  VERIFICATION_ATTEMPTS_EXCEEDED: 'Забагато невдалих спроб. Надішліть новий код.',
  VERIFICATION_CODE_THROTTLED: 'Новий код можна буде надіслати трохи згодом.',
  EMAIL_ALREADY_VERIFIED: 'Цю пошту вже підтверджено — увійдіть у свій акаунт.',
  USER_NOT_FOUND: 'Акаунт з такою поштою не знайдено.',
  TOO_MANY_REQUESTS: 'Забагато запитів. Зачекайте хвилину й спробуйте знову.',
  EMAIL_DELIVERY_FAILED: 'Не вдалося надіслати лист. Спробуйте ще раз трохи згодом.',
  REGISTRATION_PASSWORD_CHANGED:
    'Цю реєстрацію повторно подали з іншим паролем. Зареєструйтеся ще раз.',
};

const REGISTRATION_MESSAGES: Record<string, string> = {
  EMAIL_DELIVERY_FAILED:
    'Не вдалося надіслати лист з кодом. Спробуйте зареєструватися ще раз трохи згодом.',
  EMAIL_ALREADY_REGISTERED: 'Акаунт з цією поштою вже існує — увійдіть у нього.',
  VERIFICATION_CODE_THROTTLED:
    'Код на цю пошту вже надіслано. Зареєструватися повторно можна трохи згодом.',
  TOO_MANY_REQUESTS: 'Забагато запитів. Зачекайте хвилину й спробуйте знову.',
};

const REGISTRATION_FALLBACK = 'Не вдалося створити акаунт';

const EMAIL_CHANGE_MESSAGES: Record<string, string> = {
  EMAIL_ALREADY_REGISTERED: 'Ця пошта вже використовується в іншому акаунті.',
  EMAIL_UNCHANGED: 'Це ваша поточна пошта. Введіть іншу адресу.',
};

const EMAIL_CHANGE_FALLBACK = 'Не вдалося змінити пошту. Спробуйте ще раз.';

const FALLBACK_MESSAGE = 'Не вдалося підтвердити пошту. Спробуйте ще раз.';

export function verificationErrorMessage(cause: unknown): string {
  return cause instanceof ApiError ? (MESSAGES[cause.code] ?? FALLBACK_MESSAGE) : FALLBACK_MESSAGE;
}

export function registrationErrorMessage(cause: unknown): string {
  return cause instanceof ApiError
    ? (REGISTRATION_MESSAGES[cause.code] ?? REGISTRATION_FALLBACK)
    : REGISTRATION_FALLBACK;
}

export function emailChangeErrorMessage(cause: unknown): string {
  return cause instanceof ApiError
    ? (EMAIL_CHANGE_MESSAGES[cause.code] ?? MESSAGES[cause.code] ?? EMAIL_CHANGE_FALLBACK)
    : EMAIL_CHANGE_FALLBACK;
}

export function throttledUntil(cause: unknown): string | null {
  if (!(cause instanceof ApiError) || cause.code !== THROTTLED_CODE) {
    return null;
  }
  const availableAt = cause.details.resendAvailableAt;
  return typeof availableAt === 'string' ? availableAt : null;
}

export function isRegistrationPasswordChanged(cause: unknown): boolean {
  return cause instanceof ApiError && cause.code === REGISTRATION_PASSWORD_CHANGED;
}

export function isAlreadyVerified(cause: unknown): boolean {
  return cause instanceof ApiError && cause.code === 'EMAIL_ALREADY_VERIFIED';
}
