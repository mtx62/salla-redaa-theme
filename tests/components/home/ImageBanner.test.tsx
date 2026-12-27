import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ImageBanner } from '../../../app/components/home/ImageBanner';

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, ...props }: { to: string; children?: React.ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  Image: ({ src, alt, ...props }: Record<string, unknown>) => (
    <img src={String(src ?? '')} alt={String(alt ?? '')} data-props={JSON.stringify(props)} />
  ),
}));

describe('ImageBanner', () => {
  it('returns null without an image', () => {
    const { container } = render(<ImageBanner data={{ title: 'No image' }} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders title, subtitle and both action buttons', () => {
    const { container, getByText } = render(
      <ImageBanner
        data={{
          image: 'banner.jpg',
          mobile_image: 'banner-m.jpg',
          title: 'Summer edit',
          subtitle: 'Limited pieces',
          btn_label: 'Shop now',
          btn_url: '/shop',
          btn_label_2: 'Discover',
          btn_url_2: 'https://example.com',
        }}
      />
    );
    expect(container.querySelector('picture source')?.getAttribute('srcset')).toBe('banner-m.jpg');
    expect(container.querySelector('img')?.getAttribute('src')).toBe('banner.jpg');
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('Summer edit');
    expect(getByText('Summer edit')).toBeTruthy();
    expect(getByText('Limited pieces')).toBeTruthy();
    expect(container.querySelector('a[href="/shop"]')).toBeTruthy();
    expect(container.querySelector('a[href="https://example.com"]')).toBeTruthy();
  });

  it('adds the boxed modifier when in_container is enabled and defaults missing URLs to home', () => {
    const { container } = render(
      <ImageBanner data={{ image: 'banner.jpg', btn_label: 'Go', in_container: true }} />
    );
    expect(container.querySelector('.editorial-image-banner.is-boxed')).toBeTruthy();
    expect(container.querySelector('a')?.getAttribute('href')).toBe('/');
  });
});
