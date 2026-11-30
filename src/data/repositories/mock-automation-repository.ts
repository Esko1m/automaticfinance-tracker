import type { RecurringPayment, Rule } from '../../domain/entities/rule';
import type {
  AutomationRepository,
  ImportResult,
} from '../../domain/repositories/automation-repository';
import { parseCsvTransactions } from '../lib/csv';
import { seedRecurring, seedRules } from '../mocks/seed';

const rules = structuredClone(seedRules);

export class MockAutomationRepository implements AutomationRepository {
  async listRules(): Promise<Rule[]> {
    return structuredClone(rules);
  }

  async createRule(input: Omit<Rule, 'id'>): Promise<Rule> {
    const rule: Rule = { ...input, id: `rule-${Date.now()}` };
    rules.push(rule);
    return rule;
  }

  async deleteRule(id: string): Promise<void> {
    const index = rules.findIndex((rule) => rule.id === id);
    if (index >= 0) rules.splice(index, 1);
  }

  async listRecurring(): Promise<RecurringPayment[]> {
    return structuredClone(seedRecurring);
  }

  async importCsv(file: File): Promise<ImportResult> {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      throw new Error('Only CSV files are supported');
    }
    const transactions = parseCsvTransactions(await file.text());
    return { imported: transactions.length, transactions };
  }
}
