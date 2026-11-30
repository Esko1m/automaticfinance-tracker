import { computeLimitUsage } from '../../domain/usecases/compute-limit-usage';
import { toMinor } from '../../domain/value-objects/money';
import { formatMoney } from '../../shared/lib/format';
import { Card } from '../../shared/ui/Card';
import { MerchantIcon } from '../../shared/ui/MerchantIcon';
import { ProgressBar } from '../../shared/ui/ProgressBar';

const budgets = [
  { id: 'shopping', label: 'Shopping', icon: 'shopping', spent: 420, limit: 800 },
  { id: 'travel', label: 'Travel', icon: 'travel', spent: 610, limit: 750 },
  { id: 'groceries', label: 'Groceries', icon: 'groceries', spent: 280, limit: 500 },
  { id: 'software', label: 'Software', icon: 'software', spent: 90, limit: 200 },
];

export default function BudgetsPage() {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-6 md:px-8">
      <div>
        <h1 className="text-[18px] font-medium text-ink">Budgets</h1>
        <p className="text-[11px] text-ink-3">Category spending against this month's limits.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {budgets.map((budget) => {
          const spent = toMinor(budget.spent, 'USD');
          const limit = toMinor(budget.limit, 'USD');
          const usage = computeLimitUsage(spent, limit);

          return (
            <Card key={budget.id} aria-label={`${budget.label} budget`}>
              <div className="mb-3 flex items-center gap-2">
                <MerchantIcon name={budget.icon} />
                <h2 className="text-[13px] font-medium text-ink">{budget.label}</h2>
                <span className="ml-auto text-[11px] text-ink-3">{usage.percent}%</span>
              </div>
              <ProgressBar value={usage.ratio} />
              <p className="mt-2 text-[11px] text-ink-3">
                <span className="font-medium text-ink">{formatMoney(spent, { decimals: 0 })}</span> of{' '}
                {formatMoney(limit, { decimals: 0 })} spent
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
