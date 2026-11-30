import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md bg-inset px-1.5 py-0.5 text-[10px] font-medium text-ink-2',
        className,
      )}
    >
      {children}
    </span>
  );
}
