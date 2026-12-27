import { lazy } from 'react';
import { createRouter } from '@salla.sa/twilight-theme-engine/tanstack';
import { registry } from '@salla.sa/twilight-theme-engine';
import {
  registerHomeComponents,
  registerHomeComponentConfig,
  DefaultHomeComponents,
} from '@salla.sa/twilight-theme-engine/routes/home';
import { SliderSkeleton } from '@salla.sa/twilight-components-react';
import { routeTree } from './routeTree.gen';
import {
  Brands,
  CustomTestimonials,
  EnhancedSlider,
  FeaturedProducts,
  featuredProductsConfig,
  FixedProducts,
  MainLinks,
  PhotosSlider,
  ProductsSlider,
  SliderProductsWithHeader,
  EnhancedSquareBanners,
  StoreFeatures,
  AtelierCover,
  LookTable,
  Lookbook,
  SeasonalCollections,
  ReelsShowcase,
  LimitedOffer,
  CouponBand,
  ImageBanner,
  MarqueeStrip,
  Newsletter,
} from './components/home';
import { Blog } from './components/home/Blog';
import {
  FeaturedProductsSpecialOffer,
  FeaturedProductsWithSpecialProduct,
} from './components/home/FeaturedProducts';
import { PhotosSliderWithText } from './components/home/PhotosSliderWithText';
import { registerThemeHooks } from './hooks';
import { ProductCard } from './components/product/ProductCard';
import { ProductListSkeleton } from './components/product/ProductListSkeleton';

const ProductListPage = lazy(() =>
  import('./components/product/ProductListPage').then((m) => ({ default: m.ProductListPage }))
);

registry.register('product:card', ProductCard);
registry.override('product:card', ProductCard);

// Register theme-level hooks (AddProductToast, DigitalFilesSettings, etc.)
registerThemeHooks();

registry.register('product:list-page', ProductListPage);
registry.register('product:list-skeleton', ProductListSkeleton);

registerHomeComponents({
  ...DefaultHomeComponents,
  brands: Brands,
  'enhanced-slider': EnhancedSlider,
  'custom-testimonials': CustomTestimonials,
  'main-links': MainLinks,
  'square-links': MainLinks,
  // Replaces the engine Swiper with the theme's scroll carousel (home block +
  // the product page's "similar products" `best-offers-<n>-slider`).
  'products-slider': ProductsSlider,
  // Replaces the engine Swiper with the theme's scroll carousel — same
  // progress bar + arrows as testimonials/products, cards instead of a thin
  // full-width banner strip.
  'photos-slider': PhotosSlider,
  'photos-slider-with-text': PhotosSliderWithText,
  // The renderer checks `home:featured-products:<view_style>` before the bare
  // key (theme-engine `HomePageRenderer.getComponentByPath`), and
  // `...DefaultHomeComponents` above still has the engine's own component
  // registered under the three literal `styleN` variants — leaving those out
  // here would mean only view_style-less / unrecognised blocks ever reach
  // this component, and every `style1`/`style2`/`style3` block keeps
  // rendering the broken engine variants this fork exists to replace.
  'featured-products': FeaturedProducts,
  'featured-products:style1': FeaturedProducts,
  'featured-products:style2': FeaturedProducts,
  'featured-products:style3': FeaturedProducts,
  // The block's other two layouts, each its own block.
  'featured-products-special-offer': FeaturedProductsSpecialOffer,
  'featured-products-special-product': FeaturedProductsWithSpecialProduct,
  // Fork of the engine block so its grid renders the theme's ProductCard wrapper.
  'fixed-products': FixedProducts,
  'slider-products-with-header': SliderProductsWithHeader,
  'enhanced-square-banners': EnhancedSquareBanners,
  'store-features': StoreFeatures,
  'home.store-features': StoreFeatures,
  blog: Blog,
  'atelier-cover': AtelierCover,
  'look-table': LookTable,
  lookbook: Lookbook,
  'seasonal-collections': SeasonalCollections,
  'reels-showcase': ReelsShowcase,
  'limited-offer': LimitedOffer,
  'home.atelier-cover': AtelierCover,
  'home.look-table': LookTable,
  'home.lookbook': Lookbook,
  'home.seasonal-collections': SeasonalCollections,
  'home.reels-showcase': ReelsShowcase,
  'home.limited-offer': LimitedOffer,
  'coupon-band': CouponBand,
  'image-banner': ImageBanner,
  'marquee-strip': MarqueeStrip,
  newsletter: Newsletter,
  'home.coupon-band': CouponBand,
  'home.image-banner': ImageBanner,
  'home.marquee-strip': MarqueeStrip,
  'home.newsletter': Newsletter,
});

