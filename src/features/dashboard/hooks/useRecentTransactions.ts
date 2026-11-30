import { useQuery } from '@tanstack/react-query';
import { repositories } from '../../../app/di';
import type { TransactionFilters } from '../../../domain/repositories/transaction-repository';
import { listTransactions } from '../../../domain/usecases/list-transactions';

export function useRecentTransactions(filters: TransactionFilters = {}) {
  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => listTransactions(repositories.transactions, filters),
  });
}
