'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export type ModalSize = 'sm' | 'md';

interface ModalProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  size?: ModalSize;
  dismissible?: boolean;
  onClose: () => void;
  children?: ReactNode;
  footer?: ReactNode;
}

const SIZES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
};

export function Modal({
  open,
  title,
  description,
  size = 'sm',
  dismissible = true,
  onClose,
  children,
  footer,
}: ModalProps): ReactNode {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    function onKey(event: KeyboardEvent): void {
      if (event.key === 'Escape' && dismissible) {
        onClose();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, dismissible, onClose]);

  if (!mounted || !open) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-hidden
        tabIndex={-1}
        onClick={() => {
          if (dismissible) {
            onClose();
          }
        }}
        className="absolute inset-0 cursor-default bg-[rgba(11,10,9,0.6)] backdrop-blur-sm"
      />
      <div
        className={`relative z-10 w-full ${SIZES[size]} rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-3)]`}
      >
        <h2 className="text-lg font-semibold">{title}</h2>
        {description ? (
          <div className="mt-2 text-sm text-muted">{description}</div>
        ) : null}
        {children ? <div className="mt-4">{children}</div> : null}
        {footer ? (
          <div className="mt-5 flex justify-end gap-2">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
