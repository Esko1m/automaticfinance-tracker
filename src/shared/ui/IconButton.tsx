import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export function IconButton({
  children,
  className,
  label,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        'inline-grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-card text-ink transition-colors hover:bg-inset',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
