import type { Transaction } from '../../domain/entities/transaction';
import type {
  TransactionFilters,
  TransactionRepository,
} from '../../domain/repositories/transaction-repository';
import { api } from '../http/client';
import { mapTransaction, mapTransactions } from '../mappers';

export class HttpTransactionRepository implements TransactionRepository {
  async list(filters: TransactionFilters = {}): Promise<Transaction[]> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== '') params.set(key, String(value));
    }
    const query = params.size ? `?${params.toString()}` : '';
    return mapTransactions(await api.get(`/transactions${query}`));
  }

  async getById(id: string): Promise<Transaction | undefined> {
    try {
      return mapTransaction(await api.get(`/transactions/${id}`));
    } catch {
      return undefined;
    }
  }

  async update(
    id: string,
    patch: Partial<Pick<Transaction, 'categoryId' | 'status'>>,
  ): Promise<Transaction> {
    return mapTransaction(await api.patch(`/transactions/${id}`, patch));
  }
}
