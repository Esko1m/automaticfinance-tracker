import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
} from '@tanstack/react-table';
import { MoreHorizontal, Search, SlidersHorizontal } from 'lucide-react';
import { repositories } from '../../../app/di';
import type { Transaction, TransactionStatus } from '../../../domain/entities/transaction';
import { cn } from '../../../shared/lib/cn';
import { formatDate, formatMoney } from '../../../shared/lib/format';
import { Badge } from '../../../shared/ui/Badge';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { Menu } from '../../../shared/ui/Menu';
import { MerchantIcon } from '../../../shared/ui/MerchantIcon';
import { PillInput } from '../../../shared/ui/PillInput';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { StatusDot } from '../../../shared/ui/StatusDot';
import { useRecentTransactions } from '../hooks/useRecentTransactions';
import { useDashboardUi } from '../hooks/useDashboardUi';

interface RecentActivitiesCardProps {
  transactions?: Transaction[];
  onTransactionsChange?: (transactions: Transaction[]) => void;
}

const statusOptions: { label: string; value: TransactionStatus | 'all' }[] = [
  { label: 'All statuses', value: 'all' },
  { label: 'Completed', value: 'completed' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Failed', value: 'failed' },
];

export function RecentActivitiesCard({
  transactions: importedTransactions,
  onTransactionsChange,
}: RecentActivitiesCardProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const search = useDashboardUi((state) => state.search);
  const setSearch = useDashboardUi((state) => state.setSearch);
  const statusFilter = useDashboardUi((state) => state.statusFilter);
  const setStatusFilter = useDashboardUi((state) => state.setStatusFilter);
  const selectedIds = useDashboardUi((state) => state.selectedTransactionIds);
  const setSelected = useDashboardUi((state) => state.setSelected);

  const filters = useMemo(() => ({ search, status: statusFilter }), [search, statusFilter]);
  const {
    data: queriedTransactions,
    isPending: isQueryPending,
    isError: isQueryError,
    refetch,
  } = useRecentTransactions(filters);
  const isPending = !importedTransactions && isQueryPending;
  const isError = !importedTransactions && isQueryError;

  const updateTransaction = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TransactionStatus }) =>
      repositories.transactions.update(id, { status }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['transactions'] }),
  });

  const rows = useMemo(() => {
    if (importedTransactions) {
      const query = search.trim().toLowerCase();
      return importedTransactions.filter((transaction) => {
        const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;
        const matchesQuery =
          !query ||
          transaction.title.toLowerCase().includes(query) ||
          transaction.reference.toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
      });
    }
    return queriedTransactions ?? [];
  }, [importedTransactions, queriedTransactions, search, statusFilter]);

  const changeStatus = useCallback(
    (id: string, status: TransactionStatus) => {
      if (importedTransactions && onTransactionsChange) {
        onTransactionsChange(
          importedTransactions.map((transaction) =>
            transaction.id === id ? { ...transaction, status } : transaction,
          ),
        );
        return;
      }
      updateTransaction.mutate({ id, status });
    },
    [importedTransactions, onTransactionsChange, updateTransaction],
  );

  const rowSelection = useMemo<RowSelectionState>(
    () => Object.fromEntries(selectedIds.map((id) => [id, true])),
    [selectedIds],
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
            aria-label="Select all activities"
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
                label: 'View details',
                onSelect: () => navigate(`/transactions?transaction=${row.original.id}`),
              },
              {
                label: 'Mark completed',
                onSelect: () => changeStatus(row.original.id, 'completed'),
              },
            ]}
          />
        ),
      },
    ],
    [changeStatus, navigate],
  );

  const table = useReactTable({
    data: rows,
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
    <section className="flex min-h-0 flex-col gap-3" aria-label="Recent activities">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-medium text-ink">Recent Activities</h2>
        <div className="flex items-center gap-2">
          <PillInput
            aria-label="Search activities"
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

      <div className="min-h-0 flex-1 overflow-x-auto rounded-inner border border-border-soft bg-card">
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
            {isPending
              ? [0, 1, 2, 3, 4].map((index) => (
                  <tr key={index} className="h-11">
                    <td colSpan={columns.length} className="px-4">
                      <Skeleton className="h-5 w-full" />
                    </td>
                  </tr>
                ))
              : isError
                ? (
                    <tr className="h-11">
                      <td colSpan={columns.length} className="px-4 text-[12px] text-ink-3">
                        Activities unavailable.{' '}
                        <button type="button" className="text-brand-500" onClick={() => void refetch()}>
                          Retry
                        </button>
                      </td>
                    </tr>
                  )
                : table.getRowModel().rows.length === 0
                  ? (
                      <tr className="h-11">
                        <td colSpan={columns.length} className="px-4 text-[12px] text-ink-3">
                          No activities match your filters.
                        </td>
                      </tr>
                    )
                  : table.getRowModel().rows.map((row) => (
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
                    ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
