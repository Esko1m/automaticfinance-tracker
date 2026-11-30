import { useMemo } from 'react';
import type { Transaction } from '../../../domain/entities/transaction';
import { summarizeTransactions } from '../../../domain/usecases/summarize-transactions';
import { formatMoney } from '../../../shared/lib/format';
import { DeltaBadge } from '../../../shared/ui/DeltaBadge';
import { Skeleton } from '../../../shared/ui/Skeleton';

export function TotalBalanceCard({ transactions }: { transactions?: Transaction[] }) {
  const currency = 'USD';
  const importedSummary = useMemo(
    () => (transactions?.length ? summarizeTransactions(transactions, currency) : undefined),
    [transactions, currency],
  );
  const data = importedSummary ?? {
    totalBalance: { amountMinor: 0, currency: 'USD' },
  };
  const isPending = !importedSummary;

  return (
    <div className="min-h-[230px] card-surface p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[12px] text-ink-2">Total Balance</span>
        <span className="text-[14px] font-medium text-ink">
          {formatMoney(data.totalBalance, { decimals: 2 })}
        </span>
      </div>

      {isPending ? (
        <Skeleton className="h-7 w-44" />
      ) : (
        <div className="mt-2">
          {data.totalBalance.amountMinor !== 0 && <DeltaBadge value={0} />}
          <span className="text-[10px] text-ink-3">than last month</span>
        </div>
      )}
    </div>
  );
}
