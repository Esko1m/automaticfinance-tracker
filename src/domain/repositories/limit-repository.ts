import type { SpendingLimit } from '../entities/spending-limit';

export interface LimitRepository {
  get(month: string): Promise<SpendingLimit>;
}
