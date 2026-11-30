import { z } from 'zod';

export const moneySchema = z.object({
  amountMinor: z.number().int(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'INR']),
});

export const transactionSchema = z.object({
  id: z.string(),
  reference: z.string(),
  title: z.string(),
  merchantIcon: z.string().optional(),
  categoryId: z.string(),
  amount: moneySchema,
  direction: z.enum(['in', 'out']),
  status: z.enum(['completed', 'pending', 'in_progress', 'failed']),
  occurredAt: z.string(),
  source: z.enum(['bank_sync', 'csv', 'email', 'receipt_ocr', 'manual']),
  categorizedBy: z.enum(['rule', 'ai', 'user']),
});

export const walletSchema = z.object({
  id: z.string(),
  name: z.string(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'INR']),
  balance: moneySchema,
  monthlyLimit: moneySchema,
  status: z.enum(['active', 'inactive']),
});

export const cardSchema = z.object({
  id: z.string(),
  brand: z.enum(['mastercard', 'visa']),
  last4: z.string(),
  expMonth: z.number().int(),
  expYear: z.number().int(),
  cvvMasked: z.string(),
  status: z.enum(['active', 'inactive']),
  theme: z.enum(['dark', 'orange']),
});

export const summarySchema = z.object({
  totalBalance: moneySchema,
  balanceDeltaPct: z.number(),
  stats: z.array(
    z.object({
      key: z.enum(['earnings', 'spending', 'income', 'revenue']),
      value: moneySchema,
      deltaPct: z.number(),
    }),
  ),
  monthly: z.array(
    z.object({
      month: z.string(),
      profitMinor: z.number().int(),
      lossMinor: z.number().int(),
    }),
  ),
});

export const limitSchema = z.object({
  spent: moneySchema,
  limit: moneySchema,
});

export const ruleSchema = z.object({
  id: z.string(),
  name: z.string(),
  merchantMatch: z.string(),
  categoryId: z.string(),
  enabled: z.boolean(),
});

export const recurringSchema = z.object({
  id: z.string(),
  title: z.string(),
  amountMinor: z.number().int(),
  currency: z.string(),
  cadence: z.enum(['monthly', 'weekly', 'yearly']),
  nextOccurrence: z.string(),
});

export const transactionListSchema = z.array(transactionSchema);
export const walletListSchema = z.array(walletSchema);
export const cardListSchema = z.array(cardSchema);
export const ruleListSchema = z.array(ruleSchema);
export const recurringListSchema = z.array(recurringSchema);
