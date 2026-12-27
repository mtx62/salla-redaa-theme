import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product as productApi, type ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductsListSkeleton } from '@salla.sa/twilight-components-react';
import { ProductCard } from '../product';
import { field, scalar, toIds } from '../../lib/blockData';

type RawTab = Record<string, unknown>;
type CollectionSource = 'categories' | 'tags' | 'selected' | 'latest' | 'sales' | 'top-rated';

const TYPE_TO_SOURCE: Record<string, CollectionSource> = {
  category: 'categories',
  tag: 'tags',
  chosen_products: 'selected',
  latest_products: 'latest',
  best_selling: 'sales',
  top_rated_products: 'top-rated',
};

export interface SeasonalCollectionsData {
  title?: string;
  subtitle?: string;
  per_page?: string | number;
  tabs?: RawTab[];
  [key: string]: unknown;
}

interface Tab {
  key: string;
  label: string;
  source?: CollectionSource;
  sourceValue?: number[];
}

function resolveTab(raw: RawTab, index: number): Tab {
  const label = scalar(field(raw, 'title')) || scalar(field(raw, 'label'));
  const source = TYPE_TO_SOURCE[scalar(field(raw, 'type'))] || 'selected';
  const sourceValue =
    source === 'categories'
      ? toIds(field(raw, 'category'))
      : source === 'tags'
        ? toIds(field(raw, 'tag'))
        : source === 'selected'
          ? toIds(field(raw, 'products'))
          : undefined;
  return { key: `tab-${index}`, label, source, sourceValue };
}

const valid = (tab: Tab) => !!tab.source && (!['categories', 'tags', 'selected'].includes(tab.source) || !!tab.sourceValue?.length);

/** Seasonal edit: merchant-named tabs (summer, winter, occasions) each pointing at a category or a hand-picked set. */
export function SeasonalCollections({ data }: { data: SeasonalCollectionsData }) {
  const { t } = useTranslation();
  const tabs = useMemo(
    () => (Array.isArray(data.tabs) ? data.tabs.map(resolveTab) : []).filter(valid).slice(0, 6),
    [data.tabs]
  );
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const active = tabs.find((tab) => tab.key === activeKey) || tabs[0];
  const perPage = Math.min(12, Math.max(2, Number(data.per_page) || 8));

  const { data: result, isPending } = useQuery({
    ...productApi.queries.list({
      source: active?.source as ProductsListSource,
      sourceValue: active?.sourceValue,
      perPage,
    }),
    enabled: !!active,
    staleTime: 300_000,
  });

  if (!active) return null;
  const items = (result?.items ?? []).slice(0, perPage);

  return (
    <section className="editorial-collections container" aria-labelledby="collections-title">
      <header className="editorial-collections__head">
        <h2 id="collections-title" className="editorial-title">
          {scalar(data.title) || t('blocks.collections.title', 'Seasonal edits')}
        </h2>
        {scalar(data.subtitle) && <p className="editorial-lede">{scalar(data.subtitle)}</p>}
      </header>

      {tabs.length > 1 && (
        <div className="editorial-collections__tabs" role="tablist" aria-label={t('blocks.collections.title', 'Seasonal edits')}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`${tab.key}-tab`}
              aria-selected={tab.key === active.key}
              aria-controls={`${tab.key}-panel`}
              className={tab.key === active.key ? 'is-active' : ''}
              onClick={() => setActiveKey(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div
        id={`${active.key}-panel`}
        role="tabpanel"
        aria-labelledby={`${active.key}-tab`}
        className="editorial-collections__grid"
      >
        {isPending ? (
          <ProductsListSkeleton />
        ) : items.length === 0 ? (
          <p className="editorial-empty">{t('blocks.collections.empty', 'No products in this collection yet.')}</p>
        ) : (
          items.map((item) => <ProductCard key={item.id} product={item} />)
        )}
      </div>
    </section>
  );
}