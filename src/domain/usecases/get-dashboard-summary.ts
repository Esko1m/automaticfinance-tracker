import type { DashboardSummary } from '../entities/summary';
import type { SummaryRepository } from '../repositories/summary-repository';
import type { CurrencyCode } from '../value-objects/money';

export async function getDashboardSummary(
  repository: SummaryRepository,
  currency: CurrencyCode,
): Promise<DashboardSummary> {
  return repository.get(currency);
}
