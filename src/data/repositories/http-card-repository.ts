import type { PaymentCard } from '../../domain/entities/card';
import type { CardRepository } from '../../domain/repositories/card-repository';
import { api } from '../http/client';
import { mapCards } from '../mappers';

export class HttpCardRepository implements CardRepository {
  async list(): Promise<PaymentCard[]> {
    return mapCards(await api.get('/cards'));
  }

  async create(input: Omit<PaymentCard, 'id' | 'cvvMasked'>): Promise<PaymentCard> {
    const created = await api.post('/cards', input);
    return mapCards([created])[0];
  }
}
