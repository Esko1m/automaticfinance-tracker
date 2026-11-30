import type { DashboardSummary } from '../entities/summary';
import type { CurrencyCode } from '../value-objects/money';

export interface SummaryRepository {
  get(currency: CurrencyCode): Promise<DashboardSummary>;
}
