import { Sparkles, Wifi } from 'lucide-react';
import type { PaymentCard } from '../../../domain/entities/card';
import { cn } from '../../../shared/lib/cn';

export function PaymentCardVisual({ card }: { card: PaymentCard }) {
  const dark = card.theme === 'dark';
  const expiry = `${String(card.expMonth).padStart(2, '0')}/${String(card.expYear).slice(-2)}`;

  return (
    <div
      className={cn(
        'flex h-[100px] w-[178px] shrink-0 snap-start flex-col justify-between rounded-inner p-3 text-white',
        dark ? 'bg-card-gradient' : 'bg-brand-gradient',
      )}
      aria-label={`${card.brand} card ending in ${card.last4}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-2">
          <span className="rounded-pill bg-white px-2 py-0.5 text-[8px] font-medium text-ink">
            Active
          </span>
          <Wifi size={10} className="-rotate-90 text-white/60" aria-hidden="true" />
        </div>
        <span className="flex items-center" aria-hidden="true">
          <span className="size-3.5 rounded-full bg-danger" />
          <span className="-ml-1.5 size-3.5 rounded-full bg-brand-400 opacity-90" />
        </span>
      </div>

      {dark ? (
        <span className="h-6 w-9 self-center rounded-md border border-white/20 bg-white/10 backdrop-blur-sm" />
      ) : (
        <Sparkles size={16} className="self-center text-white/90" aria-hidden="true" />
      )}

      <div className="flex items-end justify-between gap-2">
        <div>
          <span className="block text-[7px] text-white/60">Card Number</span>
          <span className="block font-mono text-[9px]">**** **** {card.last4}</span>
        </div>
        <div>
          <span className="block text-[7px] text-white/60">EXP</span>
          <span className="block font-mono text-[9px]">{expiry}</span>
        </div>
        <div>
          <span className="block text-[7px] text-white/60">CVV</span>
          <span className="block font-mono text-[9px]">{card.cvvMasked}</span>
        </div>
      </div>
    </div>
  );
}
