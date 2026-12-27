import { useEffect, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

/** Floating back-to-top control, mounted at `body:end`. */
export function BackToTop() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () =>
      setVisible(
        Math.max(
          window.scrollY || 0,
          document.documentElement.scrollTop || 0,
          document.body?.scrollTop || 0
        ) > 400
      );
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => window.removeEventListener('scroll', onScroll, true);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if ((document.body?.scrollTop || 0) > 0) {
      document.body.scrollTo?.({ top: 0, behavior: 'smooth' });
    }
    if ((document.documentElement?.scrollTop || 0) > 0) {
      document.documentElement.scrollTo?.({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      className={`back-to-top${visible ? ' is-visible' : ''}`}
      aria-label={t('blocks.footer.scroll_to_top', 'Back to top')}
      onClick={scrollToTop}
    >
      <span aria-hidden="true" className="back-to-top__arrow" />
    </button>
  );
}
