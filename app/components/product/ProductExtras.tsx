import { useEffect, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { pad2 } from '../../lib/countdown';
import { useCountdown } from '../../hooks/useCountdown';

/**
 * Sale deadline beside the price. Salla sends `discount_ends`; the merchant can
 * switch the whole badge off from theme settings.
 */
export function DiscountCountdown({ discountEnds }: { discountEnds?: string | null }) {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const { parts, ready } = useCountdown(discountEnds);
  const enabled = settings?.show_discount_countdown !== false;

  if (!enabled || !discountEnds || !ready || !parts || parts.expired) return null;

  const short = parts.days === 0;
  return (
    <p className="editorial-price-clock" role="timer" aria-live="off">
      <span>{t('product.discount_ends_in', 'Offer ends in')}</span>
      <strong dir="ltr">
        {short
          ? `${pad2(parts.hours)}:${pad2(parts.minutes)}:${pad2(parts.seconds)}`
          : `${parts.days} ${t('blocks.offer.days', 'days')} ${pad2(parts.hours)}:${pad2(parts.minutes)}`}
      </strong>
    </p>
  );
}

/** Merchant coupon as a tear-off ticket; one tap copies the code. */
export function CouponCard() {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const code = typeof settings?.coupon_code === 'string' ? settings.coupon_code.trim() : '';
  const description = typeof settings?.coupon_description === 'string' ? settings.coupon_description.trim() : '';
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!code) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      return;
    } catch {
      /* clipboard blocked — fall back to a selection the customer can copy */
    }
    const field = document.createElement('textarea');
    field.value = code;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    try {
      document.execCommand('copy');
      setCopied(true);
    } finally {
      document.body.removeChild(field);
    }
  };

  return (
    <aside className="editorial-coupon" aria-label={t('product.coupon_label', 'Discount coupon')}>
      <div className="editorial-coupon__body">
        <p className="editorial-coupon__kicker">{t('product.coupon_label', 'Discount coupon')}</p>
        {description && <p className="editorial-coupon__desc">{description}</p>}
      </div>
      <div className="editorial-coupon__code">
        <code dir="ltr">{code}</code>
        <button type="button" onClick={copy} aria-live="polite">
          {copied ? t('product.coupon_copied', 'Copied') : t('product.coupon_copy', 'Copy')}
        </button>
      </div>
    </aside>
  );
}

/** Optional add-ons from a merchant tag; falls back to Salla's related products. */
export function completeLookSource(tagValue: unknown): { hasTag: boolean; tagId: number } {
  const raw = Array.isArray(tagValue) ? tagValue[0] : tagValue;
  const value =
    raw && typeof raw === 'object'
      ? ((raw as { value?: unknown; key?: unknown; id?: unknown }).value ??
        (raw as { key?: unknown }).key ??
        (raw as { id?: unknown }).id)
      : raw;
  const id = Number(value);
  return { hasTag: Number.isFinite(id) && id > 0, tagId: Number.isFinite(id) && id > 0 ? id : 0 };
}