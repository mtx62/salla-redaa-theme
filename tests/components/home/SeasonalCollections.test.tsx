import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { SeasonalCollections } from '../../../app/components/home/SeasonalCollections';

const list = vi.hoisted(() => vi.fn());

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: Record<string, unknown>) => ({
        queryKey: ['seasonal-list', params],
        queryFn: () => list(params),
      }),
    },
  },
}));

vi.mock('@salla.sa/twilight-components-react', () => ({
  ProductsListSkeleton: () => <div data-testid="list-skeleton" />,
}));

vi.mock('../../../app/components/product', () => ({
  ProductCard: ({ product }: { product: { name: string } }) => (
    <div data-testid="product-card">{product.name}</div>
  ),
}));

function mount(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue({ items: [{ id: 1, name: 'Abaya' }] });
});

describe('SeasonalCollections', () => {
  it('renders nothing when every tab is missing its required source value', () => {
    const { container } = mount(<SeasonalCollections data={{ tabs: [{ title: 'Empty', type: 'tag' }] }} />);
    expect(container.firstChild).toBeNull();
    expect(list).not.toHaveBeenCalled();
  });

  it.each([
    ['category', { category: '12' }, { source: 'categories', sourceValue: [12] }],
    ['tag', { tag: [{ value: '7' }] }, { source: 'tags', sourceValue: [7] }],
    ['chosen_products', { products: ['1', '2'] }, { source: 'selected', sourceValue: [1, 2] }],
    ['latest_products', {}, { source: 'latest' }],
    ['best_selling', {}, { source: 'sales' }],
    ['top_rated_products', {}, { source: 'top-rated' }],
  ])('maps the %s tab type to the right product source', async (_type, extra, expected) => {
    list.mockClear();
    const { findByTestId } = mount(
      <SeasonalCollections data={{ title: 'Edits', tabs: [{ title: 'Tab', type: _type, ...extra }] }} />
    );
    expect(await findByTestId('product-card')).toBeTruthy();
    expect(list).toHaveBeenCalledWith(expect.objectContaining(expected));
  });

  it('clamps per_page between 2 and 12', async () => {
    list.mockClear();
    mount(<SeasonalCollections data={{ per_page: '99', tabs: [{ title: 'Tab', type: 'latest_products' }] }} />);
    await screen.findByTestId('product-card');
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ perPage: 12 }));
  });

  it('switches the active tab and loads the new source', async () => {
    list.mockClear();
    mount(
      <SeasonalCollections
        data={{
          title: 'Seasonal edits',
          tabs: [
            { title: 'Summer', type: 'chosen_products', products: ['1'] },
            { title: 'Occasions', type: 'tag', tag: '9' },
          ],
        }}
      />
    );
    await screen.findByTestId('product-card');
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ source: 'selected', sourceValue: [1] }));

    fireEvent.click(screen.getByRole('tab', { name: 'Occasions' }));
    expect(screen.getByRole('tab', { name: 'Occasions' }).getAttribute('aria-selected')).toBe('true');
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ source: 'tags', sourceValue: [9] }));
  });

  it('shows the empty message when a valid collection returns no products', async () => {
    list.mockResolvedValue({ items: [] });
    mount(<SeasonalCollections data={{ tabs: [{ title: 'Empty', type: 'latest_products' }] }} />);
    expect(await screen.findByText('No products in this collection yet.')).toBeTruthy();
  });
});
