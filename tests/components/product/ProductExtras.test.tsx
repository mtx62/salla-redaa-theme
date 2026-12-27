import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import { CouponCard, DiscountCountdown, completeLookSource } from '../../../app/components/product/ProductExtras';

const state = vi.hoisted(() => ({
  settings: {} as Record<string, unknown>,
  countdown: {
    ready: true,
    parts: { days: 0, hours: 4, minutes: 5, seconds: 6, total: 1000, expired: false },
  } as { ready: boolean; parts: { days: number; hours: number; minutes: number; seconds: number; total: number; expired: boolean } | null },
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: state.settings } }),
}));

vi.mock('../../../app/hooks/useCountdown', () => ({
  useCountdown: () => state.countdown,
}));

const writeText = vi.fn();

beforeEach(() => {
  state.settings = {};
  state.countdown = {
    ready: true,
    parts: { days: 0, hours: 4, minutes: 5, seconds: 6, total: 1000, expired: false },
  };
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
  document.execCommand = vi.fn().mockReturnValue(true);
});

describe('DiscountCountdown', () => {
  it('renders nothing without a discount deadline or before hydration', () => {
    const { container, rerender } = render(<DiscountCountdown discountEnds={null} />);
    expect(container.firstChild).toBeNull();
    rerender(<DiscountCountdown discountEnds="2027-01-01T00:00:00" />);
    expect(container.firstChild).toBeTruthy();
    state.countdown = { ready: false, parts: null };
    const waiting = render(<DiscountCountdown discountEnds="2027-01-01T00:00:00" />);
    expect(waiting.container.firstChild).toBeNull();
  });

  it('respects the merchant switch', () => {
    state.settings = { show_discount_countdown: false };
    const { container } = render(<DiscountCountdown discountEnds="2027-01-01T00:00:00" />);
    expect(container.firstChild).toBeNull();
  });

  it('renders HH:MM:SS under one day and hides expired discounts', () => {
    render(<DiscountCountdown discountEnds="2027-01-01T00:00:00" />);
    expect(screen.getByRole('timer').textContent).toContain('04:05:06');

    state.countdown = {
      ready: true,
      parts: { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, expired: true },
    };
    const expired = render(<DiscountCountdown discountEnds="2027-01-01T00:00:00" />);
    expect(expired.container.firstChild).toBeNull();
  });

  it('shows days and hours for longer deadlines', () => {
    state.countdown = {
      ready: true,
      parts: { days: 3, hours: 2, minutes: 5, seconds: 9, total: 1000, expired: false },
    };
    render(<DiscountCountdown discountEnds="2027-01-01T00:00:00" />);
    expect(screen.getByRole('timer').textContent).toContain('3 days 02:05');
  });
});

describe('CouponCard', () => {
  it('returns nothing without a merchant code', () => {
    const { container } = render(<CouponCard />);
    expect(container.firstChild).toBeNull();
  });

  it('shows the coupon details and copies the code', async () => {
    state.settings = { coupon_code: ' RIDA10 ', coupon_description: '10% off your order' };
    render(<CouponCard />);
    expect(screen.getByRole('complementary', { name: 'Discount coupon' })).toBeTruthy();
    expect(screen.getByText('10% off your order')).toBeTruthy();
    expect(screen.getByText('RIDA10')).toBeTruthy();
    const button = screen.getByRole('button', { name: 'Copy' });
    fireEvent.click(button);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('RIDA10'));
    await waitFor(() => expect(button.textContent).toBe('Copied'));
  });

  it('falls back to execCommand when the clipboard is blocked', async () => {
    writeText.mockRejectedValue(new Error('blocked'));
    state.settings = { coupon_code: 'FALLBACK' };
    render(<CouponCard />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(document.execCommand).toHaveBeenCalledWith('copy'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy());
  });
});

describe('completeLookSource', () => {
  it('reads scalar, object and array tag picker values', () => {
    expect(completeLookSource('12')).toEqual({ hasTag: true, tagId: 12 });
    expect(completeLookSource([{ value: '15' }])).toEqual({ hasTag: true, tagId: 15 });
    expect(completeLookSource({ key: '8' })).toEqual({ hasTag: true, tagId: 8 });
  });

  it('has no tag for missing or invalid values', () => {
    for (const value of [undefined, null, '', '0']) {
      expect(completeLookSource(value)).toEqual({ hasTag: false, tagId: 0 });
    }
  });
});
