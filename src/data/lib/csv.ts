import type { Transaction, TransactionStatus } from '../../domain/entities/transaction';
import type { CurrencyCode } from '../../domain/value-objects/money';

const HEADER_ALIASES = {
  reference: ['reference', 'order id', 'orderid', 'invoice', 'id'],
  title: ['title', 'activity', 'description', 'merchant', 'name'],
  amount: ['amount', 'price', 'value', 'total'],
  status: ['status', 'state'],
  date: ['date', 'occurred at', 'timestamp', 'time'],
  category: ['category', 'type'],
  direction: ['direction', 'credit debit', 'dr cr'],
  currency: ['currency', 'curr'],
} as const;

const CATEGORY_HINTS = [
  { id: 'travel', icon: 'flight', words: ['flight', 'hotel', 'airline', 'booking', 'trip'] },
  { id: 'groceries', icon: 'grocery', words: ['grocery', 'market', 'supermarket', 'food'] },
  { id: 'software', icon: 'software', words: ['software', 'license', 'saas', 'subscription'] },
  { id: 'shopping', icon: 'app-store', words: ['app', 'store', 'shop', 'purchase'] },
];

function splitCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field.trim());
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[_-]+/g, ' ').trim();
}

function parseStatus(raw: string): TransactionStatus {
  const value = raw.toLowerCase().replace(/[^a-z]/g, '');
  if (value.includes('progress')) return 'in_progress';
  if (value.includes('pending')) return 'pending';
  if (value.includes('failed')) return 'failed';
  return 'completed';
}

function parseCurrency(raw: string): CurrencyCode {
  const value = raw.toUpperCase();
  return value === 'EUR' || value === 'GBP' || value === 'INR' ? value : 'USD';
}

export function parseCsvTransactions(text: string): Transaction[] {
  const rows = splitCsv(text.replace(/^\uFEFF/, ''));
  if (rows.length < 2) return [];

  const headers = rows[0].map(normalizeHeader);
  const indexes = Object.fromEntries(
    Object.entries(HEADER_ALIASES).map(([key, aliases]) => [
      key,
      headers.findIndex((header) => (aliases as readonly string[]).includes(header)),
    ]),
  ) as Record<keyof typeof HEADER_ALIASES, number>;

  return rows.slice(1).flatMap((row, index) => {
    const read = (key: keyof typeof HEADER_ALIASES) => {
      const position = indexes[key];
      return position >= 0 ? (row[position] ?? '').trim() : '';
    };

    const title = read('title');
    const rawAmount = read('amount');
    if (!title && !rawAmount) return [];

    const amountValue = Number(rawAmount.replace(/[^0-9.-]/g, ''));
    const amountMinor = Number.isFinite(amountValue) ? Math.round(Math.abs(amountValue) * 100) : 0;
    const currency = parseCurrency(read('currency'));
    const rawDirection = read('direction').toLowerCase().replace(/[^a-z]/g, '');
    const direction = /^(in|credit|cr|income)$/.test(rawDirection) ? 'in' : 'out';
    const rawDate = read('date');
    const parsedDate = rawDate ? new Date(rawDate) : new Date();
    const occurredAt = Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString();
    const haystack = `${title} ${read('category')}`.toLowerCase();
    const hint = CATEGORY_HINTS.find((candidate) => candidate.words.some((word) => haystack.includes(word)));

    return [
      {
        id: `import-${Date.now()}-${index}`,
        reference: read('reference') || `INV_${String(77 + index).padStart(6, '0')}`,
        title: title || `Imported transaction ${index + 1}`,
        merchantIcon: hint?.icon ?? 'shopping',
        categoryId: hint?.id ?? 'shopping',
        amount: { amountMinor, currency },
        direction,
        status: parseStatus(read('status')),
        occurredAt,
        source: 'csv' as const,
        categorizedBy: 'ai' as const,
      },
    ];
  });
}
