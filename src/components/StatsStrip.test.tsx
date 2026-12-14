import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { StatsStrip, type StatsItem } from './StatsStrip';

const ITEMS: StatsItem[] = [
  { label: 'Registered references', value: '1 234' },
  { label: 'Domains', value: '6' },
  { label: 'Teams', value: '48' },
  { label: 'Edition', value: 'DZ / DT / 2026' }
];

afterEach(() => cleanup());

describe('StatsStrip', () => {
  it('renders one tile per item with each label and value visible', () => {
    render(<StatsStrip items={ITEMS} />);
    const tiles = screen.getAllByRole('listitem');
    expect(tiles).toHaveLength(ITEMS.length);
    for (const item of ITEMS) {
      expect(screen.getByText(item.label)).toBeInTheDocument();
      expect(screen.getByText(item.value)).toBeInTheDocument();
    }
  });

  it('lays the ledger out on a two and four column grid', () => {
    render(<StatsStrip items={ITEMS} />);
    const grid = screen.getByRole('list');
    expect(grid).toHaveClass('grid-cols-2');
    expect(grid).toHaveClass('sm:grid-cols-4');
  });

  it('carries the accent on the first figure only', () => {
    render(<StatsStrip items={ITEMS} />);
    const figures = screen.getAllByRole('listitem').map((tile) => tile.querySelector('p[dir="ltr"]'));
    expect(figures[0]).toHaveClass('text-signal');
    expect(figures[1]).toHaveClass('text-accent');
    for (const figure of figures.slice(2)) {
      expect(figure).toHaveClass('text-ink');
    }
  });
});
