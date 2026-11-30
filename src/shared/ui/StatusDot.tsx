import { cn } from '../lib/cn';

export type Status = 'completed' | 'pending' | 'in_progress' | 'failed';

const dotColors: Record<Status, string> = {
  completed: 'bg-success',
  pending: 'bg-danger',
  in_progress: 'bg-warning',
  failed: 'bg-danger',
};

const labels: Record<Status, string> = {
  completed: 'Completed',
  pending: 'Pending',
  in_progress: 'In Progress',
  failed: 'Failed',
};

export function StatusDot({ status, className }: { status: Status; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-[12px] text-ink', className)}>
      <span className={cn('size-1.5 rounded-full', dotColors[status])} aria-hidden="true" />
      {labels[status]}
    </span>
  );
}
