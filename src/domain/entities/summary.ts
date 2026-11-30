import type { Money } from '../value-objects/money';

export interface StatMetric {
  key: 'earnings' | 'spending' | 'income' | 'revenue';
  value: Money;
  deltaPct: number;
}

export interface MonthlyPoint {
  month: string;
  profitMinor: number;
  lossMinor: number;
}

export interface DashboardSummary {
  totalBalance: Money;
  balanceDeltaPct: number;
  stats: StatMetric[];
  monthly: MonthlyPoint[];
}
