import type { PaymentCard } from '../../domain/entities/card';
import type { RecurringPayment, Rule } from '../../domain/entities/rule';
import type { SpendingLimit } from '../../domain/entities/spending-limit';
import type { DashboardSummary } from '../../domain/entities/summary';
import type { Transaction } from '../../domain/entities/transaction';
import type { Wallet } from '../../domain/entities/wallet';
import {
  cardListSchema,
  limitSchema,
  recurringListSchema,
  ruleListSchema,
  summarySchema,
  transactionListSchema,
  transactionSchema,
  walletListSchema,
} from '../dto/api';

export const mapTransaction = (raw: unknown): Transaction => transactionSchema.parse(raw);
export const mapTransactions = (raw: unknown): Transaction[] => transactionListSchema.parse(raw);
export const mapWallets = (raw: unknown): Wallet[] => walletListSchema.parse(raw);
export const mapCards = (raw: unknown): PaymentCard[] => cardListSchema.parse(raw);
export const mapSummary = (raw: unknown): DashboardSummary => summarySchema.parse(raw);
export const mapLimit = (raw: unknown): SpendingLimit => limitSchema.parse(raw);
export const mapRules = (raw: unknown): Rule[] => ruleListSchema.parse(raw);
export const mapRecurring = (raw: unknown): RecurringPayment[] => recurringListSchema.parse(raw);
