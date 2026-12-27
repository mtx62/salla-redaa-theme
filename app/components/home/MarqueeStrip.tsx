import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { field, scalar } from '../../lib/blockData';

interface MarqueeItem {
  text?: string;
}

export interface MarqueeStripData {
  items?: MarqueeItem[];
  text?: string;
  [key: string]: unknown;
}

/** `home.marquee-strip` — a band of oversized scrolling phrases. */
export function MarqueeStrip({ data }: { data: MarqueeStripData }) {
  const { t } = useTranslation();
  const items = Array.isArray(data.items)
    ? data.items.map((item) => scalar(field(item as Record<string, unknown>, 'text'))).filter(Boolean)
    : [];
  const fallback = scalar(data.text) || t('blocks.marquee.text', 'Timeless pieces for every day');
  const phrases = items.length ? items : [fallback];
  const loop = [...phrases, ...phrases];

  return (
    <section className="editorial-marquee" aria-label={phrases[0]}>
      <div className="editorial-marquee__track">
        {loop.map((phrase, index) => (
          // A static merchant list; duplicate set is for the seamless loop.
          // react-doctor-disable-next-line react-doctor/no-array-index-as-key
          <span className="editorial-marquee__item" key={`${index}-${phrase}`} aria-hidden={index >= phrases.length}>
            <span>{phrase}</span>
            <span className="editorial-marquee__ornament" aria-hidden="true" />
          </span>
        ))}
      </div>
    </section>
  );
}
