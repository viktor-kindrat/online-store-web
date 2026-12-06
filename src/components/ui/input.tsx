import { forwardRef, type InputHTMLAttributes } from 'react';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className = '', ...props }, ref) {
    return (
      <input
        ref={ref}
        className={`h-10 rounded-control border border-border bg-surface px-3 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted hover:border-border-strong focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/25 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60 ${className}`}
        {...props}
      />
    );
  },
);
