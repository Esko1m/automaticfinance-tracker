import { create } from 'zustand';
import type { TransactionStatus } from '../../../domain/entities/transaction';
import type { CurrencyCode } from '../../../domain/value-objects/money';

interface DashboardUiState {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  selectedTransactionIds: string[];
  toggleSelected: (id: string) => void;
  setSelected: (ids: string[]) => void;
  clearSelection: () => void;
  search: string;
  setSearch: (search: string) => void;
  statusFilter: TransactionStatus | 'all';
  setStatusFilter: (status: TransactionStatus | 'all') => void;
}

export const useDashboardUi = create<DashboardUiState>((set) => ({
  currency: 'USD',
  setCurrency: (currency) => set({ currency }),
  selectedTransactionIds: ['tx-73'],
  toggleSelected: (id) =>
    set((state) => ({
      selectedTransactionIds: state.selectedTransactionIds.includes(id)
        ? state.selectedTransactionIds.filter((selected) => selected !== id)
        : [...state.selectedTransactionIds, id],
    })),
  setSelected: (ids) => set({ selectedTransactionIds: ids }),
  clearSelection: () => set({ selectedTransactionIds: [] }),
  search: '',
  setSearch: (search) => set({ search }),
  statusFilter: 'all',
  setStatusFilter: (statusFilter) => set({ statusFilter }),
}));
