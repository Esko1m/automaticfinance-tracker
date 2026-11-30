import type { SpendingLimit } from '../../domain/entities/spending-limit';
import type { LimitRepository } from '../../domain/repositories/limit-repository';
import { api } from '../http/client';
import { mapLimit } from '../mappers';

export class HttpLimitRepository implements LimitRepository {
  async get(month: string): Promise<SpendingLimit> {
    return mapLimit(await api.get(`/limit?month=${month}`));
  }
}
