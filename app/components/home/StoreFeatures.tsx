import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

export interface StoreFeatureItem {
  title?: string;
  description?: string;
  text?: string;
  icon?: string;
  [key: string]: unknown;
}

export interface StoreFeaturesProps {
  data?: { features?: StoreFeatureItem[]; [key: string]: unknown };
}

/** Generic Store service features (Matches generic store-tailwindcss-final). */
export const StoreFeatures = memo(function StoreFeatures({ data }: StoreFeaturesProps) {
  const { t } = useTranslation();

  const defaultFeatures: StoreFeatureItem[] = [
    {
      title: t('blocks.features.delivery_title', 'Fast & Secure Delivery'),
      description: t('blocks.features.delivery_description', 'Free home delivery'),
      icon: '/images/service/1.png',
    },
    {
      title: t('blocks.features.guarantee_title', 'Money back Guarantee'),
      description: t('blocks.features.guarantee_description', 'With 15-day money policy'),
      icon: '/images/service/2.png',
    },
    {
      title: t('blocks.features.return_title', '24 Hours Return Policy'),
      description: t('blocks.features.return_description', 'Quick return policy'),
      icon: '/images/service/3.png',
    },
    {
      title: t('blocks.features.support_title', 'Quality Support'),
      description: t('blocks.features.support_description', '24/7 live support'),
      icon: '/images/service/4.png',
    },
  ];

  const rawFeatures = data?.features;
  const hasValidFeatures =
    Array.isArray(rawFeatures) &&
    rawFeatures.length > 0 &&
    typeof rawFeatures[0] === 'object' &&
    Boolean(rawFeatures[0]?.title || (rawFeatures[0] as Record<string, unknown>)?.['features.title']);

  const features: StoreFeatureItem[] = hasValidFeatures
    ? rawFeatures.map((item, index: number) => ({
        title: (item.title || (item['features.title'] as string) || '') as string,
        description: (item.description || item.text || (item['features.description'] as string) || '') as string,
        icon: (item.icon || (item['features.icon'] as string) || `/images/service/${(index % 4) + 1}.png`) as string,
      }))
    : defaultFeatures;

  return (
    <section className="section-service py-[50px] max-[1199px]:py-[35px]">
      <div className="container">
        <div className="store-services">
          {features.map((item, index) => (
            <div key={`${item.title || index}`} className="store-services__item">
              <div className="store-services__icon">
                {item.icon && !/^(https?:\/\/|\/)/.test(item.icon) ? (
                  <i className={item.icon} aria-hidden="true" />
                ) : (
                  <img
                    src={item.icon || `/images/service/${(index % 4) + 1}.png`}
                    alt={item.title || ''}
                    width={48}
                    height={48}
                    loading="lazy"
                  />
                )}
              </div>
              {item.title && <h3>{item.title}</h3>}
              {(item.description || item.text) && <p>{item.description || item.text}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
