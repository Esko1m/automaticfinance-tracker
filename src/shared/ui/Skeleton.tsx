import { cn } from '../lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-inner bg-border/70', className)} aria-hidden="true" />;
}
