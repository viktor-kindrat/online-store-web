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

const NAME_PATTERN = /^[\p{L}\s'’-]+$/u;
const PHONE_PATTERN = /^\+?[\d\s()-]{9,}$/;

export function optionalName(maxLength: number) {
  return optionalText(maxLength).refine(
    (value) => value === '' || NAME_PATTERN.test(value),
    'Лише літери, пробіл, дефіс і апостроф',
  );
}

export function optionalPhone(maxLength: number) {
  return optionalText(maxLength).refine(
    (value) => value === '' || PHONE_PATTERN.test(value),
    'Введіть коректний номер телефону',
  );
}

export function wholeNumber(min: number, max: number) {
  return z
    .number({ error: 'Введіть число' })
    .int('Потрібне ціле число')
    .min(min, `Не менше ${numberFormat.format(min)}`)
    .max(max, `Не більше ${numberFormat.format(max)}`);
}

const MINOR_PER_MAJOR = 100;
const FRACTION_TOLERANCE = 1e-6;

function hasAtMostTwoDecimals(value: number): boolean {
  const minor = value * MINOR_PER_MAJOR;
  return Math.abs(minor - Math.round(minor)) < FRACTION_TOLERANCE;
}

export function hryvniaToMinor(maxMinor: number, minMinor = 0) {
  const maxMajor = maxMinor / MINOR_PER_MAJOR;
  const minMajor = minMinor / MINOR_PER_MAJOR;
  return z
    .number({ error: 'Введіть суму' })
    .min(
      minMajor,
      minMinor === 0 ? 'Сума не може бути відʼємною' : `Не менше ${numberFormat.format(minMajor)} ₴`,
    )
    .max(maxMajor, `Не більше ${numberFormat.format(maxMajor)} ₴`)
    .refine(hasAtMostTwoDecimals, 'Не більше двох знаків після коми')
    .transform((value) => Math.round(value * MINOR_PER_MAJOR));
}

export function minorToHryvnia(minor: number): number {
  return minor / MINOR_PER_MAJOR;
}

export const emailField = z
  .string()
  .trim()
  .min(1, REQUIRED_MESSAGE)
  .max(MAX_EMAIL_LENGTH, tooLong(MAX_EMAIL_LENGTH))
  .pipe(z.email('Невірна адреса електронної пошти'))
  .transform((email) => email.toLowerCase());
