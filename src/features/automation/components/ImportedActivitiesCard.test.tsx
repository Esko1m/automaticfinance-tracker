import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Transaction } from '../../../domain/entities/transaction';
import { ImportedActivitiesCard } from './ImportedActivitiesCard';

const transactions: Transaction[] = [
  {
    id: 't1',
    reference: 'INV_000101',
    title: 'Coffee Shop',
    merchantIcon: 'shopping',
    categoryId: 'shopping',
    amount: { amountMinor: 1250, currency: 'USD' },
    direction: 'out',
    status: 'pending',
    occurredAt: '2026-11-20T12:00:00.000Z',
    source: 'csv',
    categorizedBy: 'ai',
  },
  {
    id: 't2',
    reference: 'INV_000102',
    title: 'Salary',
    merchantIcon: 'shopping',
    categoryId: 'shopping',
    amount: { amountMinor: 250000, currency: 'USD' },
    direction: 'in',
    status: 'completed',
    occurredAt: '2026-11-21T12:00:00.000Z',
    source: 'csv',
    categorizedBy: 'rule',
  },
];

describe('ImportedActivitiesCard', () => {
  it('renders imported rows and filters them by search', async () => {
    const user = userEvent.setup();
    render(
      <ImportedActivitiesCard transactions={transactions} onChange={vi.fn()} fileName="nov.csv" />,
    );

    expect(screen.getByText('INV_000101')).toBeInTheDocument();
    expect(screen.getByText('INV_000102')).toBeInTheDocument();
    expect(screen.getByText('nov.csv')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Search imported activities'), 'Coffee');

    expect(screen.getByText('INV_000101')).toBeInTheDocument();
    expect(screen.queryByText('INV_000102')).not.toBeInTheDocument();
  });
});
