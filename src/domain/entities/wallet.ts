import type { CurrencyCode, Money } from '../value-objects/money';

export interface Wallet {
  id: string;
  name: string;
  currency: CurrencyCode;
  balance: Money;
  monthlyLimit: Money;
  status: 'active' | 'inactive';
}
