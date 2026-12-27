// @vitest-environment node
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import * as sass from 'sass';
import postcss, { type AtRule, type Root, type Rule } from 'postcss';
import tailwindcss from 'tailwindcss';

const themeRoot = fileURLToPath(new URL('../../', import.meta.url));
const tailwindConfig = createRequire(import.meta.url)(`${themeRoot}tailwind.config.cjs`);

async function compile(file: string): Promise<Root> {
  const { css } = sass.compile(`${themeRoot}app/styles/${file}`);
  const result = await postcss([
    tailwindcss({ ...tailwindConfig, content: [{ raw: '' }] }),
  ]).process(css, { from: undefined });
  return result.root;
}

function decl(rule: Rule, prop: string): string | undefined {
  let value: string | undefined;
  rule.walkDecls(prop, (d) => {
    value = d.value;
  });
  return value;
}

function findRule(root: Root, selectorPart: string, exact = false): Rule {
  let found: Rule | undefined;
  root.walkRules((rule) => {
    if (found) return;
    const matches = rule.selectors.some((sel) =>
      exact ? sel === selectorPart : sel.includes(selectorPart)
    );
    if (matches) found = rule;
  });
  if (!found) throw new Error(`Missing CSS rule for ${selectorPart}`);
  return found;
}

const wrapperSelector = 'body salla-maintenance-alert.s-maintenance-alert-wrapper';

describe('the Salla maintenance alert bar', () => {
  it('anchors the overlay home header to the app below the alert', async () => {
    const root = await compile('04-components/khadija.scss');
    const rule = findRule(root, 'body.has-maintenance-bar.has-hero-overlay .app-inner', true);
    expect(decl(rule, 'position')).toBe('relative');
  });

  it('renders a slim token-driven bar and hides the CDN illustration', async () => {
    const root = await compile('04-components/khadija.scss');
    const wrapper = findRule(root, wrapperSelector, true);
    expect(decl(wrapper, 'position')).toBe('relative');
    expect(decl(wrapper, 'min-height')).toBe('44px');
    expect(decl(wrapper, 'background')).toContain('--atelier-ink');
    expect(decl(wrapper, 'padding-inline-end')).toBe('56px');

    const icon = findRule(root, `${wrapperSelector} .s-maintenance-alert-icon`, true);
    expect(decl(icon, 'display')).toBe('none');
  });

  it('styles the activation link with logical margins and focus ring', async () => {
    const root = await compile('04-components/khadija.scss');
    const btn = findRule(root, `${wrapperSelector} .s-maintenance-alert-btn`, true);
    expect(decl(btn, 'background')).toContain('--atelier-rose');
    expect(decl(btn, 'border-radius')).toBe('0');
    expect(decl(btn, 'margin-inline')).toBeDefined();
    expect(decl(btn, 'margin-left')).toBeUndefined();
    expect(decl(btn, 'margin-right')).toBeUndefined();

    const focus = findRule(
      root,
      `${wrapperSelector} .s-maintenance-alert-btn:focus-visible`,
      true
    );
    expect(decl(focus, 'outline')).toContain('--atelier-bone');
  });

  it('pins the close control to the logical end with a focus ring', async () => {
    const root = await compile('04-components/khadija.scss');
    const close = findRule(root, `${wrapperSelector} .s-maintenance-alert-close`, true);
    expect(decl(close, 'inset-inline-end')).toBe('12px');
    expect(decl(close, 'width')).toBe('32px');
    expect(decl(close, 'height')).toBe('32px');

    const focus = findRule(
      root,
      `${wrapperSelector} .s-maintenance-alert-close:focus-visible`,
      true
    );
    expect(decl(focus, 'outline')).toContain('--atelier-bone');
  });

  it('disables alert transitions under reduced motion', async () => {
    const root = await compile('04-components/khadija.scss');
    const matches: string[] = [];
    root.walkAtRules('media', (at: AtRule) => {
      if (!at.params.includes('prefers-reduced-motion')) return;
      at.walkRules((rule) => {
        const transition = decl(rule, 'transition');
        if (!transition || !transition.includes('none')) return;
        matches.push(...rule.selectors);
      });
    });
    expect(matches.some((sel) => sel.includes('.s-maintenance-alert-btn'))).toBe(true);
    expect(matches.some((sel) => sel.includes('.s-maintenance-alert-close'))).toBe(true);
  });
});
