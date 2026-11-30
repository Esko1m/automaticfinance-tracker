import type { CurrencyCode, Money } from '../value-objects/money';

const USD_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.5,
};

export function convertMoney(amount: Money, target: CurrencyCode): Money {
  const usdMinor = amount.amountMinor / USD_RATES[amount.currency];
  return {
    amountMinor: Math.round(usdMinor * USD_RATES[target]),
    currency: target,
  };
}
