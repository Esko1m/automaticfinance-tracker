import { cn } from '../lib/cn';

export interface ProgressBarProps {
  value: number;
  className?: string;
}

export function ProgressBar({ value, className }: ProgressBarProps) {
  const percent = Math.max(0, Math.min(100, value * 100));
  const color = value >= 1 ? 'var(--color-danger)' : 'var(--color-brand-500)';

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={cn('hatch-track h-2.5 w-full overflow-hidden rounded-pill', className)}
    >
      <div
        className="h-full rounded-pill transition-[width] duration-300"
        style={{
          width: `${percent}%`,
          backgroundColor: color,
          boxShadow: value >= 0.8 && value < 1 ? '0 0 0 1px var(--color-warning)' : undefined,
        }}
      />
    </div>
  );
}
