'use client';

import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { Input } from './input';

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ className = '', ...props }, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <span className={`relative inline-flex w-full items-center ${className}`}>
        <Input
          ref={ref}
          type={visible ? 'text' : 'password'}
          className="w-full pr-11"
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Приховати пароль' : 'Показати пароль'}
          aria-pressed={visible}
          className="absolute right-1 flex size-8 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden />
          ) : (
            <Eye className="size-4" aria-hidden />
          )}
        </button>
      </span>
    );
  },
);
