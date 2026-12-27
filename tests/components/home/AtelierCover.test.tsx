import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { AtelierCover } from '../../../app/components/home/AtelierCover';

const detail = vi.hoisted(() => vi.fn());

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
      detail: (id: string) => ({
        queryKey: ['cover-detail', id],
        queryFn: () => detail(id),
      }),
    },
  },
}));

function mount(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  detail.mockReset();
  detail.mockResolvedValue({ id: 1050081391, name: 'Cover abaya', url: '/cover-abaya' });
});

describe('AtelierCover', () => {
  it('renders the default title and no CTA when no merchant copy is set', () => {
    mount(<AtelierCover data={{}} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('The first issue');
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('renders issue copy, image caption and the custom CTA', () => {
    mount(
      <AtelierCover
        data={{
          title: 'The first issue',
          subtitle: 'Quiet elegance',
          issue_label: 'Issue 2027',
          image: { url: '/cover.jpg', alt: 'Cover look' },
          note: 'Cover look: layered abaya',
          cta_label: 'Shop the issue',
          cta_link: '/products',
        }}
      />
    );
    expect(screen.getByText('Issue 2027')).toBeTruthy();
    expect(screen.getByText('Quiet elegance')).toBeTruthy();
    expect(screen.getByText('Cover look: layered abaya')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Cover look' }).getAttribute('src')).toBe('/cover.jpg');
    expect(screen.getByRole('link', { name: 'Shop the issue' }).getAttribute('href')).toBe('/products');
  });

  it('falls back the CTA target to the products page when only a label is set', () => {
    mount(<AtelierCover data={{ title: 'Issue', cta_label: 'Shop' }} />);
    expect(screen.getByRole('link', { name: 'Shop' }).getAttribute('href')).toBe('/products');
  });

  it('links the merchant-picked cover product when details load', async () => {
    mount(<AtelierCover data={{ title: 'Issue', product: '1050081391' }} />);
    expect(await screen.findByRole('link', { name: 'Cover piece' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Cover piece' }).getAttribute('href')).toBe('/cover-abaya');
    expect(detail).toHaveBeenCalledWith('1050081391');
  });
});
