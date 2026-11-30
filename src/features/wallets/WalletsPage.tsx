import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { repositories } from '../../app/di';
import { CURRENCY_CODES, CURRENCIES } from '../../domain/value-objects/currency';
import type { CurrencyCode } from '../../domain/value-objects/money';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { formatMoney } from '../../shared/lib/format';
import { useWallets } from '../dashboard/hooks/useWallets';

export default function WalletsPage() {
  const queryClient = useQueryClient();
  const { data: wallets, isPending } = useWallets();
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [balance, setBalance] = useState('');

  const createWallet = useMutation({
    mutationFn: () =>
      repositories.wallets.create({
        name: `${currency} Wallet`,
        currency,
        balance: { amountMinor: Math.round(Number(balance) * 100), currency },
        monthlyLimit: { amountMinor: 500_000, currency },
        status: 'active',
      }),
    onSuccess: () => {
      setBalance('');
      void queryClient.invalidateQueries({ queryKey: ['wallets'] });
    },
  });

  const toggleStatus = useMutation({
    mutationFn: (id: string) => {
      const wallet = wallets?.find((candidate) => candidate.id === id);
      if (!wallet) return Promise.resolve(undefined);
      return repositories.wallets.update(id, {
        status: wallet.status === 'active' ? 'inactive' : 'active',
      });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['wallets'] }),
  });

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-6 md:px-8">
      <div>
        <h1 className="text-[18px] font-medium text-ink">Wallets</h1>
        <p className="text-[11px] text-ink-3">Balances, monthly limits and account status.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card aria-label="Your wallets">
          <h2 className="mb-3 text-[13px] font-medium text-ink">Your wallets</h2>
          {isPending ? (
            <p className="text-[12px] text-ink-3">Loading…</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {wallets?.map((wallet) => (
                <li key={wallet.id} className="flex items-center justify-between gap-3 rounded-inner bg-inset p-3">
                  <div className="flex items-center gap-2">
                    <span className="grid size-6 place-items-center rounded-full bg-card text-[12px]">
                      {CURRENCIES[wallet.currency].flag}
                    </span>
                    <div>
                      <p className="text-[12px] font-medium text-ink">{wallet.currency}</p>
                      <p className="text-[10px] text-ink-3">
                        Limit {formatMoney(wallet.monthlyLimit, { decimals: 0 })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-medium text-ink">
                      {formatMoney(wallet.balance, { decimals: 2 })}
                    </span>
                    <Button size="sm" variant="outline" onClick={() => toggleStatus.mutate(wallet.id)}>
                      {wallet.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card aria-label="Add wallet">
          <h2 className="mb-3 text-[13px] font-medium text-ink">Add a wallet</h2>
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              createWallet.mutate();
            }}
          >
            <label className="flex flex-col gap-1 text-[12px] text-ink-2">
              Currency
              <select
                className="h-10 rounded-inner border border-border bg-card px-3 text-[13px]"
                value={currency}
                onChange={(event) => setCurrency(event.target.value as CurrencyCode)}
              >
                {CURRENCY_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[12px] text-ink-2">
              Opening balance
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={balance}
                onChange={(event) => setBalance(event.target.value)}
                className="h-10 rounded-inner border border-border bg-card px-3 text-[13px]"
                placeholder="0.00"
              />
            </label>
            <Button type="submit" className="self-start" disabled={createWallet.isPending}>
              Add wallet
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
