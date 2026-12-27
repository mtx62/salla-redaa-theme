import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Lookbook } from '../../../app/components/home/Lookbook';

const list = vi.hoisted(() => vi.fn());

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>{children}</a>
  ),
  Image: (props: Record<string, unknown>) => <img {...props} />,
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: Record<string, unknown>) => ({
        queryKey: ['lookbook-list', params],
        queryFn: () => list(params),
      }),
    },
  },
}));

vi.mock('../../../app/components/product', () => ({
  ProductCardPrice: ({ product }: { product: { name: string } }) => (
    <span data-testid="lookbook-price">{product.name} price</span>
  ),
}));

function mount(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue({
    items: [
      { id: 101, name: 'Black abaya', url: '/abaya', image: { url: '/abaya.jpg', alt: 'Abaya' } },
      { id: 102, name: 'Silk scarf', url: '/scarf', image: { url: '/scarf.jpg', alt: 'Scarf' } },
    ],
  });
});

describe('Lookbook', () => {
  it('renders nothing without an image or valid points', () => {
    expect(mount(<Lookbook data={{ points: [{ product: '101', x: 50, y: 50 }] }} />).container.firstChild).toBeNull();
    expect(mount(<Lookbook data={{ image: '/look.jpg', points: [{ product: '0' }] }} />).container.firstChild).toBeNull();
  });

  it('renders one numbered pin per valid product and loads them together', async () => {
    mount(
      <Lookbook
        data={{
          title: 'The look',
          subtitle: 'Three pieces',
          image: { url: '/look.jpg', alt: 'Editorial look' },
          points: [
            { product: '101', x: '48', y: '42', label: 'Abaya' },
            { product: 102, x: 54, y: 18, label: 'Scarf' },
            { product: '0', x: 10, y: 10, label: 'Ignored' },
          ],
        }}
      />
    );
    expect(screen.getByRole('img', { name: 'Editorial look' })).toBeTruthy();
    expect(screen.getByText('The look')).toBeTruthy();
    expect(screen.getByText('Three pieces')).toBeTruthy();

    const abayaPin = await screen.findByRole('button', { name: 'Show product: Black abaya' });
    const pins = screen.getAllByRole('button', { name: /Show product/ });
    expect(pins).toHaveLength(2);
    expect(abayaPin.getAttribute('aria-expanded')).toBe('false');
    expect(abayaPin.getAttribute('style')).toContain('inset-inline-start: 48%');

    expect(screen.getByRole('button', { name: 'Show product: Silk scarf' })).toBeTruthy();
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ source: 'selected', sourceValue: [101, 102] }));
  });

  it('opens the product card, toggles the pin and closes on Escape', async () => {
    mount(
      <Lookbook
        data={{
          title: 'The look',
          image: '/look.jpg',
          points: [{ product: '101', x: 10, y: 70, label: 'Abaya' }],
        }}
      />
    );
    const pin = await screen.findByRole('button', { name: 'Show product: Black abaya' });
    fireEvent.click(pin);
    expect(pin.getAttribute('aria-expanded')).toBe('true');
    const card = await screen.findByText('Black abaya price');
    expect(card).toBeTruthy();
    expect(screen.getByRole('link').getAttribute('href')).toBe('/abaya');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByText('Black abaya price')).toBeNull();
    expect(pin.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the open card with its close button and clamps cards near the edges', async () => {
    mount(
      <Lookbook
        data={{
          title: 'The look',
          image: '/look.jpg',
          points: [{ product: '101', x: 99, y: 20, label: 'Abaya' }],
        }}
      />
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Show product: Black abaya' }));
    await screen.findByText('Black abaya price');
    const card = screen.getByText('Black abaya price').closest('.editorial-lookbook__card');
    expect(card?.getAttribute('style')).toContain('inset-inline-start: 82%');
    expect(card?.className).toContain('is-below');

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('Black abaya price')).toBeNull();
  });
});
