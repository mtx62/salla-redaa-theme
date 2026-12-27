import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { scalar, toIds } from '../../lib/blockData';

export interface AtelierCoverData {
  title?: string;
  subtitle?: string;
  issue_label?: string;
  image?: { url?: string; alt?: string } | string;
  cta_label?: string;
  cta_link?: string;
  note?: string;
  product?: unknown;
  [key: string]: unknown;
}

const imageUrl = (image: AtelierCoverData['image']) => (typeof image === 'string' ? image : image?.url);

/**
 * The issue cover. One photograph, one sentence, one way in — set as the front
 * of a magazine rather than a hero with a headline stacked over a stock photo.
 */
export function AtelierCover({ data }: { data: AtelierCoverData }) {
  const { t } = useTranslation();
  const image = imageUrl(data.image);
  const title = scalar(data.title);
  const subtitle = scalar(data.subtitle);
  const issue = scalar(data.issue_label);
  const note = scalar(data.note);
  const ctaLabel = scalar(data.cta_label);
  const ctaLink = scalar(data.cta_link);
  const featuredId = toIds(data.product)[0];

  const { data: featured } = useQuery({
    ...productApi.queries.detail(String(featuredId)),
    enabled: featuredId > 0,
    staleTime: 300_000,
  });

  return (
    <section className="atelier-cover" aria-labelledby="atelier-cover-title">
      <div className="atelier-cover__spread container">
        <div className="atelier-cover__masthead">
          {issue && <p className="atelier-cover__issue">{issue}</p>}
          <h1 id="atelier-cover-title" className="atelier-cover__title">
            {title || t('blocks.cover.title', 'The first issue')}
          </h1>
          {subtitle && <p className="atelier-cover__lede">{subtitle}</p>}
          <div className="atelier-cover__actions">
            {(ctaLabel || ctaLink) && (
              <Link to={ctaLink || '/products'} className="atelier-cover__cta">
                {ctaLabel || t('blocks.cover.shop', 'Shop the issue')}
              </Link>
            )}
            {featured && (
              <Link to={featured.url} className="atelier-cover__link">
                {t('blocks.cover.featured', 'Cover piece')}
              </Link>
            )}
          </div>
        </div>

        {image && (
          <figure className="atelier-cover__print">
            <Image
              src={image}
              alt={typeof data.image === 'string' ? title : data.image?.alt || title}
              width={1200}
              height={1600}
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="atelier-cover__photo"
            />
            {note && <figcaption className="atelier-cover__caption">{note}</figcaption>}
          </figure>
        )}

        <p className="atelier-cover__folio" aria-hidden="true">
          01
        </p>
      </div>
    </section>
  );
}