import type { PaymentCard } from '../entities/card';

export interface CardRepository {
  list(): Promise<PaymentCard[]>;
  create(input: Omit<PaymentCard, 'id' | 'cvvMasked'>): Promise<PaymentCard>;
}
