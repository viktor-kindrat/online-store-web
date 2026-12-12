import { z } from 'zod';

export const REQUIRED_MESSAGE = 'Обовʼязкове поле';
export const MAX_EMAIL_LENGTH = 254;

const numberFormat = new Intl.NumberFormat('uk-UA');

function tooLong(maxLength: number): string {
  return `Не більше ${numberFormat.format(maxLength)} символів`;
}

export function requiredText(maxLength: number) {
  return z.string().trim().min(1, REQUIRED_MESSAGE).max(maxLength, tooLong(maxLength));
}

export function optionalText(maxLength: number) {
  return z.string().trim().max(maxLength, tooLong(maxLength));
}

export function wholeNumber(min: number, max: number) {
  return z
    .number({ error: 'Введіть число' })
    .int('Потрібне ціле число')
    .min(min, `Не менше ${numberFormat.format(min)}`)
    .max(max, `Не більше ${numberFormat.format(max)}`);
}

export const emailField = z
  .string()
  .trim()
  .min(1, REQUIRED_MESSAGE)
  .max(MAX_EMAIL_LENGTH, tooLong(MAX_EMAIL_LENGTH))
  .pipe(z.email('Невірна адреса електронної пошти'))
  .transform((email) => email.toLowerCase());
