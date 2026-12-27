import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product as productApi, type ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { ProductCard } from './ProductCard';
import { completeLookSource } from './ProductExtras';

/**
 * Complete the look: pieces that finish the look. The merchant points one tag
 * at the styling set; with no tag set we fall back to Salla's related list so
 * the section still earns its place.
 */
export function CompleteTheLook({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const { hasTag, tagId } = completeLookSource(settings?.complementary_tag);
  const source: ProductsListSource = hasTag ? 'tags' : 'related';
  const sourceValue = hasTag ? [tagId] : [product.id];
  const customTitle = typeof settings?.complementary_title === 'string' ? settings.complementary_title.trim() : '';
  const title = customTitle || t('product.complete_the_look', 'Complete the look');

  const { data: result, isPending } = useQuery({
    ...productApi.queries.list({ source, sourceValue, perPage: 8 }),
    staleTime: 300_000,
  });

  const items = (result?.items ?? []).filter((item) => Number(item.id) !== Number(product.id)).slice(0, 4);
  if (isPending || items.length === 0) return null;

  return (
    <section className="editorial-complete container" aria-labelledby="complete-look-title">
      <header className="editorial-complete__head">
        <h2 id="complete-look-title" className="editorial-title">{title}</h2>
        <p className="editorial-lede">{t('product.complete_the_look_lede', 'Pieces chosen to finish the one you picked.')}</p>
      </header>
      <div className="editorial-complete__grid">
        {items.map((item) => <ProductCard key={item.id} product={item} />)}
      </div>
    </section>
  );
}