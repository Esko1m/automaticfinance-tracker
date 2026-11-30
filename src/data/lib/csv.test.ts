import { describe, expect, it } from 'vitest';
import { parseCsvTransactions } from './csv';

describe('parseCsvTransactions', () => {
  it('maps CSV columns into domain transactions', () => {
    const csv = [
      'Reference,Activity,Amount,Status,Date',
      'INV_000101,"Coffee, Shop",$12.50,pending,2026-11-20',
      'INV_000102,Salary,2500,completed,2026-11-21',
    ].join('\n');

    const result = parseCsvTransactions(csv);

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      reference: 'INV_000101',
      title: 'Coffee, Shop',
      amount: { amountMinor: 1250, currency: 'USD' },
      status: 'pending',
      direction: 'out',
      source: 'csv',
    });
    expect(result[1]).toMatchObject({
      reference: 'INV_000102',
      title: 'Salary',
      amount: { amountMinor: 250000, currency: 'USD' },
      status: 'completed',
    });
  });

  it('reads direction and currency columns', () => {
    const csv = [
      'Reference,Activity,Amount,Direction,Currency,Date',
      'INV_000103,Refund,"1,200.75",credit,eur,2026-11-22',
    ].join('\n');

    expect(parseCsvTransactions(csv)[0]).toMatchObject({
      direction: 'in',
      amount: { amountMinor: 120075, currency: 'EUR' },
    });
  });

  it('returns an empty list for header-only CSV', () => {
    expect(parseCsvTransactions('Reference,Activity,Amount')).toEqual([]);
  });
});