// Wrapper `<section>` classes for `featured-products` — the engine only styles
// the literal `styleN` values; this covers the semantic `view_style`s too.
// `custom-testimonials` gets `s-block--full-bg` so the gray band runs edge-to-edge.
registerHomeComponentConfig({
  'featured-products': featuredProductsConfig,
  'featured-products-special-offer': featuredProductsConfig,
  'featured-products-special-product': featuredProductsConfig,
  // Gray band edge to edge; the height is a card plus the heading and controls.
  blog: {
    className: 's-block s-block--blog s-block--full-bg',
    height: 'clamp(480px, 45vw, 660px)',
  },
  'custom-testimonials': {
    className: 's-block s-block--custom-testimonials s-block--full-bg',
  },
  // Lazy placements (blocks 4+): reserve the loaded blocks' height and show the
  // same SliderSkeleton the SSR path shows (sized in home-blocks.scss), not the
  // engine's 400px/200px defaults with mismatched skeletons (CLS on scroll-in).
  'enhanced-slider': {
    height: 'var(--store-hero-height, 720px)', // matches the split hero at each breakpoint
    placeholder: <SliderSkeleton />,
    // The boxed variant (`in_container`) is capped at the container width, so
    // its skeleton must be too (home-blocks.scss) or the reservation oversizes.
    className: (data) =>
      `s-block s-block--enhanced-slider${data.in_container ? ' s-block--enhanced-slider-boxed' : ''}`,
  },
  'main-links': {
    height: '112px',
    placeholder: <SliderSkeleton />,
    // Keeps the engine entry's merge classes; theme config replaces, not merges.
    className: (data) => {
      const mergeWithTop = data.merge_links_with_top_component;
      return [
        's-block',
        's-block--main-links',
        mergeWithTop && data.position ? 'merge-with-top-component' : '',
        !data.title && mergeWithTop ? 'merged-has-no-title' : '',
      ]
        .filter(Boolean)
        .join(' ');
    },
  },
  'square-links': {
    height: '144px', // .slide--cat-entry h-36 cards (square-links keeps the card look)
    placeholder: <SliderSkeleton />,
  },
  // Taller cards than the engine's thin full-width banner strip — reserve
  // more skeleton height so the real content doesn't shift the page on load.
  'photos-slider': {
    height: 'clamp(210px, 32vw, 420px)',
    placeholder: <SliderSkeleton />,
    className: (data) =>
      `s-block s-block--photos-slider${data.is_repeated ? ' repeated-block' : ''}`,
  },
  'photos-slider-with-text': {
    height: 'clamp(300px, 36vw, 470px)', // a card plus the controls row
    placeholder: <SliderSkeleton />,
    className: (data) =>
      `s-block s-block--photos-slider-with-text${data.in_container ? ' s-block--photos-slider-with-text-boxed' : ''}`,
  },
  'atelier-cover': {
    height: 'clamp(560px, 74vw, 900px)',
    placeholder: <SliderSkeleton />,
    className: 's-block s-block--atelier-cover s-block--full-bg',
  },
  'look-table': {
    height: 'clamp(520px, 55vw, 760px)',
    placeholder: <SliderSkeleton />,
    className: 's-block s-block--look-table',
  },
  lookbook: {
    height: 'clamp(520px, 62vw, 780px)',
    placeholder: <SliderSkeleton />,
    className: 's-block s-block--lookbook',
  },
  'seasonal-collections': {
    height: 'clamp(520px, 55vw, 760px)',
    placeholder: <SliderSkeleton />,
    className: 's-block s-block--seasonal-collections',
  },
  'reels-showcase': {
    height: 'clamp(460px, 46vw, 620px)',
    placeholder: <SliderSkeleton />,
    className: 's-block s-block--reels-showcase',
  },
  'limited-offer': {
    height: 'clamp(480px, 52vw, 700px)',
    placeholder: <SliderSkeleton />,
    className: 's-block s-block--limited-offer s-block--full-bg',
  },
  'coupon-band': {
    height: 'clamp(180px, 20vw, 240px)',
    className: 's-block s-block--coupon-band',
  },
  'image-banner': {
    height: 'clamp(320px, 42vw, 560px)',
    className: 's-block s-block--image-banner',
  },
  'marquee-strip': {
    height: 'clamp(96px, 12vw, 160px)',
    className: 's-block s-block--marquee-strip',
  },
  newsletter: {
    height: 'clamp(300px, 34vw, 440px)',
    className: 's-block s-block--newsletter',
  },
});

// Singleton for client-side (preserves QueryClient cache across navigations)
// SSR creates fresh instances per request via getRouter()
let clientRouter: ReturnType<typeof createRouter> | null = null;

// TanStack Start expects getRouter() for SSR compatibility
export function getRouter() {
  // On client: reuse existing router to preserve QueryClient cache
  if (typeof window !== 'undefined' && clientRouter) {
    return clientRouter;
  }

  // On SSR or first client load: create new router
  const router = createRouter(routeTree);

  // Cache for client-side
  if (typeof window !== 'undefined') {
    clientRouter = router;
  }

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
