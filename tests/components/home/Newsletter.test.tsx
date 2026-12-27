import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';
import { Newsletter } from '../../../app/components/home/Newsletter';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

const submit = vi.fn();

beforeEach(() => {
  submit.mockReset();
  (window as unknown as { salla: unknown }).salla = { form: { submit } };
});

afterEach(() => {
  delete (window as unknown as { salla?: unknown }).salla;
});

describe('Newsletter', () => {
  it('renders block copy over locale defaults', () => {
    const { getByText, getByPlaceholderText } = render(
      <Newsletter data={{ title: 'Stay close', subtitle: 'Monthly edit', placeholder: 'Your email', button_label: 'Join' }} />
    );
    expect(getByText('Stay close')).toBeTruthy();
    expect(getByText('Monthly edit')).toBeTruthy();
    expect(getByPlaceholderText('Your email')).toBeTruthy();
    expect(getByText('Join')).toBeTruthy();
  });

  it('renders fallback copy when data is empty', () => {
    const { getByText, getByPlaceholderText } = render(<Newsletter data={{}} />);
    expect(getByText('Join the list')).toBeTruthy();
    expect(getByPlaceholderText('Email address')).toBeTruthy();
    expect(getByText('Subscribe now')).toBeTruthy();
  });

  it('submits through the native Salla newsletter form and reports success', async () => {
    submit.mockResolvedValue({});
    const { container, getByRole, getByText } = render(<Newsletter data={{}} />);
    fireEvent.change(container.querySelector('input[type="email"]')!, { target: { value: 'a@b.com' } });
    fireEvent.submit(container.querySelector('form')!);
    await waitFor(() => expect(submit).toHaveBeenCalledWith('newsletter.subscribe', expect.anything()));
    await waitFor(() => expect(getByText('Subscribed successfully')).toBeTruthy());
    expect((getByRole('textbox') as HTMLInputElement).value).toBe('');
  });

  it('reports an error when the SDK form is unavailable', async () => {
    delete (window as unknown as { salla?: unknown }).salla;
    const { container, getByText } = render(<Newsletter data={{}} />);
    fireEvent.change(container.querySelector('input[type="email"]')!, { target: { value: 'a@b.com' } });
    fireEvent.submit(container.querySelector('form')!);
    await waitFor(() => expect(getByText('Something went wrong, please try again')).toBeTruthy());
  });
});
