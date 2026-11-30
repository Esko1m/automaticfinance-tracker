import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

type Variant = 'dark' | 'soft' | 'outline';
type Size = 'md' | 'sm';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const variants: Record<Variant, string> = {
  dark: 'bg-ink text-white hover:bg-ink/90',
  soft: 'bg-inset text-ink hover:bg-border',
  outline: 'border border-border bg-card text-ink hover:bg-inset',
};

const sizes: Record<Size, string> = {
  md: 'h-11 px-4 text-[13px]',
  sm: 'h-7 px-3 text-[11px]',
};

export function Button({ variant = 'dark', size = 'md', className, children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-pill font-medium whitespace-nowrap transition-colors',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
