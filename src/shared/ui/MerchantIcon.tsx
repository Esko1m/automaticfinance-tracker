import {
  Coffee,
  FileText,
  Hotel,
  Music,
  Plane,
  ShoppingBag,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../lib/cn';

interface MerchantStyle {
  icon: LucideIcon;
  tint: string;
}

const registry: Record<string, MerchantStyle> = {
  'app-store': { icon: Smartphone, tint: 'bg-info/10 text-info' },
  hotel: { icon: Hotel, tint: 'bg-ink/10 text-ink' },
  flight: { icon: Plane, tint: 'bg-brand-500/10 text-brand-500' },
  grocery: { icon: Sparkles, tint: 'bg-warning/15 text-warning' },
  software: { icon: FileText, tint: 'bg-danger-bg text-danger' },
  shopping: { icon: ShoppingBag, tint: 'bg-info/10 text-info' },
  travel: { icon: Plane, tint: 'bg-brand-500/10 text-brand-500' },
  groceries: { icon: Sparkles, tint: 'bg-warning/15 text-warning' },
  coffee: { icon: Coffee, tint: 'bg-warning/15 text-warning' },
  music: { icon: Music, tint: 'bg-info/10 text-info' },
};

export function MerchantIcon({
  name,
  className,
}: {
  name?: string;
  className?: string;
}) {
  const style = registry[name ?? ''] ?? { icon: ShoppingBag, tint: 'bg-inset text-ink-2' };
  const Icon = style.icon;

  return (
    <span
      className={cn('grid size-7 shrink-0 place-items-center rounded-lg', style.tint, className)}
      aria-hidden="true"
    >
      <Icon size={15} strokeWidth={2} />
    </span>
  );
}
