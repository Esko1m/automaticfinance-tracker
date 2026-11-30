import type { Transaction } from '../entities/transaction';
import type {
  TransactionFilters,
  TransactionRepository,
} from '../repositories/transaction-repository';

export async function listTransactions(
  repository: TransactionRepository,
  filters: TransactionFilters = {},
): Promise<Transaction[]> {
  const transactions = await repository.list(filters);
  const search = filters.search?.trim().toLowerCase();
  const status = filters.status;
  const categoryId = filters.categoryId;

  return transactions.filter((transaction) => {
    if (search && !`${transaction.title} ${transaction.reference}`.toLowerCase().includes(search)) {
      return false;
    }
    if (status && status !== 'all' && transaction.status !== status) {
      return false;
    }
    if (categoryId && transaction.categoryId !== categoryId) {
      return false;
    }
    return true;
  });
}
