import { memo } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { scalar } from '../../lib/blockData';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { SallaSocial } from '@salla.sa/twilight-components-react/social';
import { SallaMenu } from '@salla.sa/twilight-components-react/menu';
import { SallaPayments } from '@salla.sa/twilight-components-react/payments';
import { SallaTrustBadges } from '@salla.sa/twilight-components-react/trust-badges';

/** Saudi Business Center (SBC) logo URL */
const SBC_ICON_URL = 'https://cdn.salla.network/images/sbc.png?v=2.0.5';
/** Salla Value Added Tax (VAT) badge URL */
const TAX_ICON_URL =
  'https://cdn.salla.network/cdn-cgi/image/fit=scale-down,width=70,height=70,onerror=redirect,format=auto/images/tax.png?v=2.0.5';

type PolicyLink = { href: string; label?: string; key?: string };

const defaultPolicyLinks: PolicyLink[] = [
  { href: '/pages/privacy-policy', key: 'privacy' },
  { href: '/pages/terms-and-conditions', key: 'terms' },
  { href: '/pages/refund-policy', key: 'refund' },
  { href: '/pages/faq', key: 'faq' },
];

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;

/** Resolve the merchant-picked policy links setting into hrefs/labels. */
function resolvePolicyLinks(raw: unknown): PolicyLink[] {
  if (raw === undefined || raw === null) return defaultPolicyLinks;
  const container = asRecord(raw);
  const list = Array.isArray(raw)
    ? raw
    : container && Array.isArray(container.source_value)
      ? (container.source_value as unknown[])
      : container && (container.value || container.key || container.url)
        ? [container]
        : [];
  const resolved: (PolicyLink | null)[] = list.map((entry) => {
      const item = asRecord(entry);
      const inner = asRecord(item?.value) ?? asRecord(item?.key) ?? asRecord(item?.url);
      const href =
        scalar(item?.url) ||
        scalar(inner?.url) ||
        scalar(inner?.href) ||
        scalar(item?.value) ||
        scalar(item?.key);
      if (!href) return null;
      const label =
        scalar(item?.label) ||
        scalar(inner?.label) ||
        scalar(inner?.name) ||
        scalar(inner?.title) ||
        undefined;
      const key = scalar(item?.key);
      const target = href.startsWith('http') || href.startsWith('/') ? href : `/pages/${href}`;
      return { href: target, label, key };
    });
  return resolved.filter((link): link is PolicyLink => Boolean(link));
}

function useSafeTwilight() {
  try {
    return useTwilight();
  } catch {
    return { store: {}, theme: { settings: {} } } as unknown as ReturnType<typeof useTwilight>;
  }
}

/**
 * Storefront footer — centered About block with social row, three link
 * columns (footer menu, policies, contacts) and a bottom bar with payments.
 * All merchant data (description, contacts, certificate, tax, menu, social,
 * trust badges, apps) stays intact; apps render through installed widgets.
 */
