import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Dialog from '@radix-ui/react-dialog';
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import { Search, X } from 'lucide-react';
import { repositories } from '../../app/di';
import type { Transaction, TransactionStatus } from '../../domain/entities/transaction';
import { cn } from '../../shared/lib/cn';
import { formatDate, formatMoney } from '../../shared/lib/format';
import { Badge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Checkbox } from '../../shared/ui/Checkbox';
import { MerchantIcon } from '../../shared/ui/MerchantIcon';
import { PillInput } from '../../shared/ui/PillInput';
import { Select } from '../../shared/ui/Select';
import { StatusDot } from '../../shared/ui/StatusDot';
import { useRecentTransactions } from '../dashboard/hooks/useRecentTransactions';

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'failed', label: 'Failed' },
];

const categoryOptions = [
  { value: 'all', label: 'All categories' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'travel', label: 'Travel' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'software', label: 'Software' },
];

export default function TransactionsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [detail, setDetail] = useState<Transaction | null>(null);

  const filters = useMemo(
    () => ({ search, status: status as TransactionStatus | 'all', categoryId: category === 'all' ? undefined : category }),
    [search, status, category],
  );
  const { data, isPending, refetch } = useRecentTransactions(filters);

  const updateMany = useMutation({
    mutationFn: (ids: string[]) =>
      Promise.all(ids.map((id) => repositories.transactions.update(id, { status: 'completed' }))),
    onSuccess: () => {
      setSelected([]);
      void queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  const columns = useMemo<ColumnDef<Transaction>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllRowsSelected()
                ? true
                : table.getIsSomeRowsSelected()
                  ? 'indeterminate'
                  : false
            }
            onCheckedChange={(checked) => table.toggleAllRowsSelected(checked === true)}
            aria-label="Select all transactions"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(checked === true)}
            aria-label={`Select ${row.original.reference}`}
          />
        ),
      },
      { accessorKey: 'reference', header: 'Order ID' },
      {
        accessorKey: 'title',
        header: 'Activity',
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => setDetail(row.original)}
            className="flex items-center gap-2 text-left hover:text-brand-500"
          >
            <MerchantIcon name={row.original.merchantIcon} />
            <span>{row.original.title}</span>
            <Badge>{row.original.categorizedBy}</Badge>
          </button>
        ),
      },
      {
        accessorKey: 'amount',
        header: 'Price',
        cell: ({ row }) => formatMoney(row.original.amount, { decimals: 0 }),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusDot status={row.original.status} />,
      },
      {
        accessorKey: 'occurredAt',
        header: 'Date',
        cell: ({ row }) => formatDate(row.original.occurredAt),
      },
    ],
    [],
  );

  const rowSelection = useMemo(
    () => Object.fromEntries(selected.map((id) => [id, true])),
    [selected],
  );

  const table = useReactTable({
    data: data ?? [],
    columns,
    getRowId: (row) => row.id,
    state: { rowSelection },
    onRowSelectionChange: (updater) => {
      const next = typeof updater === 'function' ? updater(rowSelection) : updater;
      setSelected(Object.keys(next).filter((id) => next[id]));
    },
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-6 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-medium text-ink">Transactions</h1>
          <p className="text-[11px] text-ink-3">Review, filter and correct every transaction.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PillInput
            aria-label="Search transactions"
            placeholder="Search"
            className="w-44"
            icon={<Search size={14} />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select value={status} onValueChange={setStatus} options={statusOptions} label="Filter by status" />
          <Select value={category} onValueChange={setCategory} options={categoryOptions} label="Filter by category" />
        </div>
      </div>

      {selected.length > 0 ? (
        <div className="flex items-center gap-3 rounded-inner bg-inset px-3 py-2 text-[12px] text-ink-2">
          <span>{selected.length} selected</span>
          <Button size="sm" variant="dark" onClick={() => updateMany.mutate(selected)}>
            Mark completed
          </Button>
          <Button size="sm" variant="outline" onClick={() => setSelected([])}>
            Clear
          </Button>
        </div>
      ) : null}

      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[12px]">
            <thead className="bg-inset">
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id} className="h-10">
                  {group.headers.map((header) => (
                    <th key={header.id} scope="col" className="px-3 text-left text-[11px] font-medium text-ink-2">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center text-ink-3">Loading…</td>
                </tr>
              ) : data?.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center text-ink-3">
                    No transactions found.{' '}
                    <button type="button" className="text-brand-500" onClick={() => void refetch()}>
                      Refresh
                    </button>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className={cn(
                      'h-11 border-t border-border-soft hover:bg-inset/60',
                      row.getIsSelected() && 'bg-inset',
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-3">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog.Root open={detail !== null} onOpenChange={(open) => !open && setDetail(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30" />
          <Dialog.Content className="fixed right-0 top-0 z-50 h-full w-[min(92vw,380px)] overflow-y-auto bg-card p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <Dialog.Title className="text-[18px] font-medium text-ink">Transaction details</Dialog.Title>
              <Dialog.Close aria-label="Close details" className="text-ink-3 hover:text-ink">
                <X size={16} />
              </Dialog.Close>
            </div>
            {detail ? (
              <dl className="flex flex-col gap-4 text-[12px]">
                <div className="flex items-center gap-2">
                  <MerchantIcon name={detail.merchantIcon} />
                  <Dialog.Description className="text-ink">{detail.title}</Dialog.Description>
                </div>
                {[
                  ['Order ID', detail.reference],
                  ['Amount', formatMoney(detail.amount, { decimals: 2 })],
                  ['Status', detail.status.replace('_', ' ')],
                  ['Source', detail.source.replace('_', ' ')],
                  ['Categorized by', detail.categorizedBy],
                  ['Date', formatDate(detail.occurredAt)],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-3">
                    <dt className="text-ink-3">{label}</dt>
                    <dd className="font-medium capitalize text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
