import { toMinor, type CurrencyCode, type Money } from '../../domain/value-objects/money';

export function money(amount: number, currency: CurrencyCode): Money {
  return toMinor(amount, currency);
}
