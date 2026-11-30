import type { Money } from '../value-objects/money';

export type TransactionStatus = 'completed' | 'pending' | 'in_progress' | 'failed';

export type TransactionSource = 'bank_sync' | 'csv' | 'email' | 'receipt_ocr' | 'manual';

export type CategorizedBy = 'rule' | 'ai' | 'user';

export interface Transaction {
  id: string;
  reference: string;
  title: string;
  merchantIcon?: string;
  categoryId: string;
  amount: Money;
  direction: 'in' | 'out';
  status: TransactionStatus;
  occurredAt: string;
  source: TransactionSource;
  categorizedBy: CategorizedBy;
}
