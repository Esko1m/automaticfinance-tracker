import type { Transaction } from '../../domain/entities/transaction';
import { IncomeChartCard } from './components/IncomeChartCard';
import { RecentActivitiesCard } from './components/RecentActivitiesCard';
import { SpendingLimitCard } from './components/SpendingLimitCard';
import { StatTilesCard } from './components/StatTilesCard';

export function DashboardPage({ transactions }: { transactions?: Transaction[] }) {
  if (!transactions?.length) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-6 md:px-8 text-center text-[12px] text-ink-3">
        <h2 className="mb-4 text-[18px] font-medium text-ink">Imported Dashboard</h2>
        <p>Import a CSV file first, then your data will appear here in the dashboard view.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-6 md:px-8">
      <div className="dashboard-grid">
        <div style={{ gridArea: 'stats' }}>
          <StatTilesCard transactions={transactions} />
        </div>
        <div style={{ gridArea: 'income' }}>
          <IncomeChartCard transactions={transactions} />
        </div>
        <div style={{ gridArea: 'limit' }}>
          <SpendingLimitCard transactions={transactions} />
        </div>
        <div style={{ gridArea: 'activity' }}>
          <RecentActivitiesCard transactions={transactions} />
        </div>
      </div>
    </div>
  );
}
