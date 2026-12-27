import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { AnnouncementMarquee } from '../../../app/components/layout/AnnouncementMarquee';

const state = {
  theme: { settings: {} } as Record<string, unknown>,
};

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: state.theme }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

beforeEach(() => {
  state.theme = { settings: {} };
});

describe('AnnouncementMarquee', () => {
  it('is visible by default and uses the locale message', () => {
    const { container, getAllByText } = render(<AnnouncementMarquee />);
    expect(container.querySelector('.announcement-marquee')).toBeTruthy();
    expect(getAllByText('Fast delivery to all regions')).toHaveLength(2);
    expect(getAllByText('100% authentic products')).toHaveLength(2);
  });

  it('hides when announcement_enabled is false', () => {
    state.theme = { settings: { announcement_enabled: false } };
    const { container } = render(<AnnouncementMarquee />);
    expect(container.firstChild).toBeNull();
  });

  it('splits the merchant announcement_text on pipes', () => {
    state.theme = { settings: { announcement_text: 'Free shipping | New season' } };
    const { getAllByText } = render(<AnnouncementMarquee />);
    expect(getAllByText('Free shipping')).toHaveLength(2);
    expect(getAllByText('New season')).toHaveLength(2);
  });
});
