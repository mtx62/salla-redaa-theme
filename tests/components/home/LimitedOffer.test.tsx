import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { LimitedOffer } from '../../../app/components/home/LimitedOffer';

const list = vi.hoisted(() => vi.fn());
const countdown = vi.hoisted(() => ({
  value: {
    ready: true,
    parts: { days: 2, hours: 3, minutes: 4, seconds: 5, total: 1000, expired: false },
  } as { ready: boolean; parts: { days: number; hours: number; minutes: number; seconds: number; total: number; expired: boolean } | null },
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: Record<string, unknown>) => ({
        queryKey: ['offer-list', params],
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

vi.mock('../../../app/hooks/useCountdown', () => ({
  useCountdown: () => countdown.value,
}));

function mount(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue({ items: [{ id: 1, name: 'Abaya' }] });
  countdown.value = {
    ready: true,
    parts: { days: 2, hours: 3, minutes: 4, seconds: 5, total: 1000, expired: false },
  };
});

describe('LimitedOffer', () => {
  it('returns nothing without products unless banner-only is enabled', () => {
    const { container } = mount(<LimitedOffer data={{ title: 'Deal', banner_only: false }} />);
    expect(container.firstChild).toBeNull();
    expect(list).not.toHaveBeenCalled();
  });

  it('renders the live clock and padded cells', () => {
    mount(<LimitedOffer data={{ title: 'Weekend edit', banner_only: true }} />);
    expect(screen.getByRole('timer')).toBeTruthy();
    const cells = screen.getByRole('timer').querySelectorAll('.editorial-offer__cell');
    expect(Array.from(cells).map((cell) => cell.querySelector('strong')?.textContent)).toEqual([
      '02',
      '03',
      '04',
      '05',
    ]);
    expect(screen.queryByTestId('product-card')).toBeNull();
  });

  it('shows the waiting label until the countdown has hydrated', () => {
    countdown.value = { ready: false, parts: null };
    mount(<LimitedOffer data={{ title: 'Soon', banner_only: true }} />);
    expect(screen.getByText('Ending soon')).toBeTruthy();
  });

  it('hides the section once the offer deadline has passed', () => {
    countdown.value = {
      ready: true,
      parts: { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, expired: true },
    };
    const { container } = mount(
      <LimitedOffer data={{ title: 'Old deal', products: ['1'], banner_only: false }} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders the merchant-picked products when not in banner-only mode', async () => {
    mount(<LimitedOffer data={{ title: 'Deal', products: ['1', '2'], banner_only: 'false' }} />);
    expect(await screen.findByText('Abaya')).toBeTruthy();
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ source: 'selected', sourceValue: [1, 2] }));
  });
});
