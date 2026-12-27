import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { field, scalar, toIds } from '../../lib/blockData';

type RawReel = Record<string, unknown>;

export interface ReelsShowcaseData {
  title?: string;
  subtitle?: string;
  reels?: RawReel[];
  [key: string]: unknown;
}

interface Reel {
  key: string;
  video: string;
  poster?: string;
  productId: number;
  caption: string;
}

const imageUrl = (value: unknown) => {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'url' in value) return String((value as { url?: string }).url || '');
  return '';
};

/** Short vertical videos the merchant uploads, each linked to one product. */
export function ReelsShowcase({ data }: { data: ReelsShowcaseData }) {
  const { t } = useTranslation();
  const reels: Reel[] = (Array.isArray(data.reels) ? data.reels : [])
    .map((raw, index) => ({
      key: `reel-${index}`,
      video: scalar(field(raw, 'video')),
      poster: imageUrl(field(raw, 'poster')),
      productId: toIds(field(raw, 'product'))[0] ?? 0,
      caption: scalar(field(raw, 'caption')) || scalar(field(raw, 'title')),
    }))
    .filter((reel) => reel.video);

  const ids = [...new Set(reels.map((reel) => reel.productId).filter(Boolean))];
  const { data: result } = useQuery({
    ...productApi.queries.list({ source: 'selected', sourceValue: ids, perPage: Math.max(1, ids.length) }),
    enabled: ids.length > 0,
    staleTime: 300_000,
  });
  const byId = new Map<number, Product>((result?.items ?? []).map((item) => [Number(item.id), item]));

  if (reels.length === 0) return null;

  return (
    <section className="editorial-reels container" aria-labelledby="reels-title">
      <header className="editorial-reels__head">
        <h2 id="reels-title" className="editorial-title">
          {scalar(data.title) || t('blocks.reels.title', 'In motion')}
        </h2>
        <p className="editorial-lede">{scalar(data.subtitle) || t('blocks.reels.subtitle', 'Pieces that move, pieces that wait for you.')}</p>
      </header>

      <div className="editorial-reels__row">
        {reels.map((reel) => (
          <ReelCard key={reel.key} reel={reel} product={byId.get(reel.productId)} />
        ))}
      </div>
    </section>
  );
}

function ReelCard({ reel, product }: { reel: Reel; product?: Product }) {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const play = (force = false) => {
    const video = videoRef.current;
    if (!video) return;
    if (!force && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    void video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  const pause = () => {
    videoRef.current?.pause();
    setPlaying(false);
  };

  return (
    <figure className="editorial-reel">
      <div className="editorial-reel__frame" onPointerEnter={() => play()} onPointerLeave={pause}>
        <video
          ref={videoRef}
          className="editorial-reel__video"
          src={reel.video}
          poster={reel.poster || undefined}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={reel.caption || (product?.name ?? t('blocks.reels.video', 'Product video'))}
        />
        <button
          type="button"
          className="editorial-reel__play"
          aria-label={playing ? t('blocks.reels.pause', 'Pause video') : t('blocks.reels.play', 'Play video')}
          onClick={playing ? pause : () => play(true)}
        >
          <span aria-hidden="true">{playing ? <svg viewBox="0 0 16 16"><rect x="2" y="2" width="4" height="12" /><rect x="10" y="2" width="4" height="12" /></svg> : <svg viewBox="0 0 16 16"><path d="M3 1.5 14 8 3 14.5Z" /></svg>}</span>
        </button>
      </div>
      {product && (
        <Link to={product.url} className="editorial-reel__product">
          <Image src={product.image?.url} alt="" width={56} height={56} />
          <span>
            <strong>{product.name}</strong>
            <small>{t('blocks.reels.shop', 'Shop this piece')}</small>
          </span>
        </Link>
      )}
      {reel.caption && <figcaption>{reel.caption}</figcaption>}
    </figure>
  );
}