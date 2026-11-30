import type { Wallet } from '../../domain/entities/wallet';
import type { WalletRepository } from '../../domain/repositories/wallet-repository';
import { seedWallets } from '../mocks/seed';

const wallets = structuredClone(seedWallets);

export class MockWalletRepository implements WalletRepository {
  async list(): Promise<Wallet[]> {
    return structuredClone(wallets);
  }

  async create(input: Omit<Wallet, 'id'>): Promise<Wallet> {
    const wallet: Wallet = { ...input, id: `wallet-${Date.now()}` };
    wallets.push(wallet);
    return wallet;
  }

  async update(id: string, patch: Partial<Wallet>): Promise<Wallet> {
    const wallet = wallets.find((candidate) => candidate.id === id);
    if (!wallet) throw new Error(`Wallet ${id} not found`);
    Object.assign(wallet, patch);
    return wallet;
  }
}
