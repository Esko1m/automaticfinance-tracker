import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Transaction } from '../../../domain/entities/transaction';
import { summarizeTransactions } from '../../../domain/usecases/summarize-transactions';
import { formatAxisTick, formatMoney } from '../../../shared/lib/format';
import { Card } from '../../../shared/ui/Card';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { useDashboardSummary } from '../hooks/useDashboardSummary';
import { useDashboardUi } from '../hooks/useDashboardUi';

interface ChartDatum {
  month: string;
  loss: number;
  profit: number;
  lossMinor: number;
  profitMinor: number;
}

interface SegmentProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  position: 'top' | 'bottom';
}

function RoundedSegment({ x = 0, y = 0, width = 0, height = 0, fill, position }: SegmentProps) {
  const inset = 1.5;
  const py = position === 'top' ? y + inset : y;
  const ph = Math.max(0, height - inset);
  const radius = Math.min(6, ph / 2, width / 2);

  if (ph <= 0 || width <= 0) return <></>;

  const path =
    position === 'top'
      ? `M ${x},${py + radius} Q ${x},${py} ${x + radius},${py} L ${x + width - radius},${py} Q ${x + width},${py} ${x + width},${py + radius} L ${x + width},${py + ph} L ${x},${py + ph} Z`
      : `M ${x},${py} L ${x + width},${py} L ${x + width},${py + ph - radius} Q ${x + width},${py + ph} ${x + width - radius},${py + ph} L ${x + radius},${py + ph} Q ${x},${py + ph} ${x},${py + ph - radius} Z`;

  return <path d={path} fill={fill} />;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { payload: ChartDatum }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-inner border border-border-soft bg-card px-3 py-2 text-[11px] shadow-lg">
      <p className="mb-1 font-medium text-ink">{label}</p>
      <p className="text-ink-2">
        Profit: {formatMoney({ amountMinor: point.profitMinor, currency: 'USD' }, { decimals: 0 })}
      </p>
      <p className="text-ink-2">
        Loss: {formatMoney({ amountMinor: point.lossMinor, currency: 'USD' }, { decimals: 0 })}
      </p>
    </div>
  );
}

export function IncomeChartCard({ transactions }: { transactions?: Transaction[] }) {
  const currency = useDashboardUi((state) => state.currency);
  const query = useDashboardSummary(currency);
  const importedSummary = useMemo(
    () => (transactions?.length ? summarizeTransactions(transactions, currency) : undefined),
    [transactions, currency],
  );
  const data = importedSummary ?? query.data;
  const isPending = !importedSummary && query.isPending;
  const isError = !importedSummary && query.isError;
  const refetch = query.refetch;

  const chartData = useMemo<ChartDatum[]>(
    () =>
      (data?.monthly ?? []).map((point) => ({
        month: point.month,
        loss: point.lossMinor / 100_000,
        profit: point.profitMinor / 100_000,
        lossMinor: point.lossMinor,
        profitMinor: point.profitMinor,
      })),
    [data?.monthly],
  );

  const { domain, ticks } = useMemo(() => {
    const max = Math.max(1, ...chartData.flatMap((point) => [point.loss, point.profit]));
    const step = Math.max(1, Math.ceil(max / 5));
    return {
      domain: [0, step * 5] as [number, number],
      ticks: Array.from({ length: 6 }, (_, index) => index * step),
    };
  }, [chartData]);

  return (
    <Card className="min-h-[230px]" aria-label="Total income">
      <h2 className="text-[18px] font-medium text-ink">Total Income</h2>
      <p className="mt-0.5 text-[11px] text-ink-3">
        View your income in a certain period of time
      </p>

      <div className="mt-3 rounded-inner bg-inset p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-medium text-ink">Profit and Loss</h3>
          <div className="flex items-center gap-3 text-[10px] text-ink-3">
            <span className="flex items-center gap-1.5">
              <span className="profit-swatch size-2.5 rounded-[2px]" aria-hidden="true" />
              Profit
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[2px] bg-ink" aria-hidden="true" />
              Loss
            </span>
          </div>
        </div>

        <svg className="absolute size-0" aria-hidden="true">
          <defs>
            <pattern
              id="profitHatch"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="6" height="6" fill="var(--color-brand-500)" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--color-hatch-line)" strokeWidth="2" />
            </pattern>
          </defs>
        </svg>

        {isPending ? (
          <Skeleton className="h-[150px] w-full" />
        ) : isError || !data ? (
          <div className="flex h-[150px] flex-col items-center justify-center gap-2 text-[11px] text-ink-3">
            <span>Chart unavailable.</span>
            <button type="button" className="text-brand-500" onClick={() => void refetch()}>
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="h-[150px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barCategoryGap="30%" margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--color-grid)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--color-ink-3)', fontSize: 10 }}
                    dy={4}
                  />
                  <YAxis
                    domain={domain}
                    ticks={ticks}
                    tickFormatter={(value: number) => formatAxisTick(value * 100_000)}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--color-ink-3)', fontSize: 10 }}
                    width={30}
                  />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--color-border-soft)' }} />
                  <Bar dataKey="loss" stackId="income" fill="var(--color-ink)" shape={<RoundedSegment position="bottom" />} />
                  <Bar dataKey="profit" stackId="income" fill="url(#profitHatch)" shape={<RoundedSegment position="top" />} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <table className="sr-only">
              <caption>Monthly profit and loss in dollars</caption>
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col">Profit</th>
                  <th scope="col">Loss</th>
                </tr>
              </thead>
              <tbody>
                {chartData.map((point) => (
                  <tr key={point.month}>
                    <th scope="row">{point.month}</th>
                    <td>{formatMoney({ amountMinor: point.profitMinor, currency: 'USD' })}</td>
                    <td>{formatMoney({ amountMinor: point.lossMinor, currency: 'USD' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </Card>
  );
}
