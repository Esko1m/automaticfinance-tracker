import { describe, expect, it } from 'vitest';
import type { Transaction } from '../entities/transaction';
import { summarizeTransactions } from './summarize-transactions';

const transaction = (
  id: string,
  direction: 'in' | 'out',
  amountMinor: number,
  occurredAt: string,
): Transaction => ({
  id,
  reference: id,
  title: id,
  categoryId: 'shopping',
  amount: { amountMinor, currency: 'USD' },
  direction,
  status: 'completed',
  occurredAt,
  source: 'csv',
  categorizedBy: 'ai',
});

describe('summarizeTransactions', () => {
  it('builds the dashboard summary from imported transactions', () => {
    const summary = summarizeTransactions(
      [
        transaction('t1', 'in', 100000, '2026-11-01T10:00:00.000Z'),
        transaction('t2', 'out', 20000, '2026-11-02T10:00:00.000Z'),
        transaction('t3', 'out', 5000, '2026-10-02T10:00:00.000Z'),
      ],
      'USD',
    );

    expect(summary.totalBalance).toEqual({ amountMinor: 75000, currency: 'USD' });
    expect(summary.monthly.map((point) => point.month)).toEqual(['Oct', 'Nov']);
    expect(summary.stats.find((stat) => stat.key === 'spending')?.value.amountMinor).toBe(25000);
  });
});
