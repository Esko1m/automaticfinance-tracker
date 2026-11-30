import type { RecurringPayment } from '../entities/rule';
import type { Transaction } from '../entities/transaction';

const DAY_MS = 86_400_000;

export function detectRecurring(transactions: Transaction[]): RecurringPayment[] {
  const groups = new Map<string, Transaction[]>();

  for (const transaction of transactions) {
    const key = transaction.title.trim().toLowerCase();
    const group = groups.get(key) ?? [];
    group.push(transaction);
    groups.set(key, group);
  }

  const result: RecurringPayment[] = [];
  for (const [key, group] of groups) {
    if (group.length < 2) continue;

    const sorted = [...group].sort((a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt));
    const gaps = sorted.slice(1).map((transaction, index) =>
      Math.round((Date.parse(transaction.occurredAt) - Date.parse(sorted[index].occurredAt)) / DAY_MS),
    );
    const average = Math.round(gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length);
    const cadence: RecurringPayment['cadence'] =
      average <= 10 ? 'weekly' : average >= 300 ? 'yearly' : 'monthly';
    const last = sorted[sorted.length - 1];

    result.push({
      id: `recurring-${key.replace(/\s+/g, '-')}`,
      title: last.title,
      amountMinor: last.amount.amountMinor,
      currency: last.amount.currency,
      cadence,
      nextOccurrence: new Date(Date.parse(last.occurredAt) + average * DAY_MS).toISOString(),
    });
  }

  return result;
}
