import type { Wallet } from '../entities/wallet';

export interface WalletRepository {
  list(): Promise<Wallet[]>;
  create(input: Omit<Wallet, 'id'>): Promise<Wallet>;
  update(id: string, patch: Partial<Wallet>): Promise<Wallet>;
}
