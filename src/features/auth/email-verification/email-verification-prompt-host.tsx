'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { VERIFY_EMAIL_PATH } from './email-verification-api';
import { EmailVerificationDialog } from './email-verification-dialog';

interface EmailVerificationPromptHostProps {
  email: string;
  requested: boolean;
  dismissed: boolean;
  onClose: () => void;
  onVerified: () => Promise<void>;
}

export function EmailVerificationPromptHost({
  email,
  requested,
  dismissed,
  onClose,
  onVerified,
}: EmailVerificationPromptHostProps): ReactNode {
  const pathname = usePathname();
  const promptOnArrival = !dismissed && pathname !== VERIFY_EMAIL_PATH;
  if (!requested && !promptOnArrival) {
    return null;
  }
  return <EmailVerificationDialog open email={email} onClose={onClose} onVerified={onVerified} />;
}
