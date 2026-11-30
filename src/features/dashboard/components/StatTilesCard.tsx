import { useMemo } from 'react';
import { Banknote, Coins, HandCoins, Wallet, type LucideIcon } from 'lucide-react';
import type { StatMetric } from '../../../domain/entities/summary';
import type { Transaction } from '../../../domain/entities/transaction';
import { summarizeTransactions } from '../../../domain/usecases/summarize-transactions';
import { formatMoney } from '../../../shared/lib/format';
import { Card } from '../../../shared/ui/Card';
import { DeltaBadge } from '../../../shared/ui/DeltaBadge';
import { IconCircle } from '../../../shared/ui/IconCircle';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { useDashboardSummary } from '../hooks/useDashboardSummary';
import { useDashboardUi } from '../hooks/useDashboardUi';

const tiles: { key: StatMetric['key']; label: string; Icon: LucideIcon; brand: boolean }[] = [
  { key: 'earnings', label: 'Total Earnings', Icon: Wallet, brand: true },
  { key: 'spending', label: 'Total Spending', Icon: Banknote, brand: false },
  { key: 'income', label: 'Total Income', Icon: Coins, brand: false },
  { key: 'revenue', label: 'Total Revenue', Icon: HandCoins, brand: false },
];

export function StatTilesCard({ transactions }: { transactions?: Transaction[] }) {
  const currency = useDashboardUi((state) => state.currency);
  const query = useDashboardSummary(currency);
  const importedSummary = useMemo(
    () => (transactions?.length ? summarizeTransactions(transactions, currency) : undefined),
    [transactions, currency],
  );
  const data = importedSummary ?? query.data;
  const isPending = !importedSummary && query.isPending;
  const isError = !importedSummary && query.isError;
  const refetch = query.refetch;

  return (
    <Card padding="sm" className="min-h-[230px]" aria-label="Key metrics">
      <div className="grid h-full grid-cols-2 grid-rows-2 gap-2">
        {tiles.map(({ key, label, Icon, brand }) => {
          const stat = data?.stats.find((candidate) => candidate.key === key);

          return (
            <div
              key={key}
              className={`flex h-[118px] flex-col justify-between rounded-tile p-3.5 ${
                brand ? 'bg-brand-gradient text-white' : 'bg-inset text-ink'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[12px] ${brand ? 'text-white/90' : 'text-ink-2'}`}
                >
                  {label}
                </span>
                <IconCircle onBrand={brand}>
                  <Icon size={12} strokeWidth={2} />
                </IconCircle>
              </div>
              {isPending ? (
                <Skeleton className={`h-7 w-20 ${brand ? 'bg-white/30' : ''}`} />
              ) : isError || !stat ? (
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="self-start text-[11px] text-danger"
                >
                  Retry
                </button>
              ) : (
                <span className="text-[28px] font-medium leading-none tracking-[-0.02em]">
                  {formatMoney(stat.value, { decimals: 0 })}
                </span>
              )}
              <div className="flex items-center gap-1.5">
                {stat ? <DeltaBadge value={stat.deltaPct} tone={brand ? 'onBrand' : undefined} /> : null}
                <span className={`text-[10px] ${brand ? 'text-white/80' : 'text-ink-3'}`}>
                  This month
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
