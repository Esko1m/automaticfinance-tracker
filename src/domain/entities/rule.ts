export interface Rule {
  id: string;
  name: string;
  merchantMatch: string;
  categoryId: string;
  enabled: boolean;
}

export interface RecurringPayment {
  id: string;
  title: string;
  amountMinor: number;
  currency: string;
  cadence: 'monthly' | 'weekly' | 'yearly';
  nextOccurrence: string;
}
