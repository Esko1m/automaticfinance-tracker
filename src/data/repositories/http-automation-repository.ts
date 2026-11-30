import type { RecurringPayment, Rule } from '../../domain/entities/rule';
import type {
  AutomationRepository,
  ImportResult,
} from '../../domain/repositories/automation-repository';
import { api } from '../http/client';
import { mapRecurring, mapRules, mapTransactions } from '../mappers';

export class HttpAutomationRepository implements AutomationRepository {
  async listRules(): Promise<Rule[]> {
    return mapRules(await api.get('/rules'));
  }

  async createRule(input: Omit<Rule, 'id'>): Promise<Rule> {
    const created = await api.post('/rules', input);
    return mapRules([created])[0];
  }

  async deleteRule(id: string): Promise<void> {
    await api.delete(`/rules/${id}`);
  }

  async listRecurring(): Promise<RecurringPayment[]> {
    return mapRecurring(await api.get('/recurring'));
  }

  async importCsv(file: File): Promise<ImportResult> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch('/api/imports/csv', { method: 'POST', body: formData });
    if (!response.ok) throw new Error('CSV import failed');
    const payload = (await response.json()) as { imported: number; transactions: unknown };
    return { imported: payload.imported, transactions: mapTransactions(payload.transactions) };
  }
}
