import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { scalar } from '../../lib/blockData';

/** Top announcement strip — flat accent band with a scrolling message. */
export function AnnouncementMarquee() {
  const { theme } = useTwilight();
  const { t } = useTranslation();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  if (settings?.announcement_enabled === false) return null;

  const custom = scalar(settings?.announcement_text);
  const message = custom || t('blocks.header.announcement', 'Fast delivery to all regions | 100% authentic products');
  const parts = message
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
  const loop = [...parts, ...parts];

  return (
    <div className="announcement-marquee" role="region" aria-label={parts[0] || message}>
      <div className="announcement-marquee__track">
        {loop.map((part, index) => (
          // Repeated phrases drive the seamless marquee.
          // react-doctor-disable-next-line react-doctor/no-array-index-as-key
          <span className="announcement-marquee__item" key={`${index}-${part}`} aria-hidden={index >= parts.length}>
            <span>{part}</span>
            <span className="announcement-marquee__ornament" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
