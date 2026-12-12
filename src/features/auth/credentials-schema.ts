import { z } from 'zod';
import { emailField } from '@/lib/validation/fields';

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 100;

export const credentialsSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Мінімум ${MIN_PASSWORD_LENGTH} символів`)
    .max(MAX_PASSWORD_LENGTH, `Не більше ${MAX_PASSWORD_LENGTH} символів`),
});

export type CredentialsInput = z.input<typeof credentialsSchema>;
export type Credentials = z.output<typeof credentialsSchema>;

export const EMPTY_CREDENTIALS: CredentialsInput = { email: '', password: '' };

export const emailStepSchema = z.object({ email: emailField });
