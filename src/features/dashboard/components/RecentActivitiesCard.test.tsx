import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardUi } from '../hooks/useDashboardUi';
import { RecentActivitiesCard } from './RecentActivitiesCard';

async function renderCard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () => {
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <RecentActivitiesCard />
        </MemoryRouter>
      </QueryClientProvider>,
    );
  });
}

describe('RecentActivitiesCard', () => {
  beforeEach(() => {
    useDashboardUi.setState({
      search: '',
      statusFilter: 'all',
      selectedTransactionIds: ['tx-73'],
    });
  });

  it('renders the seeded rows', async () => {
    await renderCard();
    await screen.findByText('Mobile App Purchase');
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('17 Apr, 2026 03:45 PM')).toBeInTheDocument();
  });

  it('preselects the grocery row and toggles selection', async () => {
    const user = userEvent.setup();
    await renderCard();
    await waitFor(() =>
      expect(screen.getByRole('checkbox', { name: 'Select INV_000073' })).toHaveAttribute(
        'data-state',
        'checked',
      ),
    );

    await user.click(screen.getByRole('checkbox', { name: 'Select INV_000076' }));
    await waitFor(() =>
      expect(screen.getByRole('checkbox', { name: 'Select INV_000076' })).toHaveAttribute(
        'data-state',
        'checked',
      ),
    );
    expect(useDashboardUi.getState().selectedTransactionIds).toContain('tx-76');
  });

  it('filters rows through the search input', async () => {
    const user = userEvent.setup();
    await renderCard();
    await screen.findByText('Mobile App Purchase');
    await user.type(screen.getByRole('textbox', { name: 'Search activities' }), 'hotel');
    expect(await screen.findByText('Hotel Booking')).toBeTruthy();
    expect(screen.queryByText('Mobile App Purchase')).not.toBeInTheDocument();
  });
});
