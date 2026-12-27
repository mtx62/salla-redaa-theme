import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductsListSkeleton } from '@salla.sa/twilight-components-react';
import { ProductCard } from '../product';
import { pad2 } from '../../lib/countdown';
import { useCountdown } from '../../hooks/useCountdown';
import { field, scalar, toIds } from '../../lib/blockData';

export interface LimitedOfferData {
  title?: string;
  subtitle?: string;
  end_datetime?: string;
  products?: unknown;
  banner_only?: boolean | string;
  [key: string]: unknown;
}

/** Time-boxed edit: merchant end date + a hand-picked set, with a live counter. */
export function LimitedOffer({ data }: { data: LimitedOfferData }) {
  const { t } = useTranslation();
  const ids = toIds(field(data as Record<string, unknown>, 'products'));
  const bannerOnly = data.banner_only === true || scalar(data.banner_only) === 'true';
  const { parts, ready } = useCountdown(data.end_datetime);

  const { data: result, isPending } = useQuery({
    ...productApi.queries.list({ source: 'selected', sourceValue: ids, perPage: Math.max(1, ids.length) }),
    enabled: ids.length > 0,
    staleTime: 300_000,
  });

  if (ids.length === 0 && !bannerOnly) return null;
  if (ready && (!parts || parts.expired)) return null;

  const items = result?.items ?? [];

  return (
    <section className="editorial-offer" aria-labelledby="limited-offer-title">
      <div className="editorial-offer__panel container">
        <div className="editorial-offer__copy">
          <h2 id="limited-offer-title" className="editorial-title">
            {scalar(data.title) || t('blocks.offer.title', 'Limited offer')}
          </h2>
          {scalar(data.subtitle) && <p className="editorial-lede">{scalar(data.subtitle)}</p>}
          <div className="editorial-offer__clock" role="timer" aria-live="off">
            {!ready ? (
              <span className="editorial-offer__clock-wait">{t('blocks.offer.soon', 'Ending soon')}</span>
            ) : (
              parts && (
                <>
                  <ClockCell value={parts.days} label={t('blocks.offer.days', 'Days')} />
                  <ClockCell value={parts.hours} label={t('blocks.offer.hours', 'Hours')} />
                  <ClockCell value={parts.minutes} label={t('blocks.offer.minutes', 'Minutes')} />
                  <ClockCell value={parts.seconds} label={t('blocks.offer.seconds', 'Seconds')} />
                </>
              )
            )}
          </div>
        </div>
        {!bannerOnly && ids.length > 0 && (
          <div className="editorial-offer__grid">
            {isPending ? (
              <ProductsListSkeleton />
            ) : (
              items.map((item) => <ProductCard key={item.id} product={item} />)
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function ClockCell({ value, label }: { value: number; label: string }) {
  return (
    <span className="editorial-offer__cell">
      <strong>{pad2(value)}</strong>
      <small>{label}</small>
    </span>
  );
}