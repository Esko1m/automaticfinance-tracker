import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DeltaBadge } from './DeltaBadge';

describe('DeltaBadge', () => {
  it('renders a green up arrow for positive deltas', () => {
    render(<DeltaBadge value={7} />);
    expect(screen.getByText('7%')).toBeInTheDocument();
    expect(screen.getByText('7%')).toHaveClass('text-success');
  });

  it('renders a red down arrow for negative deltas', () => {
    render(<DeltaBadge value={-5} />);
    expect(screen.getByText('5%')).toHaveClass('text-danger');
  });

  it('uses the on-brand treatment on the orange tile', () => {
    render(<DeltaBadge value={4} tone="onBrand" />);
    expect(screen.getByText('4%')).toHaveClass('bg-white/25');
  });
});
