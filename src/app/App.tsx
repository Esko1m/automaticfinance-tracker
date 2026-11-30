import { Repeat2 } from 'lucide-react';
import { Route, Routes, useLocation } from 'react-router-dom';
import AutomationPage from '../features/automation/AutomationPage';
import ImportedDashboardPage from '../features/automation/ImportedDashboardPage';

export function App() {
  const { pathname } = useLocation();
  const pageLabel = pathname === '/imported-dashboard' ? 'Imported Dashboard' : 'Automation';

  return (
    <div className="min-h-screen bg-page">
      <header className="border-b border-border-soft bg-card">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-6 py-3 md:px-8">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-brand-gradient text-white">
              <Repeat2 size={14} aria-hidden="true" />
            </span>
            <span className="text-[14px] font-medium text-ink">Expense Tracker</span>
          </div>
          <span className="rounded-pill bg-inset px-3 py-1.5 text-[12px] text-ink-2">
            {pageLabel}
          </span>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<AutomationPage />} />
          <Route path="/automation" element={<AutomationPage />} />
          <Route path="/imported-dashboard" element={<ImportedDashboardPage />} />
          <Route path="*" element={<AutomationPage />} />
        </Routes>
      </main>
    </div>
  );
}