export const ThemeFooter = memo(function ThemeFooter() {
  const { store, theme } = useSafeTwilight();
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  const isDark = !!theme?.settings?.footer_is_dark;

  const sbcId = store?.settings?.certificate?.id;
  const taxNumber = store?.settings?.tax?.number;
  const taxCertificate = store?.settings?.tax?.certificate;
  const phone = store?.contacts?.phone;
  const email = store?.contacts?.email;
  const description = store?.description || '';
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const policyLinks = resolvePolicyLinks(settings?.footer_policy_links);

  return (
    <footer
      className={`store-footer generic-store-footer${isDark ? ' footer-is-dark' : ''}`}
      suppressHydrationWarning
    >
      <HookSlot name="footer:start" />

      <div className="container store-footer__inner">
        <div className="store-footer__about">
          <h2 className="store-footer__about-title">
            {t('blocks.footer.about', 'About Us')}
          </h2>
          {description && (
            <div
              className="store-footer__about-desc"
              // Merchant-authored HTML, mirrors the Twig theme's `store.description|raw`.
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
          <div className="store-footer__social">
            <SallaSocial className="store-footer__social-links" />
          </div>
        </div>

        <div className="store-footer__columns">
          <div className="store-footer__col">
            <h3 className="store-footer__col-title">
              {t('blocks.footer.quick_links', 'Quick Links')}
            </h3>
            <SallaMenu
              source="footer"
              className="store-footer__menu store-footer__menu--stacked"
              suppressHydrationWarning
            />
          </div>

          {policyLinks.length > 0 && (
            <div className="store-footer__col">
              <h3 className="store-footer__col-title">
                {t('blocks.footer.customer_service', 'Customer Service')}
              </h3>
              <ul className="store-footer__list">
                {policyLinks.map((link, index) => {
                  const fallback =
                    link.key === 'privacy'
                      ? 'Privacy Policy'
                      : link.key === 'terms'
                        ? 'Terms & Conditions'
                        : link.key === 'refund'
                          ? 'Refund Policy'
                          : link.key === 'faq'
                            ? 'FAQ'
                            : link.href;
                  const label = link.label || (link.key ? t(`blocks.footer.${link.key}`, fallback) : fallback);
                  const external = link.href.startsWith('http');
                  return (
                    // Policy rows can repeat in merchant data; index keeps keys unique.
                    // react-doctor-disable-next-line react-doctor/no-array-index-as-key
                    <li key={`${index}-${link.href}`}>
                      {external ? (
                        <a href={link.href} className="store-footer__link" target="_blank" rel="noopener noreferrer">
                          {label}
                        </a>
                      ) : (
                        <Link to={link.href} className="store-footer__link">
                          {label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="store-footer__col store-footer__col--contact">
            <h3 className="store-footer__col-title">
              {t('blocks.footer.contact_us', 'Contact Us')}
            </h3>
            <ul className="store-footer__list">
              {phone && (
                <li>
                  <a href={`tel:${phone}`} className="store-footer__link" dir="ltr">
                    {phone}
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a href={`mailto:${email}`} className="store-footer__link">
                    {email}
                  </a>
                </li>
              )}
              {store?.url && (
                <li>
                  <a href={store.url} className="store-footer__link" dir="ltr">
                    {store.url.replace(/^https?:\/\//, '')}
                  </a>
                </li>
              )}
            </ul>

            {(sbcId || taxNumber) && (
              <div className="store-footer__badges">
                {sbcId && (
                  <a
                    href={`https://eauthenticate.saudibusiness.gov.sa/certificate-details/${encodeURIComponent(sbcId)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="store-footer-sbc"
                    className="store-footer__sbc"
                  >
                    <img src={SBC_ICON_URL} alt="SBC" width={56} height={40} loading="lazy" decoding="async" />
                    <span>
                      <span className="store-footer__badge-muted">
                        {t('blocks.footer.sbc_trusted_by', 'Trusted by')}
                      </span>
                      <b>{t('blocks.footer.sbc_platform', 'Business Platform')}</b>
                    </span>
                  </a>
                )}
                {taxNumber && (
                  <div className="store-footer__tax" data-testid="store-footer-tax">
                    <img src={TAX_ICON_URL} alt="VAT" width={40} height={50} loading="lazy" decoding="async" />
                    <span>
                      <span className="store-footer__badge-muted">
                        {t('common.elements.tax_number', 'Tax Number')}
                      </span>
                      {taxCertificate ? (
                        <a href={taxCertificate} target="_blank" rel="noopener noreferrer">
                          {taxNumber}
                        </a>
                      ) : (
                        <b>{taxNumber}</b>
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}
            <SallaTrustBadges />
          </div>
        </div>

        <div className="store-footer__bottom">
          <div className="store-footer__copyright">
            © {year}{' '}
            <a href="/" className="store-footer__brand-link">
              {store?.name || 'Store'}
            </a>
            . {t('blocks.footer.copyright', 'All rights reserved')}.
          </div>
          <div className="store-footer__payments">
            <SallaPayments />
          </div>
        </div>
      </div>

      <HookSlot name="footer:end" />
    </footer>
  );
});
