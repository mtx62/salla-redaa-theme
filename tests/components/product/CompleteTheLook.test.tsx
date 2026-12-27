import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { CompleteTheLook } from '../../../app/components/product/CompleteTheLook';

const state = vi.hoisted(() => ({
  settings: {} as Record<string, unknown>,
  list: vi.fn(),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: state.settings } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: Record<string, unknown>) => ({
        queryKey: ['complete-list', params],
        queryFn: () => state.list(params),
      }),
    },
  },
}));

vi.mock('../../../app/components/product/ProductCard', () => ({
  ProductCard: ({ product }: { product: { name: string } }) => (
    <div data-testid="product-card">{product.name}</div>
  ),
}));

function mount(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const product = { id: 1, name: 'Abaya' } as Product;

beforeEach(() => {
  state.settings = {};
  state.list.mockReset();
  state.list.mockResolvedValue({
    items: [
      { id: 1, name: 'Current abaya' },
      { id: 2, name: 'Scarf' },
      { id: 3, name: 'Belt' },
      { id: 4, name: 'Bag' },
      { id: 5, name: 'Shoes' },
      { id: 6, name: 'Extra' },
    ],
  });
});

describe('CompleteTheLook', () => {
  it('falls back to Salla related products excluding the current product', async () => {
    mount(<CompleteTheLook product={product} />);
    expect(await screen.findByText('Scarf')).toBeTruthy();
    expect(screen.queryByText('Current abaya')).toBeNull();
    expect(screen.getAllByTestId('product-card')).toHaveLength(4);
    expect(screen.queryByText('Extra')).toBeNull();
    expect(state.list).toHaveBeenCalledWith(expect.objectContaining({ source: 'related', sourceValue: [1], perPage: 8 }));
  });

  it('uses the merchant styling tag and custom title when configured', async () => {
    state.settings = { complementary_tag: { value: '22' }, complementary_title: 'Finish the look' };
    mount(<CompleteTheLook product={product} />);
    expect(await screen.findByText('Scarf')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Finish the look' })).toBeTruthy();
    expect(state.list).toHaveBeenCalledWith(expect.objectContaining({ source: 'tags', sourceValue: [22] }));
  });

  it('renders nothing when only the current product is returned', async () => {
    state.list.mockResolvedValue({ items: [{ id: 1, name: 'Current abaya' }] });
    const { container } = mount(<CompleteTheLook product={product} />);
    await vi.waitFor(() => expect(state.list).toHaveBeenCalled());
    await vi.waitFor(() => expect(container.firstChild).toBeNull());
  });
});
