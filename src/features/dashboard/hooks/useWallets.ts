import { useQuery } from '@tanstack/react-query';
import { repositories } from '../../../app/di';

export function useWallets() {
  return useQuery({ queryKey: ['wallets'], queryFn: () => repositories.wallets.list() });
}
