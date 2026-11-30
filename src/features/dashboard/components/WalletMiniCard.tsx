import { MoreVertical } from 'lucide-react';
import type { Wallet } from '../../../domain/entities/wallet';
import { CURRENCIES } from '../../../domain/value-objects/currency';
import { cn } from '../../../shared/lib/cn';
import { formatCompactMoney, formatMoney } from '../../../shared/lib/format';
import { Menu } from '../../../shared/ui/Menu';

export function WalletMiniCard({
  wallet,
  onEditLimit,
  onToggleStatus,
}: {
  wallet: Wallet;
  onEditLimit: () => void;
  onToggleStatus: () => void;
}) {
  const active = wallet.status === 'active';

  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-card p-2.5">
      <div className="flex items-center justify-between gap-1">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-inset text-[10px]">
            {CURRENCIES[wallet.currency].flag}
          </span>
          <span className="truncate text-[11px] font-medium text-ink">{wallet.currency}</span>
        </span>
        <Menu
          trigger={
            <button
              type="button"
              aria-label={`${wallet.currency} wallet actions`}
              className="text-ink-3 hover:text-ink"
            >
              <MoreVertical size={14} />
            </button>
          }
          items={[
            { label: 'Edit monthly limit', onSelect: onEditLimit },
            { label: active ? 'Deactivate' : 'Activate', onSelect: onToggleStatus },
          ]}
        />
      </div>
      <span className="text-[12px] font-medium text-ink">
        {formatMoney(wallet.balance, { decimals: 2 })}
      </span>
      <span className="truncate text-[9px] text-ink-3">
        Limit is {formatCompactMoney(wallet.monthlyLimit)} a month
      </span>
      <span className={cn('text-[10px] font-medium', active ? 'text-success' : 'text-danger')}>
        {active ? 'Active' : 'Inactive'}
      </span>
    </div>
  );
}
