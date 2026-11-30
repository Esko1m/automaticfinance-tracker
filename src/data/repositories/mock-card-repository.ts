import type { PaymentCard } from '../../domain/entities/card';
import type { CardRepository } from '../../domain/repositories/card-repository';
import { seedCards } from '../mocks/seed';

const cards = structuredClone(seedCards);

export class MockCardRepository implements CardRepository {
  async list(): Promise<PaymentCard[]> {
    return structuredClone(cards);
  }

  async create(input: Omit<PaymentCard, 'id' | 'cvvMasked'>): Promise<PaymentCard> {
    const card: PaymentCard = { ...input, id: `card-${Date.now()}`, cvvMasked: '•••' };
    cards.push(card);
    return card;
  }
}
