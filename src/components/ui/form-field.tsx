import type { ReactNode } from 'react';

interface FormFieldProps {
  label: ReactNode;
  error?: string | undefined;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export function FormField({
  label,
  error,
  hint = null,
  required = false,
  className = '',
  children,
}: FormFieldProps): ReactNode {
  return (
    <label className={`flex flex-col gap-1 text-sm ${className}`}>
      <span>
        {label}
        {required ? <span className="text-danger"> *</span> : null}
      </span>
      {children}
      {error ? (
        <span role="alert" className="text-danger-text">
          {error}
        </span>
      ) : hint ? (
        <span className="text-muted">{hint}</span>
      ) : null}
    </label>
  );
}
