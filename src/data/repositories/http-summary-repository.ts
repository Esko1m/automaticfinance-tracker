import type { DashboardSummary } from '../../domain/entities/summary';
import type { SummaryRepository } from '../../domain/repositories/summary-repository';
import type { CurrencyCode } from '../../domain/value-objects/money';
import { api } from '../http/client';
import { mapSummary } from '../mappers';

export class HttpSummaryRepository implements SummaryRepository {
  async get(currency: CurrencyCode): Promise<DashboardSummary> {
    return mapSummary(await api.get(`/summary?currency=${currency}`));
  }
}
