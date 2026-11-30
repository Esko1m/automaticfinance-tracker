import type { Money } from '../value-objects/money';

export interface SpendingLimit {
  spent: Money;
  limit: Money;
}

export interface Budget {
  id: string;
  categoryId: string;
  spent: Money;
  limit: Money;
}
