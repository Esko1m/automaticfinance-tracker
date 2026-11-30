import { describe, expect, it } from 'vitest';
import { computeLimitUsage } from './compute-limit-usage';

describe('computeLimitUsage', () => {
  it('computes the ratio and remaining amount', () => {
    const usage = computeLimitUsage(
      { amountMinor: 140_000, currency: 'USD' },
      { amountMinor: 550_000, currency: 'USD' },
    );

    expect(usage.ratio).toBeCloseTo(0.2545);
    expect(usage.percent).toBe(25);
    expect(usage.remainingMinor).toBe(410_000);
    expect(usage.level).toBe('ok');
  });

  it('flags warning at 80% and exceeded at 100%', () => {
    expect(
      computeLimitUsage({ amountMinor: 440_000, currency: 'USD' }, { amountMinor: 550_000, currency: 'USD' })
        .level,
    ).toBe('warning');
    expect(
      computeLimitUsage({ amountMinor: 600_000, currency: 'USD' }, { amountMinor: 550_000, currency: 'USD' })
        .level,
    ).toBe('exceeded');
  });

  it('rejects mixed currencies', () => {
    expect(() =>
      computeLimitUsage({ amountMinor: 100, currency: 'USD' }, { amountMinor: 100, currency: 'EUR' }),
    ).toThrow('same currency');
  });
});
