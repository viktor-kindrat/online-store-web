'use client';

import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { errorMessage } from '@/lib/utils/errors';

type ToastVariant = 'success' | 'error';

export interface ToastAction {
  label: string;
  href: string;
}

interface ToastItem {
  id: number;
  variant: ToastVariant;
  message: string;
  action?: ToastAction;
}

interface ActionMessages {
  success?: string;
  error: string;
}

interface ToastContextValue {
  success: (message: string, action?: ToastAction) => void;
  error: (message: string) => void;
  reportError: (cause: unknown, fallback: string) => void;
  run: (
    action: () => Promise<unknown>,
    messages: ActionMessages,
  ) => Promise<boolean>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION = 4000;

export function ToastProvider({ children }: { children: ReactNode }): ReactNode {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const nextId = useRef(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const dismiss = useCallback((id: number): void => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (
      message: string,
      variant: ToastVariant = 'success',
      action?: ToastAction,
    ): void => {
      const id = (nextId.current += 1);
      const toast: ToastItem = action
        ? { id, variant, message, action }
        : { id, variant, message };
      setToasts((current) => [...current, toast]);
    },
    [],
  );

  const value = useMemo<ToastContextValue>(() => {
    const success = (message: string, action?: ToastAction): void =>
      notify(message, 'success', action);
    const error = (message: string): void => notify(message, 'error');
    const reportError = (cause: unknown, fallback: string): void =>
      notify(errorMessage(cause, fallback), 'error');
    const run = async (
      action: () => Promise<unknown>,
      messages: ActionMessages,
    ): Promise<boolean> => {
      try {
        await action();
        if (messages.success) {
          success(messages.success);
        }
        return true;
      } catch (cause) {
        reportError(cause, messages.error);
        return false;
      }
    };
    return { success, error, reportError, run };
  }, [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {mounted
        ? createPortal(
            <div
              aria-live="polite"
              className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end"
            >
              {toasts.map((toast) => (
                <ToastCard
                  key={toast.id}
                  toast={toast}
                  onDismiss={() => dismiss(toast.id)}
                />
              ))}
            </div>,
            document.body,
          )
        : null}
    </ToastContext.Provider>
  );
}

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: () => void;
}): ReactNode {
  useEffect(() => {
    const timer = setTimeout(onDismiss, TOAST_DURATION);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const isError = toast.variant === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`toast-enter pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-control border border-l-[3px] border-border bg-surface px-4 py-3 shadow-[var(--shadow-toast)] ${
        isError ? 'border-l-danger' : 'border-l-success'
      }`}
    >
      <Icon
        className={`mt-0.5 size-5 shrink-0 ${isError ? 'text-danger-text' : 'text-success-text'}`}
        aria-hidden
      />
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-sm text-foreground">{toast.message}</p>
        {toast.action ? (
          <Link
            href={toast.action.href}
            onClick={onDismiss}
            className="w-fit text-sm font-semibold text-foreground underline underline-offset-2 hover:text-accent"
          >
            {toast.action.label}
          </Link>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Закрити"
        className="-m-1 shrink-0 rounded p-1 text-muted transition-colors hover:text-foreground"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
