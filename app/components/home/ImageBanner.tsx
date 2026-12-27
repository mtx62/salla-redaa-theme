import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { scalar } from '../../lib/blockData';

export interface ImageBannerData {
  image?: string;
  mobile_image?: string;
  title?: string;
  subtitle?: string;
  btn_label?: string;
  btn_url?: string;
  btn_label_2?: string;
  btn_url_2?: string;
  in_container?: boolean;
  [key: string]: unknown;
}

/** `home.image-banner` — a full-width photographic banner with a centered offer. */
export function ImageBanner({ data }: { data: ImageBannerData }) {
  const image = scalar(data.image);
  if (!image) return null;
  const mobileImage = scalar(data.mobile_image) || image;
  const title = scalar(data.title);
  const subtitle = scalar(data.subtitle);
  const btnLabel = scalar(data.btn_label);
  const btnUrl = scalar(data.btn_url);
  const btnLabel2 = scalar(data.btn_label_2);
  const btnUrl2 = scalar(data.btn_url_2);

  return (
    <section className={`editorial-image-banner${data.in_container ? ' is-boxed' : ''}`}>
      <picture className="editorial-image-banner__media">
        <source media="(max-width: 767px)" srcSet={mobileImage} />
        <Image src={image} alt={title} width={1600} height={620} className="editorial-image-banner__img" />
      </picture>
      <div className="editorial-image-banner__shade" aria-hidden="true" />
      <div className="editorial-image-banner__content">
        {title && <h2 className="editorial-image-banner__title">{title}</h2>}
        {subtitle && <p className="editorial-image-banner__subtitle">{subtitle}</p>}
        {(btnLabel || btnLabel2) && (
          <div className="editorial-image-banner__actions">
            {btnLabel && (
              <Link to={btnUrl || '/'} className="editorial-image-banner__btn">
                {btnLabel}
              </Link>
            )}
            {btnLabel2 && (
              <Link to={btnUrl2 || '/'} className="editorial-image-banner__btn editorial-image-banner__btn--ghost">
                {btnLabel2}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
