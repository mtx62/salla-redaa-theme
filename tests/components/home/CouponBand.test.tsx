import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';
import { CouponBand } from '../../../app/components/home/CouponBand';

const state = {
  theme: { settings: {} } as Record<string, unknown>,
};

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: state.theme }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

const writeText = vi.fn().mockResolvedValue(undefined);

beforeEach(() => {
  state.theme = { settings: {} };
  writeText.mockClear();
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
});

describe('CouponBand', () => {
  it('returns null without a coupon code in data or settings', () => {
    const { container } = render(<CouponBand data={{}} />);
    expect(container.firstChild).toBeNull();
  });

  it('falls back to the merchant coupon setting for the code and description', () => {
    state.theme = { settings: { coupon_code: 'WELCOME10', coupon_description: 'First order' } };
    const { getByText } = render(<CouponBand data={{}} />);
    expect(getByText('WELCOME10')).toBeTruthy();
    expect(getByText('First order')).toBeTruthy();
  });

  it('prefers block data over settings and renders the note', () => {
    state.theme = { settings: { coupon_code: 'SETTING' } };
    const { getByText, queryByText } = render(
      <CouponBand data={{ code: 'BLOCK10', title: 'Offer title', note: 'Ends soon' }} />
    );
    expect(getByText('BLOCK10')).toBeTruthy();
    expect(getByText('Offer title')).toBeTruthy();
    expect(getByText('Ends soon')).toBeTruthy();
    expect(queryByText('SETTING')).toBeNull();
  });

  it('copies the code and shows the copied label', async () => {
    const { getByRole, getByText } = render(<CouponBand data={{ code: 'COPYME' }} />);
    fireEvent.click(getByRole('button'));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('COPYME'));
    await waitFor(() => expect(getByText('Copied')).toBeTruthy());
  });
});
