import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Wallet } from '../../../domain/entities/wallet';
import { repositories } from '../../../app/di';
import { formatMoney } from '../../../shared/lib/format';
import { Button } from '../../../shared/ui/Button';
import { Modal } from '../../../shared/ui/Modal';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { useWallets } from '../hooks/useWallets';
import { WalletMiniCard } from './WalletMiniCard';

export function WalletsPanel() {
  const queryClient = useQueryClient();
  const { data: wallets, isPending, isError, refetch } = useWallets();
  const [editing, setEditing] = useState<Wallet | null>(null);
  const [limitInput, setLimitInput] = useState('');

  const updateWallet = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Wallet> }) =>
      repositories.wallets.update(id, patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['wallets'] });
      setEditing(null);
    },
  });

  return (
    <section className="mt-4 rounded-inner bg-inset p-3" aria-label="Wallets">
      <div className="mb-2.5 flex items-center gap-2.5">
        <h3 className="text-[12px] font-medium text-ink">Wallets</h3>
        <span className="h-3 w-px bg-border" aria-hidden="true" />
        <span className="text-[11px] text-ink-3">Total 6 wallets</span>
      </div>
      {isPending ? (
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-[92px] rounded-xl" />
          ))}
        </div>
      ) : isError || !wallets ? (
        <p className="text-[11px] text-ink-3">
          Wallets unavailable.{' '}
          <button type="button" className="text-brand-500" onClick={() => void refetch()}>
            Retry
          </button>
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {wallets.slice(0, 3).map((wallet) => (
            <WalletMiniCard
              key={wallet.id}
              wallet={wallet}
              onEditLimit={() => {
                setEditing(wallet);
                setLimitInput(String(wallet.monthlyLimit.amountMinor / 100));
              }}
              onToggleStatus={() =>
                updateWallet.mutate({
                  id: wallet.id,
                  patch: { status: wallet.status === 'active' ? 'inactive' : 'active' },
                })
              }
            />
          ))}
        </div>
      )}

      <Modal
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        title="Edit monthly limit"
        description={editing ? `Set a new limit for your ${editing.currency} wallet.` : undefined}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!editing) return;
            const amount = Number(limitInput);
            if (!Number.isFinite(amount) || amount < 0) return;
            updateWallet.mutate({
              id: editing.id,
              patch: {
                monthlyLimit: {
                  amountMinor: Math.round(amount * 100),
                  currency: editing.monthlyLimit.currency,
                },
              },
            });
          }}
          className="flex flex-col gap-4"
        >
          <label className="flex flex-col gap-1 text-[12px] text-ink-2">
            Monthly limit
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={limitInput}
              onChange={(event) => setLimitInput(event.target.value)}
              className="h-10 rounded-inner border border-border bg-card px-3 text-[13px] text-ink"
            />
          </label>
          {editing ? (
            <p className="text-[11px] text-ink-3">
              Current limit: {formatMoney(editing.monthlyLimit, { decimals: 0 })}
            </p>
          ) : null}
          <Button type="submit" disabled={updateWallet.isPending} className="w-full">
            Save limit
          </Button>
        </form>
      </Modal>
    </section>
  );
}
