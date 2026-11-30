import { useQuery } from '@tanstack/react-query';
import { getDashboardSummary } from '../../../domain/usecases/get-dashboard-summary';
import type { CurrencyCode } from '../../../domain/value-objects/money';
import { repositories } from '../../../app/di';

export function useDashboardSummary(currency: CurrencyCode) {
  return useQuery({
    queryKey: ['summary', currency],
    queryFn: () => getDashboardSummary(repositories.summary, currency),
    staleTime: 60_000,
  });
}
