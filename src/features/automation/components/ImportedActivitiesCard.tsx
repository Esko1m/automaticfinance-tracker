import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
} from '@tanstack/react-table';
import { MoreHorizontal, Search, SlidersHorizontal } from 'lucide-react';
import type { Transaction, TransactionStatus } from '../../../domain/entities/transaction';
import { cn } from '../../../shared/lib/cn';
import { formatDate, formatMoney } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { Menu } from '../../../shared/ui/Menu';
import { MerchantIcon } from '../../../shared/ui/MerchantIcon';
import { PillInput } from '../../../shared/ui/PillInput';
import { StatusDot } from '../../../shared/ui/StatusDot';

const statusOptions: { label: string; value: TransactionStatus | 'all' }[] = [
  { label: 'All statuses', value: 'all' },
  { label: 'Completed', value: 'completed' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Failed', value: 'failed' },
];

interface ImportedActivitiesCardProps {
  transactions: Transaction[];
  onChange: (transactions: Transaction[]) => void;
  fileName?: string;
}

export function ImportedActivitiesCard({
  transactions,
  onChange,
  fileName,
}: ImportedActivitiesCardProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedIds(transactions[0] ? [transactions[0].id] : []);
  }, [transactions]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions.filter((transaction) => {
      const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;
      const matchesQuery =
        !query ||
        transaction.title.toLowerCase().includes(query) ||
        transaction.reference.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [transactions, search, statusFilter]);

  const rowSelection = useMemo<RowSelectionState>(
    () => Object.fromEntries(selectedIds.map((id) => [id, true])),
    [selectedIds],
  );

  const updateStatus = useCallback(
    (id: string, status: TransactionStatus) => {
      onChange(
        transactions.map((transaction) =>
          transaction.id === id ? { ...transaction, status } : transaction,
        ),
      );
    },
    [transactions, onChange],
  );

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
            aria-label="Select all imported activities"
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
      {
        accessorKey: 'reference',
        header: 'Order ID',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-ink-2">{row.original.reference}</span>
        ),
      },
      {
        accessorKey: 'title',
        header: 'Activity',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <MerchantIcon name={row.original.merchantIcon} />
            <span className="whitespace-nowrap font-medium text-ink">{row.original.title}</span>
            {row.original.categorizedBy !== 'user' ? (
              <Badge className="bg-brand-500/10 text-brand-500">Auto</Badge>
            ) : null}
          </div>
        ),
      },
      {
        accessorKey: 'amount',
        header: 'Price',
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-medium text-ink">
            {formatMoney(row.original.amount, { decimals: 0 })}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusDot status={row.original.status} />,
      },
      {
        accessorKey: 'occurredAt',
        header: 'Date',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-ink-2">{formatDate(row.original.occurredAt)}</span>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <Menu
            trigger={
              <button
                type="button"
                aria-label={`Actions for ${row.original.reference}`}
                className="text-ink-3 hover:text-ink"
              >
                <MoreHorizontal size={16} />
              </button>
            }
            items={[
              {
                label: 'Mark completed',
                onSelect: () => updateStatus(row.original.id, 'completed'),
              },
              {
                label: 'Mark pending',
                onSelect: () => updateStatus(row.original.id, 'pending'),
              },
            ]}
          />
        ),
      },
    ],
    [updateStatus],
  );

  const table = useReactTable({
    data: filtered,
    columns,
    getRowId: (row) => row.id,
    state: { rowSelection },
    onRowSelectionChange: (updater) => {
      const next = typeof updater === 'function' ? updater(rowSelection) : updater;
      setSelectedIds(Object.keys(next).filter((id) => next[id]));
    },
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <section className="flex flex-col gap-3" aria-label="Imported activities table">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-[18px] font-medium text-ink">Recent Activities</h2>
          {fileName ? (
            <span className="rounded-pill bg-inset px-2 py-1 text-[11px] text-ink-3">
              {fileName}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <PillInput
            aria-label="Search imported activities"
            placeholder="Search"
            className="w-[150px]"
            icon={<Search size={14} />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Menu
            trigger={
              <button
                type="button"
                className="inline-flex h-9 items-center gap-2 rounded-pill border border-border bg-card px-3 text-[12px] text-ink"
              >
                Filter
                <SlidersHorizontal size={14} aria-hidden="true" />
              </button>
            }
            items={statusOptions.map((option) => ({
              label: option.label,
              onSelect: () => setStatusFilter(option.value),
            }))}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-inner border border-border-soft bg-card">
        <table className="w-full min-w-[760px] border-collapse text-[12px]">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="h-10 bg-inset">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    className="px-3 text-left text-[11px] font-medium text-ink-2 first:pl-4"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr className="h-11">
                <td colSpan={columns.length} className="px-4 text-[12px] text-ink-3">
                  No activities match your filters.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={cn(
                    'h-11 border-t border-border-soft transition-colors hover:bg-inset/60',
                    row.getIsSelected() && 'bg-inset',
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-3 first:pl-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
