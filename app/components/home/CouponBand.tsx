import { useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { scalar } from '../../lib/blockData';

export interface CouponBandData {
  title?: string;
  subtitle?: string;
  code?: string;
  note?: string;
  [key: string]: unknown;
}

/** `home.coupon-band` — a full-width ticket strip with a copyable discount code. */
export function CouponBand({ data }: { data: CouponBandData }) {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const [copied, setCopied] = useState(false);

  const code = scalar(data.code) || scalar(settings?.coupon_code);
  if (!code) return null;
  const title = scalar(data.title) || t('blocks.coupon.title', 'Enjoy 10% off your first order');
  const subtitle =
    scalar(data.subtitle) || scalar(settings?.coupon_description) || undefined;
  const note = scalar(data.note) || undefined;
  const copiedLabel = t('blocks.coupon.copied', 'Copied');
  const copyLabel = t('blocks.coupon.copy', 'Copy code');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="editorial-coupon-band">
      <div className="container editorial-coupon-band__inner">
        <div className="editorial-coupon-band__body">
          <h2 className="editorial-coupon-band__title">{title}</h2>
          {subtitle && <p className="editorial-coupon-band__subtitle">{subtitle}</p>}
        </div>
        <div className="editorial-coupon-band__ticket">
          <span className="editorial-coupon-band__code" dir="ltr">
            {code}
          </span>
          <button
            type="button"
            className="editorial-coupon-band__copy"
            aria-label={copied ? copiedLabel : `${copyLabel}: ${code}`}
            aria-live="polite"
            onClick={copy}
          >
            {copied ? copiedLabel : copyLabel}
          </button>
        </div>
        {note && <p className="editorial-coupon-band__note">{note}</p>}
      </div>
    </section>
  );
}
