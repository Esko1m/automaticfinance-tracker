import type { DashboardSummary, StatMetric } from '../entities/summary';
import type { Transaction } from '../entities/transaction';
import type { CurrencyCode } from '../value-objects/money';
import { convertMoney } from './convert-money';

export function summarizeTransactions(
  transactions: Transaction[],
  currency: CurrencyCode,
): DashboardSummary {
  let incomeMinor = 0;
  let spendingMinor = 0;
  const monthly = new Map<string, { order: number; label: string; profit: number; loss: number }>();

  for (const transaction of transactions) {
    const amount = convertMoney(transaction.amount, currency);
    const date = new Date(transaction.occurredAt);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const point = monthly.get(key) ?? {
      order: date.getFullYear() * 12 + date.getMonth(),
      label: date.toLocaleString('en-US', { month: 'short' }),
      profit: 0,
      loss: 0,
    };

    if (transaction.direction === 'in') {
      incomeMinor += amount.amountMinor;
      point.profit += amount.amountMinor;
    } else {
      spendingMinor += amount.amountMinor;
      point.loss += amount.amountMinor;
    }
    monthly.set(key, point);
  }

  const netMinor = incomeMinor - spendingMinor;
  const rawDelta = ((netMinor / Math.max(incomeMinor, 1)) * 1000) / 10;
  const balanceDeltaPct = Math.max(-99.9, Math.min(99.9, rawDelta));
  const stats: StatMetric[] = [
    { key: 'earnings', value: { amountMinor: netMinor, currency }, deltaPct: balanceDeltaPct },
    { key: 'spending', value: { amountMinor: spendingMinor, currency }, deltaPct: 0 },
    { key: 'income', value: { amountMinor: incomeMinor, currency }, deltaPct: balanceDeltaPct },
    { key: 'revenue', value: { amountMinor: incomeMinor, currency }, deltaPct: balanceDeltaPct },
  ];

  return {
    totalBalance: { amountMinor: netMinor, currency },
    balanceDeltaPct,
    stats,
    monthly: [...monthly.values()]
      .sort((a, b) => a.order - b.order)
      .map(({ label, profit, loss }) => ({ month: label, profitMinor: profit, lossMinor: loss })),
  };
}
