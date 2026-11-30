import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export function IconCircle({
  children,
  onBrand = false,
  className,
}: {
  children: ReactNode;
  onBrand?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-full',
        onBrand ? 'bg-white/25 text-white' : 'bg-black/5 text-ink',
        className,
      )}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}
