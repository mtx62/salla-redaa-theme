import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MarqueeStrip } from '../../../app/components/home/MarqueeStrip';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

describe('MarqueeStrip', () => {
  it('uses the repeatable items collection and duplicates it for the loop', () => {
    const { container, getAllByText } = render(
      <MarqueeStrip data={{ items: [{ text: 'New in' }, { text: 'Sale' }] }} />
    );
    expect(container.querySelector('.editorial-marquee')).toBeTruthy();
    expect(getAllByText('New in')).toHaveLength(2);
    expect(getAllByText('Sale')).toHaveLength(2);
    expect(container.querySelectorAll('.editorial-marquee__item')).toHaveLength(4);
    expect(container.querySelectorAll('[aria-hidden="true"].editorial-marquee__item')).toHaveLength(2);
  });

  it('falls back to text then the locale default when items are empty', () => {
    const { getAllByText } = render(<MarqueeStrip data={{ items: [{}], text: 'Handmade' }} />);
    expect(getAllByText('Handmade')).toHaveLength(2);
  });

  it('uses the translated fallback when no data is provided', () => {
    const { getAllByText } = render(<MarqueeStrip data={{}} />);
    expect(getAllByText('Timeless pieces for every day')).toHaveLength(2);
  });
});
