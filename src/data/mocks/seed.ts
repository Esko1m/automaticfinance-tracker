import type { PaymentCard } from '../../domain/entities/card';
import type { Category } from '../../domain/entities/category';
import type { RecurringPayment, Rule } from '../../domain/entities/rule';
import type { SpendingLimit } from '../../domain/entities/spending-limit';
import type { DashboardSummary } from '../../domain/entities/summary';
import type { Transaction } from '../../domain/entities/transaction';
import type { Wallet } from '../../domain/entities/wallet';

const k = (thousands: number) => thousands * 1000 * 100;

export const seedSummary: DashboardSummary = {
  totalBalance: { amountMinor: 68_937_200, currency: 'USD' },
  balanceDeltaPct: 5,
  stats: [
    { key: 'earnings', value: { amountMinor: 95_000, currency: 'USD' }, deltaPct: 7 },
    { key: 'spending', value: { amountMinor: 70_000, currency: 'USD' }, deltaPct: -5 },
    { key: 'income', value: { amountMinor: 105_000, currency: 'USD' }, deltaPct: 8 },
    { key: 'revenue', value: { amountMinor: 85_000, currency: 'USD' }, deltaPct: 4 },
  ],
  monthly: [
    { month: 'Jan', profitMinor: k(14), lossMinor: k(22) },
    { month: 'Feb', profitMinor: k(24), lossMinor: k(18) },
    { month: 'Mar', profitMinor: k(21), lossMinor: k(14) },
    { month: 'Apr', profitMinor: k(19), lossMinor: k(20) },
    { month: 'May', profitMinor: k(24), lossMinor: k(19) },
    { month: 'Jun', profitMinor: k(20), lossMinor: k(28) },
    { month: 'Jul', profitMinor: k(19), lossMinor: k(21) },
    { month: 'Aug', profitMinor: k(19), lossMinor: k(14) },
  ],
};

export const seedWallets: Wallet[] = [
  {
    id: 'wallet-usd',
    name: 'USD Wallet',
    currency: 'USD',
    balance: { amountMinor: 2_267_800, currency: 'USD' },
    monthlyLimit: { amountMinor: 1_000_000, currency: 'USD' },
    status: 'active',
  },
  {
    id: 'wallet-eur',
    name: 'EUR Wallet',
    currency: 'EUR',
    balance: { amountMinor: 1_834_500, currency: 'EUR' },
    monthlyLimit: { amountMinor: 600_000, currency: 'EUR' },
    status: 'active',
  },
  {
    id: 'wallet-gbp',
    name: 'GBP Wallet',
    currency: 'GBP',
    balance: { amountMinor: 1_500_000, currency: 'GBP' },
    monthlyLimit: { amountMinor: 750_000, currency: 'GBP' },
    status: 'inactive',
  },
];

export const seedLimit: SpendingLimit = {
  spent: { amountMinor: 140_000, currency: 'USD' },
  limit: { amountMinor: 550_000, currency: 'USD' },
};

export const seedCards: PaymentCard[] = [
  {
    id: 'card-1',
    brand: 'mastercard',
    last4: '6782',
    expMonth: 9,
    expYear: 2029,
    cvvMasked: '611',
    status: 'active',
    theme: 'dark',
  },
  {
    id: 'card-2',
    brand: 'visa',
    last4: '4356',
    expMonth: 11,
    expYear: 2030,
    cvvMasked: '•••',
    status: 'active',
    theme: 'orange',
  },
];

export const seedCategories: Category[] = [
  { id: 'shopping', label: 'Shopping', icon: 'shopping-bag', color: '#3B6FE0' },
  { id: 'travel', label: 'Travel', icon: 'plane', color: '#1F9D55' },
  { id: 'groceries', label: 'Groceries', icon: 'sparkles', color: '#F5B301' },
  { id: 'software', label: 'Software', icon: 'file-text', color: '#E5484D' },
];

export const seedTransactions: Transaction[] = [
  {
    id: 'tx-76',
    reference: 'INV_000076',
    title: 'Mobile App Purchase',
    merchantIcon: 'app-store',
    categoryId: 'shopping',
    amount: { amountMinor: 2_550_000, currency: 'USD' },
    direction: 'out',
    status: 'completed',
    occurredAt: '2026-04-17T15:45:00',
    source: 'bank_sync',
    categorizedBy: 'rule',
  },
  {
    id: 'tx-75',
    reference: 'INV_000075',
    title: 'Hotel Booking',
    merchantIcon: 'hotel',
    categoryId: 'travel',
    amount: { amountMinor: 3_275_000, currency: 'USD' },
    direction: 'out',
    status: 'pending',
    occurredAt: '2026-04-15T11:30:00',
    source: 'email',
    categorizedBy: 'ai',
  },
  {
    id: 'tx-74',
    reference: 'INV_000074',
    title: 'Flight Ticket Booking',
    merchantIcon: 'flight',
    categoryId: 'travel',
    amount: { amountMinor: 4_020_000, currency: 'USD' },
    direction: 'out',
    status: 'completed',
    occurredAt: '2026-04-15T12:00:00',
    source: 'csv',
    categorizedBy: 'rule',
  },
  {
    id: 'tx-73',
    reference: 'INV_000073',
    title: 'Grocery Purchase',
    merchantIcon: 'grocery',
    categoryId: 'groceries',
    amount: { amountMinor: 5_020_000, currency: 'USD' },
    direction: 'out',
    status: 'in_progress',
    occurredAt: '2026-04-14T21:15:00',
    source: 'receipt_ocr',
    categorizedBy: 'ai',
  },
  {
    id: 'tx-72',
    reference: 'INV_000072',
    title: 'Software License',
    merchantIcon: 'software',
    categoryId: 'software',
    amount: { amountMinor: 1_590_000, currency: 'USD' },
    direction: 'out',
    status: 'completed',
    occurredAt: '2026-04-10T06:00:00',
    source: 'manual',
    categorizedBy: 'user',
  },
];

export const seedRules: Rule[] = [
  { id: 'rule-1', name: 'App stores', merchantMatch: 'app', categoryId: 'shopping', enabled: true },
  { id: 'rule-2', name: 'Airlines', merchantMatch: 'flight', categoryId: 'travel', enabled: true },
  { id: 'rule-3', name: 'Hotels', merchantMatch: 'hotel', categoryId: 'travel', enabled: true },
];

export const seedRecurring: RecurringPayment[] = [
  {
    id: 'recurring-netflix',
    title: 'Netflix Subscription',
    amountMinor: 1_499_000,
    currency: 'USD',
    cadence: 'monthly',
    nextOccurrence: '2026-05-01T00:00:00',
  },
  {
    id: 'recurring-gym',
    title: 'Gym Membership',
    amountMinor: 3_900_000,
    currency: 'USD',
    cadence: 'monthly',
    nextOccurrence: '2026-05-05T00:00:00',
  },
];
