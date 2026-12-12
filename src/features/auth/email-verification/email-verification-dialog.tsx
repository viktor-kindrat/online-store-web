'use client';

import type { ReactNode } from 'react';
import { Modal } from '@/components/ui/modal';
import type { UserView } from '@/lib/api/types';
import { VerificationCodeForm } from './verification-code-form';

interface EmailVerificationDialogProps {
  open: boolean;
  email: string;
  onClose: () => void;
  onVerified: (user: UserView) => void | Promise<void>;
}

export function EmailVerificationDialog({
  open,
  email,
  onClose,
  onVerified,
}: EmailVerificationDialogProps): ReactNode {
  return (
    <Modal
      open={open}
      size="md"
      title="Підтвердіть електронну пошту"
      description="Без підтвердженої пошти оформити замовлення неможливо. Введіть код із листа, який ми надіслали."
      onClose={onClose}
    >
      <VerificationCodeForm email={email} sendOnMount onVerified={onVerified} />
      <button
        type="button"
        onClick={onClose}
        className="mt-3 w-full text-center text-sm text-muted hover:text-foreground"
      >
        Нагадати пізніше
      </button>
    </Modal>
  );
}
