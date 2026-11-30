import { ArrowDown, ArrowUp } from 'lucide-react';
import { cn } from '../lib/cn';
import { formatPercent } from '../lib/format';

export interface DeltaBadgeProps {
  value: number;
  tone?: 'onBrand';
  className?: string;
}

export function DeltaBadge({ value, tone, className }: DeltaBadgeProps) {
  const positive = value >= 0;
  const Arrow = positive ? ArrowUp : ArrowDown;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none',
        tone === 'onBrand'
          ? 'bg-white/25 text-white'
          : positive
            ? 'bg-success-bg text-success'
            : 'bg-danger-bg text-danger',
        className,
      )}
    >
      <Arrow size={10} strokeWidth={2.5} aria-hidden="true" />
      {formatPercent(value)}
    </span>
  );
}
