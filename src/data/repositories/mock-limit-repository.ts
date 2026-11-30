import type { SpendingLimit } from '../../domain/entities/spending-limit';
import type { LimitRepository } from '../../domain/repositories/limit-repository';
import { seedLimit } from '../mocks/seed';

export class MockLimitRepository implements LimitRepository {
  async get(): Promise<SpendingLimit> {
    return structuredClone(seedLimit);
  }
}
