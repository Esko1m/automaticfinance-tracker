import { useMemo } from 'react';
import type { Transaction } from '../../../domain/entities/transaction';
import { computeLimitUsage } from '../../../domain/usecases/compute-limit-usage';
import { summarizeTransactions } from '../../../domain/usecases/summarize-transactions';
import { formatMoney } from '../../../shared/lib/format';
import { Card } from '../../../shared/ui/Card';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { useLimit } from '../hooks/useLimit';

const MONTH = '2026-04';

export function SpendingLimitCard({ transactions }: { transactions?: Transaction[] }) {
  const query = useLimit(MONTH);
  const importedSpent = useMemo(
    () =>
      transactions?.length
        ? summarizeTransactions(transactions, 'USD').stats.find((stat) => stat.key === 'spending')
            ?.value
        : undefined,
    [transactions],
  );
  const data = query.data;
  const spent = importedSpent ?? data?.spent;
  const isPending = !importedSpent && query.isPending;
  const isError = !importedSpent && query.isError;
  const refetch = query.refetch;

  return (
    <Card className="flex min-h-[84px] flex-col justify-center gap-3" aria-label="Monthly spending limit">
      <h2 className="text-[13px] font-medium text-ink">Monthly Spending Limit</h2>
      {isPending ? (
        <>
          <Skeleton className="h-2.5 w-full rounded-pill" />
          <Skeleton className="h-3 w-2/3" />
        </>
      ) : isError || !spent || !data?.limit ? (
        <div className="flex items-center justify-between text-[11px] text-ink-3">
          <span>Could not load your limit.</span>
          <button type="button" onClick={() => void refetch()} className="text-brand-500">
            Retry
          </button>
        </div>
      ) : (
        <>
          <ProgressBar value={computeLimitUsage(spent, data.limit).ratio} />
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-ink-3">
              <span className="font-medium text-ink">{formatMoney(spent, { decimals: 2 })}</span>
              <span className="ml-1">spent out of</span>
            </p>
            <span className="text-[11px] font-medium text-ink">
              {formatMoney(data.limit, { decimals: 2 })}
            </span>
          </div>
        </>
      )}
    </Card>
  );
}
