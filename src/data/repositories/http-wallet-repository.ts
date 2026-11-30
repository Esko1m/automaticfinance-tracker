import type { Wallet } from '../../domain/entities/wallet';
import type { WalletRepository } from '../../domain/repositories/wallet-repository';
import { api } from '../http/client';
import { mapWallets } from '../mappers';

export class HttpWalletRepository implements WalletRepository {
  async list(): Promise<Wallet[]> {
    return mapWallets(await api.get('/wallets'));
  }

  async create(input: Omit<Wallet, 'id'>): Promise<Wallet> {
    const created = await api.post('/wallets', input);
    return mapWallets([created])[0];
  }

  async update(id: string, patch: Partial<Wallet>): Promise<Wallet> {
    const updated = await api.patch(`/wallets/${id}`, patch);
    return mapWallets([updated])[0];
  }
}
