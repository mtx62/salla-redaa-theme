import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { ThemeFooter } from '../../../app/components/layout/ThemeFooter';

const state = {
  store: {} as Record<string, unknown>,
  theme: { settings: {} } as Record<string, unknown>,
};

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ store: state.store, theme: state.theme }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ name }: { name: string }) => <div data-hook-slot={name} />,
}));

vi.mock('@salla.sa/twilight-components-react/social', () => ({
  SallaSocial: () => <salla-social />,
}));
vi.mock('@salla.sa/twilight-components-react/menu', () => ({
  SallaMenu: ({ source }: { source: string }) => <salla-menu data-source={source} />,
}));
vi.mock('@salla.sa/twilight-components-react/payments', () => ({
  SallaPayments: () => <salla-payments />,
}));
vi.mock('@salla.sa/twilight-components-react/trust-badges', () => ({
  SallaTrustBadges: () => <salla-trust-badges />,
}));

beforeEach(() => {
  state.store = {
    name: 'Acme',
    url: 'https://acme.example',
    description: '<p>Handmade goods</p>',
    contacts: { phone: '0500000000', email: 'hi@acme.example' },
    settings: { certificate: { id: '1010' }, tax: { number: '3100000000' } },
  };
  state.theme = { settings: {} };
});

const policyColumn = (container: HTMLElement) =>
  [...container.querySelectorAll('.store-footer__col')].find((col) =>
    col.textContent?.includes('Customer Service')
  );

describe('ThemeFooter', () => {
  it('renders merchant data, policy links by default and hook slots', () => {
    const { container, getByText } = render(<ThemeFooter />);
    expect(getByText('About Us')).toBeTruthy();
    expect(container.querySelector('[data-hook-slot="footer:start"]')).toBeTruthy();
    expect(container.querySelector('[data-hook-slot="footer:end"]')).toBeTruthy();
    expect(container.querySelector('salla-menu[data-source="footer"]')).toBeTruthy();
    expect(container.querySelector('[data-testid="store-footer-sbc"]')?.getAttribute('href')).toContain('1010');
    expect(container.querySelector('[data-testid="store-footer-tax"]')?.textContent).toContain('3100000000');
    expect(container.querySelector('a[href="tel:0500000000"]')).toBeTruthy();
    expect(container.querySelector('a[href="mailto:hi@acme.example"]')).toBeTruthy();

    const column = policyColumn(container)!;
    expect(column).toBeTruthy();
    expect(column.querySelectorAll('a')).toHaveLength(4);
    expect(column.querySelector('a[href="/pages/privacy-policy"]')?.textContent).toBe('Privacy Policy');
  });

  it('uses merchant-picked policy links and labels, including custom URLs', () => {
    state.theme = {
      settings: {
        footer_policy_links: [
          { url: '/pages/shipping', label: 'Shipping' },
          { url: 'https://help.example/returns', label: 'Returns' },
        ],
      },
    };
    const { container } = render(<ThemeFooter />);
    const column = policyColumn(container)!;
    const links = [...column.querySelectorAll('a')];
    expect(links.map((a) => a.textContent)).toEqual(['Shipping', 'Returns']);
    expect(links[0].getAttribute('href')).toBe('/pages/shipping');
    expect(links[1].getAttribute('href')).toBe('https://help.example/returns');
    expect(links[1].getAttribute('target')).toBe('_blank');
  });

  it('normalizes bare page handles and nested variable-list values', () => {
    state.theme = {
      settings: {
        footer_policy_links: {
          source_value: [
            { value: { url: 'about-us', label: 'About' } },
            { url: { url: '/privacy', name: 'Privacy' } },
          ],
        },
      },
    };
    const { container } = render(<ThemeFooter />);
    const column = policyColumn(container)!;
    const links = [...column.querySelectorAll('a')];
    expect(links[0].getAttribute('href')).toBe('/pages/about-us');
    expect(links[0].textContent).toBe('About');
    expect(links[1].getAttribute('href')).toBe('/privacy');
    expect(links[1].textContent).toBe('Privacy');
  });

  it('hides the policy column when the merchant clears the list', () => {
    state.theme = { settings: { footer_policy_links: [] } };
    const { container } = render(<ThemeFooter />);
    expect(policyColumn(container)).toBeUndefined();
  });

  it('applies the dark footer class only when footer_is_dark is enabled', () => {
    const light = render(<ThemeFooter />);
    expect(light.container.querySelector('footer')?.className).not.toContain('footer-is-dark');
    light.unmount();
    state.theme = { settings: { footer_is_dark: true } };
    const dark = render(<ThemeFooter />);
    expect(dark.container.querySelector('footer')?.className).toContain('footer-is-dark');
  });
});
