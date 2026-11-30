import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { CreditCard, Plus } from 'lucide-react';
import { z } from 'zod';
import { repositories } from '../../../app/di';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { IconButton } from '../../../shared/ui/IconButton';
import { Modal } from '../../../shared/ui/Modal';
import { Skeleton } from '../../../shared/ui/Skeleton';
import { useCards } from '../hooks/useCards';
import { PaymentCardVisual } from './PaymentCardVisual';

const cardSchema = z.object({
  brand: z.enum(['mastercard', 'visa']),
  last4: z.string().regex(/^\d{4}$/, 'Enter the last 4 digits'),
  expMonth: z.coerce.number().min(1).max(12),
  expYear: z.coerce.number().min(2026),
  theme: z.enum(['dark', 'orange']),
});

type CardForm = z.infer<typeof cardSchema>;

export function MyCardsCard() {
  const queryClient = useQueryClient();
  const { data: cards, isPending, isError, refetch } = useCards();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, formState } = useForm<CardForm>({
    resolver: zodResolver(cardSchema),
    defaultValues: { brand: 'mastercard', expMonth: 9, expYear: 2029, theme: 'dark', last4: '' },
  });

  const createCard = useMutation({
    mutationFn: (input: CardForm) => repositories.cards.create({ ...input, status: 'active' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cards'] });
      setOpen(false);
    },
  });

  return (
    <Card className="min-h-[165px]" aria-label="My cards">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <IconButton label="Cards" className="size-9 rounded-xl">
            <CreditCard size={16} />
          </IconButton>
          <h2 className="text-[13px] font-medium text-ink">My Cards</h2>
        </div>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Plus size={12} aria-hidden="true" />
          Add new
        </Button>
      </div>

      {isPending ? (
        <div className="flex gap-2">
          <Skeleton className="h-[100px] w-[178px]" />
        </div>
      ) : isError || !cards ? (
        <p className="text-[11px] text-ink-3">
          Cards unavailable.{' '}
          <button type="button" className="text-brand-500" onClick={() => void refetch()}>
            Retry
          </button>
        </p>
      ) : (
        <div className="hide-scrollbar flex snap-x gap-2 overflow-x-auto pb-1">
          {cards.map((card) => (
            <PaymentCardVisual key={card.id} card={card} />
          ))}
        </div>
      )}

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Add a new card"
        description="Only masked card details are stored in this demo."
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={handleSubmit((values) => createCard.mutate(values))}
        >
          <label className="flex flex-col gap-1 text-[12px] text-ink-2">
            Brand
            <select className="h-10 rounded-inner border border-border bg-card px-3 text-[13px]" {...register('brand')}>
              <option value="mastercard">Mastercard</option>
              <option value="visa">Visa</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] text-ink-2">
            Last 4 digits
            <input
              inputMode="numeric"
              maxLength={4}
              className="h-10 rounded-inner border border-border bg-card px-3 text-[13px]"
              placeholder="1234"
              {...register('last4')}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-[12px] text-ink-2">
              Exp. month
              <input
                type="number"
                min={1}
                max={12}
                className="h-10 rounded-inner border border-border bg-card px-3 text-[13px]"
                {...register('expMonth')}
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] text-ink-2">
              Exp. year
              <input
                type="number"
                min={2026}
                className="h-10 rounded-inner border border-border bg-card px-3 text-[13px]"
                {...register('expYear')}
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-[12px] text-ink-2">
            Theme
            <select className="h-10 rounded-inner border border-border bg-card px-3 text-[13px]" {...register('theme')}>
              <option value="dark">Dark</option>
              <option value="orange">Orange</option>
            </select>
          </label>
          {formState.errors.last4 ? (
            <p className="text-[11px] text-danger">{formState.errors.last4.message}</p>
          ) : null}
          <Button type="submit" className="w-full" disabled={createCard.isPending}>
            Add card
          </Button>
        </form>
      </Modal>
    </Card>
  );
}
