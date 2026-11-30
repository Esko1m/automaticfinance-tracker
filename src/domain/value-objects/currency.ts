import type { CurrencyCode } from './money';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  flag: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', label: 'US Dollar', locale: 'en-US', flag: '🇺🇸' },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro', locale: 'de-DE', flag: '🇪🇺' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound', locale: 'en-GB', flag: '🇬🇧' },
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee', locale: 'en-IN', flag: '🇮🇳' },
};

export const CURRENCY_CODES = Object.keys(CURRENCIES) as CurrencyCode[];
