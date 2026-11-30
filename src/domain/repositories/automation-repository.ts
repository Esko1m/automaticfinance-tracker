import type { RecurringPayment, Rule } from '../entities/rule';
import type { Transaction } from '../entities/transaction';

export interface ImportResult {
  imported: number;
  transactions: Transaction[];
}

export interface AutomationRepository {
  listRules(): Promise<Rule[]>;
  createRule(input: Omit<Rule, 'id'>): Promise<Rule>;
  deleteRule(id: string): Promise<void>;
  listRecurring(): Promise<RecurringPayment[]>;
  importCsv(file: File): Promise<ImportResult>;
}
