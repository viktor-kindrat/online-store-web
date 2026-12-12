import { ChevronDown } from 'lucide-react';
import { forwardRef, type SelectHTMLAttributes } from 'react';

type SelectSize = 'sm' | 'md';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  selectSize?: SelectSize;
  fullWidth?: boolean;
}

const SIZES: Record<SelectSize, { control: string; chevron: string; icon: string }> = {
  sm: {
    control: 'py-1.5 pl-2.5 pr-8 text-sm',
    chevron: 'right-2',
    icon: 'size-3.5',
  },
  md: {
    control: 'py-2 pl-3 pr-9 text-sm',
    chevron: 'right-3',
    icon: 'size-4',
  },
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className = '', selectSize = 'md', fullWidth = false, children, ...props },
  ref,
) {
  const size = SIZES[selectSize];
  return (
    <span className={`relative ${fullWidth ? 'flex w-full' : 'inline-flex'}`}>
      <select
        ref={ref}
        className={`${fullWidth ? 'w-full' : ''} ${size.control} cursor-pointer appearance-none rounded-control border border-border bg-surface font-medium text-foreground shadow-sm transition-colors hover:border-border-strong focus:border-foreground/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/10 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className={`pointer-events-none absolute top-1/2 ${size.chevron} ${size.icon} -translate-y-1/2 text-muted`}
        aria-hidden
      />
    </span>
  );
});
