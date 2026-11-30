import type { DashboardSummary } from '../../domain/entities/summary';
import type { SummaryRepository } from '../../domain/repositories/summary-repository';
import type { CurrencyCode } from '../../domain/value-objects/money';
import { convertMoney } from '../../domain/usecases/convert-money';
import { seedSummary } from '../mocks/seed';

export class MockSummaryRepository implements SummaryRepository {
  async get(currency: CurrencyCode): Promise<DashboardSummary> {
    if (currency === 'USD') return structuredClone(seedSummary);

    return {
      ...structuredClone(seedSummary),
      totalBalance: convertMoney(seedSummary.totalBalance, currency),
      stats: seedSummary.stats.map((stat) => ({ ...stat, value: convertMoney(stat.value, currency) })),
    };
  }
}
