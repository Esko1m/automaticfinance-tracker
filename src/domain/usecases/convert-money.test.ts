import { describe, expect, it } from 'vitest';
import { convertMoney } from './convert-money';

describe('convertMoney', () => {
  it('converts minor units between currencies', () => {
    expect(convertMoney({ amountMinor: 10_000, currency: 'USD' }, 'EUR')).toEqual({
      amountMinor: 9_200,
      currency: 'EUR',
    });
  });

  it('round-trips through USD', () => {
    const original = { amountMinor: 12_345, currency: 'GBP' as const };
    const roundTrip = convertMoney(convertMoney(original, 'USD'), 'GBP');
    expect(Math.abs(roundTrip.amountMinor - original.amountMinor)).toBeLessThanOrEqual(1);
  });

  it('keeps the same currency unchanged', () => {
    expect(convertMoney({ amountMinor: 999, currency: 'INR' }, 'INR')).toEqual({
      amountMinor: 999,
      currency: 'INR',
    });
  });
});
