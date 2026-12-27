import { useState, type FormEvent } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { scalar } from '../../lib/blockData';

export interface NewsletterData {
  title?: string;
  subtitle?: string;
  placeholder?: string;
  button_label?: string;
  [key: string]: unknown;
}

type SallaForm = { submit?: (method: string, event: Event) => Promise<unknown> };

/** `home.newsletter` — inset patterned panel with an email capture form. */
export function Newsletter({ data }: { data: NewsletterData }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const title = scalar(data.title) || t('blocks.newsletter.title', 'Join the list');
  const subtitle =
    scalar(data.subtitle) ||
    t('blocks.newsletter.subtitle', 'Early access to new arrivals, private offers and styling notes.');
  const placeholder =
    scalar(data.placeholder) || t('blocks.footer.newsletter_placeholder', 'Email address');
  const buttonLabel =
    scalar(data.button_label) || t('blocks.footer.newsletter_subscribe', 'Subscribe now');

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nativeEvent = event.nativeEvent;
    const form = (window.salla as unknown as { form?: SallaForm } | undefined)?.form;
    try {
      if (!form?.submit) throw new Error('unavailable');
      await form.submit('newsletter.subscribe', nativeEvent);
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section className="editorial-newsletter">
      <div className="container editorial-newsletter__inner">
        <h2 className="editorial-newsletter__title">{title}</h2>
        <p className="editorial-newsletter__subtitle">{subtitle}</p>
        <form className="editorial-newsletter__form" onSubmit={onSubmit}>
          <input
            type="email"
            name="email"
            className="editorial-newsletter__input"
            placeholder={placeholder}
            aria-label={placeholder}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <button type="submit" className="editorial-newsletter__submit">
            {buttonLabel}
          </button>
        </form>
        {status === 'success' && (
          <p className="editorial-newsletter__status is-success" role="status">
            {t('blocks.footer.newsletter_success', 'Subscribed successfully')}
          </p>
        )}
        {status === 'error' && (
          <p className="editorial-newsletter__status is-error" role="alert">
            {t('blocks.footer.newsletter_error', 'Something went wrong, please try again')}
          </p>
        )}
      </div>
    </section>
  );
}
