'use client';

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useToast } from '@/components/ui/toast';
import { useSession } from '@/features/auth/session';
import { EmailVerificationPromptHost } from './email-verification-prompt-host';

interface EmailVerificationContextValue {
  needsVerification: boolean;
  openVerification: () => void;
}

const EmailVerificationContext = createContext<EmailVerificationContextValue | null>(null);

export function EmailVerificationProvider({ children }: { children: ReactNode }): ReactNode {
  const { user, refresh } = useSession();
  const toast = useToast();
  const [requested, setRequested] = useState(false);
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);

  const needsVerification = user !== null && !user.emailVerified;

  const close = useCallback((): void => {
    setRequested(false);
    setDismissedFor(user?.id ?? null);
  }, [user]);

  const verified = useCallback(async (): Promise<void> => {
    close();
    await refresh();
    toast.success('Пошту підтверджено');
  }, [close, refresh, toast]);

  const value = useMemo<EmailVerificationContextValue>(
    () => ({ needsVerification, openVerification: () => setRequested(true) }),
    [needsVerification],
  );

  return (
    <EmailVerificationContext.Provider value={value}>
      {children}
      {user && needsVerification ? (
        <Suspense fallback={null}>
          <EmailVerificationPromptHost
            email={user.email}
            requested={requested}
            dismissed={dismissedFor === user.id}
            onClose={close}
            onVerified={verified}
          />
        </Suspense>
      ) : null}
    </EmailVerificationContext.Provider>
  );
}

export function useEmailVerificationPrompt(): EmailVerificationContextValue {
  const context = useContext(EmailVerificationContext);
  if (!context) {
    throw new Error('useEmailVerificationPrompt must be used within an EmailVerificationProvider');
  }
  return context;
}
