import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { ThemeLayout } from '../../../app/components/layout/ThemeLayout';

const state = {
  theme: { settings: {} } as Record<string, unknown>,
};

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ location: { pathname: '/ar' } }),
}));
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: state.theme, store: {} }),
}));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useUser', () => ({
  useUser: () => ({ isLoggedIn: true }),
}));
vi.mock('@salla.sa/twilight-theme-engine/layout', () => ({ Footer: () => null }));
vi.mock('../../../app/components/layout/ThemeFooter', () => ({ ThemeFooter: () => null }));
vi.mock('../../../app/components/layout/Header', () => ({ Header: () => null }));
vi.mock('../../../app/components/layout/ImportantLinksSheet', () => ({
  ImportantLinksSheet: () => null,
}));
vi.mock('../../../app/components/layout/MobileAccountSheet', () => ({
  MobileAccountSheet: () => null,
}));
vi.mock('../../../app/components/layout/MobileBottomBar', () => ({ MobileBottomBar: () => null }));
vi.mock('../../../app/components/layout/MobilePageTitleBar', () => ({
  MobilePageTitleBar: () => null,
}));

const PROPS = [
  '--color-primary',
  '--color-primary-dark',
  '--secondary-color',
  '--theme-bg-color',
  '--store-paper',
  '--atelier-paper',
  '--atelier-ink',
  '--atelier-rose',
  '--atelier-rose-deep',
  '--atelier-band',
  '--atelier-line',
];

afterEach(() => {
  document.documentElement.removeAttribute('style');
});

describe('ThemeLayout merchant color tokens', () => {
  it('maps merchant color settings onto the Khadija tokens with !important', () => {
    state.theme = {
      settings: {
        theme_color_primary: '#123456',
        theme_color_secondary: '#222222',
        theme_bg_color: '#FAF7F2',
      },
    };
    render(<ThemeLayout>page</ThemeLayout>);
    const root = document.documentElement;
    expect(root.style.getPropertyValue('--color-primary')).toBe('#123456');
    expect(root.style.getPropertyPriority('--color-primary')).toBe('important');
    expect(root.style.getPropertyValue('--secondary-color')).toBe('#222222');
    expect(root.style.getPropertyValue('--theme-bg-color')).toBe('#FAF7F2');
    expect(root.style.getPropertyValue('--atelier-paper')).toBe('#FAF7F2');
    expect(root.style.getPropertyValue('--atelier-ink')).toBe('#222222');
    expect(root.style.getPropertyValue('--atelier-rose')).toBe('#123456');
    expect(root.style.getPropertyValue('--atelier-band')).toContain('#FAF7F2');
    expect(root.style.getPropertyValue('--atelier-line')).toContain('#222222');
  });

  it('falls back to the Khadija palette defaults when settings are empty', () => {
    state.theme = { settings: {} };
    render(<ThemeLayout>page</ThemeLayout>);
    const root = document.documentElement;
    expect(root.style.getPropertyValue('--color-primary')).toBe('#88472E');
    expect(root.style.getPropertyValue('--theme-bg-color')).toBe('#EEEAE8');
    expect(root.style.getPropertyValue('--atelier-rose')).toBe('#88472E');
    expect(root.style.getPropertyValue('--secondary-color')).toBe('#3D3633');
    expect(PROPS.every((prop) => root.style.getPropertyValue(prop) !== '')).toBe(true);
  });
});
