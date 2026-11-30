import { ArrowLeft, FileSpreadsheet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../shared/ui/Button';
import { DashboardPage } from '../dashboard/DashboardPage';
import { useImportedTransactions } from './store/useImportedTransactions';

export default function ImportedDashboardPage() {
  const navigate = useNavigate();
  const { transactions, fileName } = useImportedTransactions();

  return (
    <>
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 pt-6 md:px-8">
        <div>
          <h1 className="text-[18px] font-medium text-ink">Imported Dashboard</h1>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-3">
            <FileSpreadsheet size={12} aria-hidden="true" />
            {transactions.length > 0
              ? `${transactions.length} transactions from ${fileName || 'CSV import'}`
              : 'No CSV imported yet'}
          </p>
        </div>
        <Button variant="soft" size="sm" onClick={() => navigate('/')}>
          <ArrowLeft size={12} aria-hidden="true" />
          Back to import
        </Button>
      </div>

      {transactions.length > 0 ? (
        <DashboardPage transactions={transactions} />
      ) : (
        <div className="mx-auto max-w-[1200px] px-6 pb-6 md:px-8">
          <div className="card-surface p-8 text-center text-[12px] text-ink-3">
            Import a CSV file first, then your data will appear here in the dashboard view.
          </div>
        </div>
      )}
    </>
  );
}
