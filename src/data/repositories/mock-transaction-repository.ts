import type { Transaction } from '../../domain/entities/transaction';
import type {
  TransactionFilters,
  TransactionRepository,
} from '../../domain/repositories/transaction-repository';
import { seedTransactions } from '../mocks/seed';

const transactions = structuredClone(seedTransactions);

export class MockTransactionRepository implements TransactionRepository {
  async list(filters: TransactionFilters = {}): Promise<Transaction[]> {
    const cursor = filters.cursor ? Number(filters.cursor) : 0;
    const limit = filters.limit ?? transactions.length;
    return transactions.slice(cursor, cursor + limit);
  }

  async getById(id: string): Promise<Transaction | undefined> {
    return transactions.find((transaction) => transaction.id === id);
  }

  async update(
    id: string,
    patch: Partial<Pick<Transaction, 'categoryId' | 'status'>>,
  ): Promise<Transaction> {
    const transaction = transactions.find((candidate) => candidate.id === id);
    if (!transaction) throw new Error(`Transaction ${id} not found`);
    Object.assign(transaction, patch);
    return transaction;
  }
}
