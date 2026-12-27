import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getActiveCurrency } from '@salla.sa/twilight-theme-engine/api/client';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { CurrencySymbol, Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { ProductCardPrice } from '../product';
import { scalar, toIds } from '../../lib/blockData';

export interface LookTableData {
  title?: string;
  subtitle?: string;
  note?: string;
  products?: unknown;
  [key: string]: unknown;
}

type CartSdk = {
  cart?: { addItem?: (id: number | string, quantity?: number) => Promise<unknown> };
};

const cart = () => (window.salla as unknown as CartSdk | undefined)?.cart;
const amount = (product: { is_on_sale?: boolean; sale_price?: unknown; price?: unknown }) => {
  const value = product.is_on_sale ? product.sale_price : product.price;
  const parsed = Number(String(value ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
};

/**
 * The look table: the pieces of one outfit laid out like a bill of sale, with a
 * running total and a single action that adds the whole look to the cart.
 */
export function LookTable({ data }: { data: LookTableData }) {
  const { t, locale } = useTranslation();
  const ids = toIds(data.products).slice(0, 6);
  const { data: result, isPending } = useQuery({
    ...productApi.queries.list({ source: 'selected', sourceValue: ids, perPage: Math.max(1, ids.length) }),
    enabled: ids.length > 0,
    staleTime: 300_000,
  });
  const byId = new Map((result?.items ?? []).map((item) => [Number(item.id), item]));
  const items = ids.map((id) => byId.get(id)).filter((item): item is NonNullable<typeof item> => !!item);

  const [state, setState] = useState<'idle' | 'adding' | 'done' | 'error'>('idle');
  const total = items.reduce((sum, item) => sum + amount(item), 0);
  const currency = getActiveCurrency(items[0]?.currency);
  const title = scalar(data.title);
  const subtitle = scalar(data.subtitle);
  const note = scalar(data.note);

  async function addLook() {
    const sdk = cart();
    if (!sdk?.addItem || items.length === 0) {
      setState('error');
      return;
    }
    setState('adding');
    try {
      for (const item of items) await sdk.addItem(Number(item.id), 1);
      setState('done');
    } catch {
      setState('error');
    }
  }

  if (ids.length === 0) return null;
  if (!isPending && items.length === 0) return null;

  return (
    <section className="look-table container" aria-labelledby="look-table-title">
      <header className="look-table__head">
        <p className="look-table__folio" aria-hidden="true">
          02
        </p>
        <h2 id="look-table-title" className="look-table__title">
          {title || t('blocks.lookTable.title', 'The look table')}
        </h2>
        {subtitle && <p className="look-table__lede">{subtitle}</p>}
      </header>

      <div className={`look-table__spread${isPending ? ' is-loading' : ''}`}>
        <ol className="look-table__list" aria-busy={isPending}>
          {isPending
            ? ids.map((id) => <li key={id} className="look-table__row look-table__row--skeleton" aria-hidden="true" />)
            : items.map((item, index) => (
                <li key={item.id} className="look-table__row">
                  <span className="look-table__index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <Link to={item.url} className="look-table__thumb">
                    <Image
                      src={item.image?.url}
                      alt={item.image?.alt || item.name}
                      width={120}
                      height={160}
                      sizes="72px"
                    />
                  </Link>
                  <div className="look-table__piece">
                    <Link to={item.url} className="look-table__name">
                      {item.name}
                    </Link>
                    <ProductCardPrice product={item} />
                  </div>
                </li>
              ))}
        </ol>

        <aside className="look-table__bill" aria-live="polite">
          <p className="look-table__bill-label">{t('blocks.lookTable.total', 'Look total')}</p>
          <p className="look-table__total" dir="ltr">
            <CurrencySymbol currency={currency} />
            <span>{total.toLocaleString(locale === 'ar' ? 'ar-SA' : 'en-US')}</span>
          </p>
          {note && <p className="look-table__note">{note}</p>}
          <button
            type="button"
            className="look-table__add"
            onClick={addLook}
            disabled={state === 'adding' || state === 'done'}
          >
            {state === 'done'
              ? t('blocks.lookTable.added', 'Look added to cart')
              : state === 'error'
                ? t('blocks.lookTable.error', 'Some pieces could not be added. Open each piece to add it.')
                : t('blocks.lookTable.addAll', 'Add the whole look')}
          </button>
          <p className="look-table__count">
            {t('blocks.lookTable.count', 'Pieces')}: {items.length}
          </p>
        </aside>
      </div>
    </section>
  );
}