import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { ProductCardPrice } from '../product';
import { field, percent, scalar, toIds } from '../../lib/blockData';

export interface LookbookPoint {
  product?: unknown;
  x?: unknown;
  y?: unknown;
  label?: unknown;
}

export interface LookbookData {
  image?: { url?: string; alt?: string } | string;
  title?: string;
  subtitle?: string;
  points?: LookbookPoint[];
  [key: string]: unknown;
}

type RawPoint = Record<string, unknown>;

const pointProductId = (point: RawPoint) => toIds(field(point, 'product'))[0];
const imageUrl = (image: LookbookData['image']) => (typeof image === 'string' ? image : image?.url);

/**
 * Shoppable lookbook: one editorial photograph, merchant-placed pins. Each pin
 * opens the product it points at, so the customer shops the styling instead of
 * hunting the catalogue.
 */
export function Lookbook({ data }: { data: LookbookData }) {
  const { t } = useTranslation();
  const image = imageUrl(data.image);
  const rawPoints = Array.isArray(data.points) ? (data.points as RawPoint[]) : [];
  const points = rawPoints
    .map((point, index) => ({
      index,
      id: pointProductId(point),
      x: percent(field(point, 'x'), 50),
      y: percent(field(point, 'y'), 50),
      label: scalar(field(point, 'label')),
    }))
    .filter((point) => point.id > 0);
  const ids = [...new Set(points.map((point) => point.id))];

  const { data: result } = useQuery({
    ...productApi.queries.list({ source: 'selected', sourceValue: ids, perPage: Math.max(1, ids.length) }),
    enabled: ids.length > 0,
    staleTime: 300_000,
  });
  const products = result?.items ?? [];
  const byId = new Map(products.map((item) => [Number(item.id), item]));

  const [active, setActive] = useState<number | null>(null);
  const activePoint = active === null ? undefined : points.find((point) => nodeKey(point) === active);
  const activeProduct = activePoint ? byId.get(activePoint.id) : undefined;

  useEffect(() => {
    if (!activePoint) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [activePoint]);

  if (!image || points.length === 0) return null;
  const title = scalar(data.title);
  const subtitle = scalar(data.subtitle);

  return (
    <section className="editorial-lookbook container" aria-labelledby="lookbook-title">
      <header className="editorial-lookbook__head">
        <h2 id="lookbook-title" className="editorial-title">
          {title || t('blocks.lookbook.title', 'Shop the look')}
        </h2>
        {subtitle && <p className="editorial-lede">{subtitle}</p>}
      </header>

      <div className="editorial-lookbook__stage">
        <Image
          src={image}
          alt={typeof data.image === 'string' ? title : data.image?.alt || title}
          width={1600}
          height={1100}
          sizes="(min-width: 1200px) 1160px, 100vw"
          className="editorial-lookbook__photo"
        />
        {points.map((point) => {
          const product = byId.get(point.id);
          const key = nodeKey(point);
          const name = product?.name || point.label || t('blocks.lookbook.product', 'Product');
          return (
            <button
              key={key}
              type="button"
              className={`editorial-lookbook__pin${active === key ? ' is-active' : ''}`}
              style={{ insetInlineStart: `${point.x}%`, top: `${point.y}%` }}
              aria-label={`${t('blocks.lookbook.show_product', 'Show product')}: ${name}`}
              aria-expanded={active === key}
              onClick={() => setActive(active === key ? null : key)}
            >
              <span aria-hidden="true">{point.index + 1}</span>
            </button>
          );
        })}

        {activePoint && activeProduct && (
          <div
            className={`editorial-lookbook__card${activePoint.y > 58 ? ' is-above' : ' is-below'}`}
            style={{ insetInlineStart: `${clampCard(activePoint.x)}%`, top: `${activePoint.y}%` }}
          >
            <button
              type="button"
              className="editorial-lookbook__close"
              aria-label={t('blocks.header.close', 'Close')}
              onClick={() => setActive(null)}
            >
              ×
            </button>
            <Link to={activeProduct.url} className="editorial-lookbook__card-link">
              <Image
                src={activeProduct.image?.url}
                alt={activeProduct.image?.alt || activeProduct.name}
                width={160}
                height={200}
                className="editorial-lookbook__thumb"
              />
              <span>
                <strong>{activeProduct.name}</strong>
                <ProductCardPrice product={activeProduct} />
              </span>
            </Link>
          </div>
        )}
      </div>
      <p className="editorial-lookbook__hint">{t('blocks.lookbook.hint', 'Tap the points to explore the pieces')}</p>
    </section>
  );
}

const nodeKey = (point: { index: number }) => point.index;
const clampCard = (x: number) => Math.min(82, Math.max(18, x));