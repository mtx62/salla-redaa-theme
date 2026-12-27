import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ReelsShowcase } from '../../../app/components/home/ReelsShowcase';

const list = vi.hoisted(() => vi.fn());
const play = vi.hoisted(() => vi.fn());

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
        queryKey: ['reels-list', params],
        queryFn: () => list(params),
      }),
    },
  },
}));

function mount(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue({ items: [{ id: 1, name: 'Black abaya', url: '/abaya', image: { url: '/abaya.jpg' } }] });
  play.mockReset();
  play.mockResolvedValue(undefined);
  Object.defineProperty(window.HTMLMediaElement.prototype, 'play', {
    value: play,
    configurable: true,
  });
  Object.defineProperty(window.HTMLMediaElement.prototype, 'pause', {
    value: vi.fn(),
    configurable: true,
  });
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});

describe('ReelsShowcase', () => {
  it('returns nothing when no reel has a video URL', () => {
    const { container } = mount(<ReelsShowcase data={{ reels: [{ caption: 'No video' }] }} />);
    expect(container.firstChild).toBeNull();
    expect(list).not.toHaveBeenCalled();
  });

  it('renders vertical reels, loads linked products and links the shop chip', async () => {
    mount(
      <ReelsShowcase
        data={{
          title: 'In motion',
          subtitle: 'See the pieces up close',
          reels: [
            { video: '/video/one.mp4', poster: '/poster.jpg', product: '1', caption: 'Cover look' },
            { video: '/video/two.mp4', caption: 'Second' },
          ],
        }}
      />
    );
    expect(screen.getByText('In motion')).toBeTruthy();
    expect(screen.getAllByRole('figure')).toHaveLength(2);
    expect(screen.getByLabelText('Cover look').getAttribute('src')).toBe('/video/one.mp4');
    const link = await screen.findByRole('link', { name: /Black abaya/ });
    expect(link.getAttribute('href')).toBe('/abaya');
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ source: 'selected', sourceValue: [1] }));
  });

  it('does not autoplay on hover under reduced motion but still allows an explicit play', () => {
    mount(<ReelsShowcase data={{ title: 'Reels', reels: [{ video: '/video/one.mp4' }] }} />);
    const frame = screen.getByLabelText('Product video').closest('.editorial-reel__frame') as HTMLElement;
    fireEvent.pointerEnter(frame);
    expect(play).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Play video' }));
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('autoplays on hover when motion is allowed', async () => {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;

    mount(<ReelsShowcase data={{ title: 'Reels', reels: [{ video: '/video/one.mp4' }] }} />);
    const frame = screen.getByLabelText('Product video').closest('.editorial-reel__frame') as HTMLElement;
    fireEvent.pointerEnter(frame);
    expect(play).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('button', { name: 'Pause video' })).toBeTruthy();
  });
});
