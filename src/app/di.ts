import type { AutomationRepository } from '../domain/repositories/automation-repository';
import type { CardRepository } from '../domain/repositories/card-repository';
import type { LimitRepository } from '../domain/repositories/limit-repository';
import type { SummaryRepository } from '../domain/repositories/summary-repository';
import type { TransactionRepository } from '../domain/repositories/transaction-repository';
import type { WalletRepository } from '../domain/repositories/wallet-repository';
import { HttpAutomationRepository } from '../data/repositories/http-automation-repository';
import { HttpCardRepository } from '../data/repositories/http-card-repository';
import { HttpLimitRepository } from '../data/repositories/http-limit-repository';
import { HttpSummaryRepository } from '../data/repositories/http-summary-repository';
import { HttpTransactionRepository } from '../data/repositories/http-transaction-repository';
import { HttpWalletRepository } from '../data/repositories/http-wallet-repository';
import { MockAutomationRepository } from '../data/repositories/mock-automation-repository';
import { MockCardRepository } from '../data/repositories/mock-card-repository';
import { MockLimitRepository } from '../data/repositories/mock-limit-repository';
import { MockSummaryRepository } from '../data/repositories/mock-summary-repository';
import { MockTransactionRepository } from '../data/repositories/mock-transaction-repository';
import { MockWalletRepository } from '../data/repositories/mock-wallet-repository';

export interface Repositories {
  transactions: TransactionRepository;
  wallets: WalletRepository;
  cards: CardRepository;
  summary: SummaryRepository;
  limit: LimitRepository;
  automation: AutomationRepository;
}

const useMocks = import.meta.env.VITE_USE_MOCKS !== 'false';

export const repositories: Repositories = useMocks
  ? {
      transactions: new MockTransactionRepository(),
      wallets: new MockWalletRepository(),
      cards: new MockCardRepository(),
      summary: new MockSummaryRepository(),
      limit: new MockLimitRepository(),
      automation: new MockAutomationRepository(),
    }
  : {
      transactions: new HttpTransactionRepository(),
      wallets: new HttpWalletRepository(),
      cards: new HttpCardRepository(),
      summary: new HttpSummaryRepository(),
      limit: new HttpLimitRepository(),
      automation: new HttpAutomationRepository(),
    };
