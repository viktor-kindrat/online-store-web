import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: ReactNode;
}

const BASE =
  'h-10 rounded-control border border-border bg-surface text-sm text-foreground shadow-sm transition-colors placeholder:text-muted hover:border-border-strong focus:border-foreground/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/10 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60';

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = '', leadingIcon, ...props },
  ref,
) {
  if (leadingIcon) {
    return (
      <span className={`relative inline-flex w-full items-center ${className}`}>
        <span
          className="pointer-events-none absolute left-3 flex size-4 items-center justify-center text-muted"
          aria-hidden
        >
          {leadingIcon}
        </span>
        <input ref={ref} className={`${BASE} w-full pl-9 pr-3`} {...props} />
      </span>
    );
  }

  return <input ref={ref} className={`${BASE} px-3 ${className}`} {...props} />;
});
