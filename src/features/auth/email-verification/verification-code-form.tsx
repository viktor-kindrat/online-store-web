'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { buttonClasses } from '@/components/ui/button';
import type { UserView } from '@/lib/api/types';
import { CodeEntryForm } from './code-entry-form';
import { useEmailVerification } from './use-email-verification';

interface VerificationCodeFormProps {
  email: string;
  sendOnMount?: boolean;
  submitLabel?: string;
  onVerified: (user: UserView) => void | Promise<void>;
  onRegistrationChanged?: (message: string) => void;
}

const REGISTER_PATH = '/register';

function RegistrationRestart({ message }: { message: string }): ReactNode {
  return (
    <div className="flex flex-col gap-4">
      <p role="alert" className="text-sm text-danger-text">
        {message}
      </p>
      <Link href={REGISTER_PATH} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
        Зареєструватися ще раз
      </Link>
    </div>
  );
}

export function VerificationCodeForm({
  email,
  sendOnMount = false,
  submitLabel = 'Підтвердити',
  onVerified,
  onRegistrationChanged,
}: VerificationCodeFormProps): ReactNode {
  const [restartMessage, setRestartMessage] = useState<string | null>(null);
  const verification = useEmailVerification(email);
  const sentOnMount = useRef(false);
  const { codeSent, sendCode } = verification;

  useEffect(() => {
    if (sendOnMount && !codeSent && !sentOnMount.current) {
      sentOnMount.current = true;
      void sendCode();
    }
  }, [sendOnMount, codeSent, sendCode]);

  async function submit(code: string): Promise<boolean> {
    const outcome = await verification.confirm(code);
    if (outcome.status === 'verified') {
      await onVerified(outcome.user);
      return true;
    }
    if (outcome.status === 'registration-changed') {
      if (onRegistrationChanged) {
        onRegistrationChanged(outcome.message);
      } else {
        setRestartMessage(outcome.message);
      }
    }
    return false;
  }

  if (restartMessage) {
    return <RegistrationRestart message={restartMessage} />;
  }

  return (
    <CodeEntryForm
      email={email}
      codeSent={codeSent}
      sending={verification.sending}
      confirming={verification.confirming}
      error={verification.error}
      secondsUntilResend={verification.secondsUntilResend}
      submitLabel={submitLabel}
      onResend={() => void sendCode()}
      onSubmit={submit}
    />
  );
}
