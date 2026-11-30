import { isSameCurrency, type Money } from '../value-objects/money';

export type LimitLevel = 'ok' | 'warning' | 'exceeded';

export interface LimitUsage {
  ratio: number;
  percent: number;
  remainingMinor: number;
  level: LimitLevel;
}

export function computeLimitUsage(spent: Money, limit: Money): LimitUsage {
  if (!isSameCurrency(spent, limit)) {
    throw new Error('Spending and limit must use the same currency');
  }

  const limitMinor = limit.amountMinor;
  const ratio = limitMinor > 0 ? spent.amountMinor / limitMinor : spent.amountMinor > 0 ? 1 : 0;

  return {
    ratio,
    percent: Math.round(ratio * 100),
    remainingMinor: Math.max(0, limitMinor - spent.amountMinor),
    level: ratio >= 1 ? 'exceeded' : ratio >= 0.8 ? 'warning' : 'ok',
  };
}
