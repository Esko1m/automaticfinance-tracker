import { useQuery } from '@tanstack/react-query';
import { repositories } from '../../../app/di';

export function useCards() {
  return useQuery({ queryKey: ['cards'], queryFn: () => repositories.cards.list() });
}
