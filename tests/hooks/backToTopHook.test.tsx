import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('../../app/components/cart', () => ({ AddProductToast: () => null }));
vi.mock('../../app/components/product', () => ({ DigitalFilesSettings: () => null }));

const register = vi.fn();
vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  hookRegistry: { register: (...args: unknown[]) => register(...args) },
  HookName: { BODY_END: 'body:end', PRODUCT_DESCRIPTION: 'product:description' },
}));

import { registerThemeHooks } from '../../app/hooks';

function bodyEndRenderers() {
  registerThemeHooks();
  return register.mock.calls
    .filter(([name]) => name === 'body:end')
    .map(([, renderer]) => renderer as (ctx: unknown) => React.ReactNode);
}

describe('back-to-top hook setting', () => {
  it('renders BackToTop on body:end by default', () => {
    register.mockClear();
    const renderers = bodyEndRenderers();
    const nodes = renderers.map((fn, index) => (
      <React.Fragment key={index}>{fn({ twilight: { theme: { settings: {} } } })}</React.Fragment>
    ));
    const { container } = render(<>{nodes}</>);
    expect(container.querySelector('.back-to-top')).toBeTruthy();
  });

  it('omits BackToTop when back_to_top_enabled is false', () => {
    register.mockClear();
    const renderers = bodyEndRenderers();
    const nodes = renderers.map((fn, index) => (
      <React.Fragment key={index}>
        {fn({ twilight: { theme: { settings: { back_to_top_enabled: false } } } })}
      </React.Fragment>
    ));
    const { container } = render(<>{nodes}</>);
    expect(container.querySelector('.back-to-top')).toBeNull();
  });
});
