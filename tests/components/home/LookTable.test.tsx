import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { LookTable } from '../../../app/components/home/LookTable';

const list = vi.hoisted(() => vi.fn());

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k, locale: 'en' }),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/client', () => ({
  getActiveCurrency: () => ({ code: 'SAR' }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>{children}</a>
  ),
  Image: (props: Record<string, unknown>) => <img {...props} />,
  CurrencySymbol: ({ currency }: { currency?: { code?: string } }) => (
    <span data-testid="currency">{currency?.code ?? 'SAR'}</span>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: Record<string, unknown>) => ({
        queryKey: ['look-table-list', params],
        queryFn: () => list(params),
      }),
    },
  },
}));

vi.mock('../../../app/components/product', () => ({
  ProductCardPrice: ({ product }: { product: { name: string } }) => (
    <span data-testid="look-price">{product.name} price</span>
  ),
}));

function mount(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const items = [
  { id: 1, name: 'Abaya', url: '/abaya', price: 500, image: { url: '/1.jpg' } },
  { id: 2, name: 'Scarf', url: '/scarf', is_on_sale: true, sale_price: 120, regular_price: 200, image: { url: '/2.jpg' } },
  { id: 3, name: 'Belt', url: '/belt', price: 80, image: { url: '/3.jpg' } },
];

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue({ items });
  delete (window as unknown as { salla?: unknown }).salla;
});

describe('LookTable', () => {
  it('returns nothing without product ids', () => {
    const { container } = mount(<LookTable data={{ title: 'The look' }} />);
    expect(container.firstChild).toBeNull();
    expect(list).not.toHaveBeenCalled();
  });

  it('renders the bill with sale prices and the running total', async () => {
    mount(<LookTable data={{ title: 'The look', subtitle: 'One outfit', note: 'Add all', products: ['1', '2', '3'] }} />);
    expect(await screen.findByText('Abaya price')).toBeTruthy();
    expect(screen.getByText('Scarf price')).toBeTruthy();
    expect(screen.getByText('Belt price')).toBeTruthy();
    expect(screen.getByText('The look')).toBeTruthy();
    expect(screen.getByText('One outfit')).toBeTruthy();
    expect(screen.getByText('Add all')).toBeTruthy();
    expect(screen.getByText('700')).toBeTruthy();
    expect(screen.getByText('Pieces: 3')).toBeTruthy();
    expect(screen.getAllByTestId('currency')[0].textContent).toBe('SAR');
  });

  it('adds every piece to the cart and confirms the action', async () => {
    const addItem = vi.fn().mockResolvedValue(undefined);
    (window as unknown as { salla?: unknown }).salla = { cart: { addItem } };
    mount(<LookTable data={{ title: 'The look', products: ['1', '2'] }} />);
    await screen.findByText('Abaya price');
    const button = screen.getByRole('button', { name: 'Add the whole look' });
    fireEvent.click(button);
    await waitFor(() => expect(button.textContent).toBe('Look added to cart'));
    expect(addItem).toHaveBeenCalledTimes(2);
    expect(addItem).toHaveBeenCalledWith(1, 1);
    expect(addItem).toHaveBeenCalledWith(2, 1);
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it('shows the error state when the cart SDK is unavailable', async () => {
    mount(<LookTable data={{ title: 'The look', products: ['1'] }} />);
    await screen.findByText('Abaya price');
    fireEvent.click(screen.getByRole('button', { name: 'Add the whole look' }));
    expect(screen.getByRole('button', { name: /Some pieces could not be added/ })).toBeTruthy();
  });

  it('returns nothing when the selected products cannot be resolved', async () => {
    list.mockResolvedValue({ items: [] });
    const { container } = mount(<LookTable data={{ title: 'The look', products: ['99'] }} />);
    await waitFor(() => expect(list).toHaveBeenCalled());
    await waitFor(() => expect(container.firstChild).toBeNull());
  });
});
