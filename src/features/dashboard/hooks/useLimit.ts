import { useQuery } from '@tanstack/react-query';
import { repositories } from '../../../app/di';

export function useLimit(month: string) {
  return useQuery({ queryKey: ['limit', month], queryFn: () => repositories.limit.get(month) });
}
