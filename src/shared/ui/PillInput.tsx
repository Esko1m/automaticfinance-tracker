import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface PillInputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'size'> {
  icon?: ReactNode;
}

export function PillInput({ icon, className, ...props }: PillInputProps) {
  return (
    <div className="relative">
      {icon ? (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3">
          {icon}
        </span>
      ) : null}
      <input
        className={cn(
          'h-9 w-full rounded-pill border border-border bg-card pl-9 pr-3 text-[12px] text-ink outline-none placeholder:text-ink-3 focus:border-brand-500',
          className,
        )}
        {...props}
      />
    </div>
  );
}
