import { format as formatDateFns } from 'date-fns';
import { CURRENCIES } from '../../domain/value-objects/currency';
import type { Money } from '../../domain/value-objects/money';

export type MoneyDecimals = 'auto' | 0 | 2;

export function formatMoney(
  money: Money,
  options: { decimals?: MoneyDecimals; locale?: string } = {},
): string {
  const decimals =
    options.decimals === 'auto' || options.decimals === undefined
      ? money.amountMinor % 100 === 0
        ? 0
        : 2
      : options.decimals;
  const locale = options.locale ?? CURRENCIES[money.currency].locale;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: money.currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(money.amountMinor / 100);
}

export function formatWholeMoney(money: Money): string {
  return formatMoney(money, { decimals: 0 });
}

export function formatCompactMoney(money: Money): string {
  const amount = money.amountMinor / 100;
  const symbol = CURRENCIES[money.currency].symbol;
  if (amount < 1000) return `${symbol}${amount}`;
  const thousands = amount / 1000;
  const value = Number.isInteger(thousands) ? String(thousands) : thousands.toFixed(1);
  return `${symbol}${value}k`;
}

export function formatDate(iso: string): string {
  return formatDateFns(new Date(iso), 'dd MMM, yyyy hh:mm a');
}

export function formatPercent(value: number): string {
  return `${Math.abs(value)}%`;
}

export function formatAxisTick(minor: number): string {
  if (minor === 0) return '00';
  const thousands = minor / 100_000;
  return `${Math.round(thousands)}k`;
}
