import { describe, expect, it } from 'vitest';
import { categorizeTransaction } from './categorize-transaction';

const rules = [
  { id: 'r1', name: 'App stores', merchantMatch: 'app', categoryId: 'shopping', enabled: true },
  { id: 'r2', name: 'Old rule', merchantMatch: 'hotel', categoryId: 'travel', enabled: false },
];

describe('categorizeTransaction', () => {
  it('prefers enabled user rules', () => {
    expect(categorizeTransaction({ title: 'Mobile App Purchase', rules })).toEqual({
      categoryId: 'shopping',
      categorizedBy: 'rule',
    });
  });

  it('ignores disabled rules and falls back to the AI classifier', () => {
    expect(categorizeTransaction({ title: 'Hotel Booking', rules })).toEqual({
      categoryId: 'uncategorized',
      categorizedBy: 'ai',
    });
  });

  it('uses the merchant dictionary before the AI fallback', () => {
    expect(
      categorizeTransaction({
        title: 'Corner Coffee',
        rules,
        merchantDictionary: { coffee: 'groceries' },
      }),
    ).toEqual({ categoryId: 'groceries', categorizedBy: 'rule' });
  });
});
