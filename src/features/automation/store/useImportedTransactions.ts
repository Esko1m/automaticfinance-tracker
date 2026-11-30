import { create } from 'zustand';
import type { Transaction } from '../../../domain/entities/transaction';

interface ImportedTransactionsState {
  transactions: Transaction[];
  fileName: string;
  setImported: (transactions: Transaction[], fileName: string) => void;
  clear: () => void;
}

export const useImportedTransactions = create<ImportedTransactionsState>((set) => ({
  transactions: [],
  fileName: '',
  setImported: (transactions, fileName) => set({ transactions, fileName }),
  clear: () => set({ transactions: [], fileName: '' }),
}));
