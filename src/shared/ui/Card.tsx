import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

type Padding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: Padding;
  children: ReactNode;
}

const paddings: Record<Padding, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
};

export function Card({ padding = 'md', className, children, ...props }: CardProps) {
  return (
    <div className={cn('card-surface', paddings[padding], className)} {...props}>
      {children}
    </div>
  );
}
