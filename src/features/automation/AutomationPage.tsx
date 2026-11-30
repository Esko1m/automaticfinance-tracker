import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trash2, Upload } from 'lucide-react';
import { z } from 'zod';
import { repositories } from '../../app/di';
import { formatMoney } from '../../shared/lib/format';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { ImportedActivitiesCard } from './components/ImportedActivitiesCard';
import { useImportedTransactions } from './store/useImportedTransactions';

const ruleSchema = z.object({
  name: z.string().min(2, 'Give the rule a name'),
  merchantMatch: z.string().min(2, 'Enter a merchant keyword'),
  categoryId: z.string().min(1),
});

type RuleForm = z.infer<typeof ruleSchema>;

export default function AutomationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [fileName, setFileName] = useState('');
  const [importResult, setImportResult] = useState('');
  const {
    transactions: importedTransactions,
    fileName: importedFileName,
    setImported,
  } = useImportedTransactions();
  const { data: rules } = useQuery({
    queryKey: ['rules'],
    queryFn: () => repositories.automation.listRules(),
  });
  const { data: recurring } = useQuery({
    queryKey: ['recurring'],
    queryFn: () => repositories.automation.listRecurring(),
  });

  const { register, handleSubmit, reset, formState } = useForm<RuleForm>({
    resolver: zodResolver(ruleSchema),
    defaultValues: { name: '', merchantMatch: '', categoryId: 'shopping' },
  });

  const createRule = useMutation({
    mutationFn: (input: RuleForm) => repositories.automation.createRule({ ...input, enabled: true }),
    onSuccess: () => {
      reset();
      void queryClient.invalidateQueries({ queryKey: ['rules'] });
    },
  });
  const deleteRule = useMutation({
    mutationFn: (id: string) => repositories.automation.deleteRule(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['rules'] }),
  });
  const importCsv = useMutation({
    mutationFn: (file: File) => repositories.automation.importCsv(file),
    onSuccess: (result) => {
      setImported(result.transactions, fileName);
      setImportResult(
        result.imported === 0
          ? 'No transactions found in this CSV.'
          : `${result.imported} transactions imported.`,
      );
      if (result.transactions.length > 0) navigate('/imported-dashboard');
    },
    onError: (error) => setImportResult(error instanceof Error ? error.message : 'Import failed'),
  });

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-6 md:px-8">
      <div>
        <h1 className="text-[18px] font-medium text-ink">Automation</h1>
        <p className="text-[11px] text-ink-3">Ingest, categorize and review recurring payments.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card aria-label="Categorization rules">
          <h2 className="mb-3 text-[13px] font-medium text-ink">Categorization rules</h2>
          <ul className="mb-4 flex flex-col gap-2">
            {rules?.map((rule) => (
              <li key={rule.id} className="flex items-center justify-between gap-2 rounded-inner bg-inset p-3 text-[12px]">
                <span>
                  <span className="font-medium text-ink">{rule.name}</span>
                  <span className="ml-2 text-ink-3">{rule.merchantMatch} → {rule.categoryId}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Delete ${rule.name}`}
                  className="text-ink-3 hover:text-danger"
                  onClick={() => deleteRule.mutate(rule.id)}
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
          <form className="flex flex-col gap-2" onSubmit={handleSubmit((values) => createRule.mutate(values))}>
            <input
              aria-label="Rule name"
              placeholder="Rule name"
              className="h-9 rounded-inner border border-border px-3 text-[12px]"
              {...register('name')}
            />
            <input
              aria-label="Merchant keyword"
              placeholder="Merchant keyword"
              className="h-9 rounded-inner border border-border px-3 text-[12px]"
              {...register('merchantMatch')}
            />
            <select
              aria-label="Category"
              className="h-9 rounded-inner border border-border px-3 text-[12px]"
              {...register('categoryId')}
            >
              <option value="shopping">Shopping</option>
              <option value="travel">Travel</option>
              <option value="groceries">Groceries</option>
              <option value="software">Software</option>
            </select>
            {formState.errors.name ? (
              <p className="text-[11px] text-danger">{formState.errors.name.message}</p>
            ) : null}
            <Button type="submit" size="sm" className="self-start" disabled={createRule.isPending}>
              Add rule
            </Button>
          </form>
        </Card>

        <div className="flex flex-col gap-4">
          <Card aria-label="Recurring review">
            <h2 className="mb-3 text-[13px] font-medium text-ink">Recurring payments</h2>
            <ul className="flex flex-col gap-2">
              {recurring?.map((payment) => (
                <li key={payment.id} className="flex items-center justify-between gap-2 rounded-inner bg-inset p-3 text-[12px]">
                  <span className="font-medium text-ink">{payment.title}</span>
                  <span className="text-ink-2">
                    {formatMoney({ amountMinor: payment.amountMinor, currency: 'USD' }, { decimals: 0 })} / {payment.cadence}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card aria-label="CSV import">
            <h2 className="mb-3 text-[13px] font-medium text-ink">Import transactions</h2>
            <form
              className="flex flex-wrap items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const input = event.currentTarget.elements.namedItem('csv') as HTMLInputElement;
                const file = input.files?.[0];
                if (file) importCsv.mutate(file);
              }}
            >
              <input
                type="file"
                name="csv"
                accept=".csv,text/csv"
                aria-label="CSV file"
                onChange={(event) => setFileName(event.target.files?.[0]?.name ?? '')}
                className="max-w-[220px] text-[11px] text-ink-2"
              />
              <Button type="submit" size="sm" variant="outline" disabled={importCsv.isPending}>
                <Upload size={12} aria-hidden="true" />
                Import
              </Button>
            </form>
            {fileName ? <p className="mt-2 text-[11px] text-ink-3">{fileName}</p> : null}
            {importResult ? <p className="mt-1 text-[11px] text-success">{importResult}</p> : null}
          </Card>
        </div>
      </div>

      {importedTransactions.length > 0 ? (
        <Card padding="lg" aria-label="Imported activities">
          <div className="mb-3 flex justify-end">
            <Button size="sm" onClick={() => navigate('/imported-dashboard')}>
              Open dashboard
            </Button>
          </div>
          <ImportedActivitiesCard
            transactions={importedTransactions}
            onChange={(next) => setImported(next, importedFileName)}
            fileName={importedFileName}
          />
        </Card>
      ) : null}
    </div>
  );
}
