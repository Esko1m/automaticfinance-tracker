import type { Transaction, TransactionStatus } from '../entities/transaction';

export interface TransactionFilters {
  search?: string;
  status?: TransactionStatus | 'all';
  categoryId?: string;
  cursor?: string;
  limit?: number;
}

export interface TransactionRepository {
  list(filters?: TransactionFilters): Promise<Transaction[]>;
  getById(id: string): Promise<Transaction | undefined>;
  update(
    id: string,
    patch: Partial<Pick<Transaction, 'categoryId' | 'status'>>,
  ): Promise<Transaction>;
}
