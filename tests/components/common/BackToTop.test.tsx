import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { BackToTop } from '../../../app/components/common/BackToTop';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

const scrollTo = vi.fn();
let scrollY = 0;

beforeEach(() => {
  scrollTo.mockClear();
  scrollY = 0;
  Object.defineProperty(window, 'scrollY', { get: () => scrollY, configurable: true });
  window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
});

describe('BackToTop', () => {
  it('always mounts the button and shows its visibility class after scrolling', () => {
    const { getByRole } = render(<BackToTop />);
    const button = getByRole('button');
    expect(button.className).toBe('back-to-top');

    scrollY = 600;
    fireEvent.scroll(window);
    expect(button.className).toBe('back-to-top is-visible');

    scrollY = 10;
    fireEvent.scroll(window);
    expect(button.className).toBe('back-to-top');
  });

  it('scrolls to the top when clicked', () => {
    const { getByRole } = render(<BackToTop />);
    fireEvent.click(getByRole('button'));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });
});
