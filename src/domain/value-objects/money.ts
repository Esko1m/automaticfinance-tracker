export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';

export interface Money {
  amountMinor: number;
  currency: CurrencyCode;
}

export function toMinor(amount: number, currency: CurrencyCode): Money {
  return { amountMinor: Math.round(amount * 100), currency };
}

export function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new Error(`Cannot add ${a.currency} to ${b.currency}`);
  }
  return { amountMinor: a.amountMinor + b.amountMinor, currency: a.currency };
}

export function subtractMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new Error(`Cannot subtract ${b.currency} from ${a.currency}`);
  }
  return { amountMinor: a.amountMinor - b.amountMinor, currency: a.currency };
}

export function isSameCurrency(a: Money, b: Money): boolean {
  return a.currency === b.currency;
}
