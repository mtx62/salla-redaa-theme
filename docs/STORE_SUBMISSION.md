# Store Submission Brief — رداء جديد / Redaa Jadeed

This brief maps the theme to the Salla Theme Store review criteria and the ten suggested fashion features. It is written for reviewers and merchants evaluating the preview.

## 1. Niche and Identity

**Target merchant:** Gulf modest-fashion boutiques, abaya and hijab labels, and occasion-wear studios that sell styling and fabric, not only SKUs.

**Design idea:** an editorial fashion issue, not a generic catalogue. The storefront is built as a magazine spread:

- **Issue cover** (`home.atelier-cover`): one photograph, a masthead, one sentence, one way in.
- **Lookbook** (`home.lookbook`): merchant-placed shoppable hotspots on a single editorial image.
- **The Look Table** (`home.look-table`): an outfit bill that adds every piece to the cart with one action.
- **Seasonal Collections** (`home.seasonal-collections`): merchant-defined edits by category, tag, chosen products, latest, best selling or top rated.
- **Product Reels** (`home.reels-showcase`): vertical short videos linked to the piece being worn.
- **Limited Offer** (`home.limited-offer`): a merchant-timed deal bar/grid with a live countdown.
- **Product page** (`CompleteTheLook`, `ProductExtras`): styling pieces, a copyable coupon and a Salla discount countdown.
- **Listing/card** (`ProductCard`): real option swatches, clear sold-out/notify-me states, and merchant-controlled image ratio and desktop columns.

The identity is carried across home, listing, product, cart, header, footer, dialogs and drawers through one token set in `app/styles/04-components/editorial-identity.scss`: warm paper/bone/ink/velvet/rose tokens tied to the merchant's Salla colour settings, square editorial geometry (`--atelier-radius: 0px`), shared title/lede rhythm, one focus ring, reduced-motion guards and logical CSS properties for RTL/LTR.

**Typography:** Aref Ruqaa (Arabic display), Marcellus (Latin display), IBM Plex Sans Arabic (body), with Dubai only as a fallback. Fonts are not replaced by the theme layer.

## 2. Reviewer Suggestions → Implementation

| # | Suggestion | Block / component | Merchant controls | Demo proof |
|---|------------|-------------------|-------------------|------------|
| 1 | Shoppable lookbook image with hotspots that open pieces | `home.lookbook` · `app/components/home/Lookbook.tsx` | `title`, `subtitle`, `image`; repeatable `points` (`product`, `x`, `y`, `label`) | `b-lookbook` on home: bundled `/images/atelier/look.webp`, three dev-store products, popup product card, Escape/close, edge clamping |
| 2 | Seasonal collections in tabs with merchant products/category | `home.seasonal-collections` · `SeasonalCollections.tsx` | `tabs.title`, `tabs.type` (`category`, `tag`, `chosen_products`, `latest_products`, `best_selling`, `top_rated_products`), `per_page` (2–12), up to 6 tabs | `b-seasonal` on home: chosen abayas, new arrivals and occasion edits |
| 3 | Reels-style product videos linked to chosen products | `home.reels-showcase` · `ReelsShowcase.tsx` | Repeatable `reels` (`video` URL, `poster`, `product`, `caption`), title/subtitle | `b-reels` on home with two original vertical sample videos under `public/video/` |
| 4 | Limited-offer countdown with merchant end date | `home.limited-offer` · `LimitedOffer.tsx` + `useCountdown` | `title`, `subtitle`, `end_datetime` (ISO `YYYY-MM-DDTHH:mm`), `products`, `banner_only` | `b-limitedoff` on home with future `2027-01-15T23:59`, products and live clock |
| 5 | Complete the look from merchant setting/metadata | `app/components/product/CompleteTheLook.tsx` | `complementary_tag` (product tag picker), `complementary_title` | Product page; tag source when configured, otherwise Salla related products; current product excluded |
| 6 | Discount coupon with copy button on product page | `CouponCard` in `ProductExtras.tsx` | `coupon_code`, `coupon_description` | Preview settings use `RIDA10`; copy uses clipboard with fallback and announces state |
| 7 | Discount countdown near price from Salla discount end date | `DiscountCountdown` in `ProductExtras.tsx` | `show_discount_countdown` switch | Product page reads `product.discount_ends`; hides when switched off, unhydrated or expired |
| 8 | Color swatches as circles from product options | `ProductCard.tsx` · `cardChoices` + `.gs-card__swatch` | Salla product options; real values only | Listing/cards: hex colours as circles, image preview, unavailable values disabled, non-colour size chips |
| 9 | Notify me when available + clear sold-out state | `ProductCard.tsx` + Salla unavailable state | `notify_when_available_in_card` switch | Out-of-stock card gets distinct state and Salla notify action |
| 10 | Product image aspect ratio + products per row | `ThemeLayout` / `ProductListPage` + CSS variables | `product_card_img_ratio`, `catalog_desktop_columns` | Preview uses portrait ratio and 4 columns; listing grid reads the settings |

Supporting editorial blocks: `home.coupon-band`, `home.image-banner`, `home.marquee-strip`, `home.newsletter`, `home.enhanced-slider` fullscreen hero with transparent header overlay, and `home.featured-products` special-offer/product layouts.

## 3. Merchant Configurability

- Every flagship block is added in the Salla page builder from `twilight.json` and exposes Arabic-labelled merchant fields; no content is hard-coded in React.
- All preview data is mirrored in `twilight.preview.json` so reviewers see the same features merchants can edit.
- Theme settings used above: `coupon_code`, `coupon_description`, `show_discount_countdown`, `complementary_tag`, `complementary_title`, `notify_when_available_in_card`, `product_card_img_ratio`, `catalog_desktop_columns`, `announcement_enabled`, `announcement_text`.
- Theme colours still drive the `--atelier-*` tokens; the merchant palette is not locked to the demo.
- Salla engine limits respected: `end_datetime` is an ISO date/time text field and reel videos are URL fields because the engine has no dedicated date-picker or video-upload format. No unsupported field types were invented.

## 4. Originality and Assets

- All demo images are bundled local files under `public/images/atelier/`; the preview no longer points at external S3 imagery.
- The two sample vertical reels are original motion crops generated from those bundled photographs (`public/video/look-reel-1.mp4`, `look-reel-2.mp4`), not copied third-party media.
- Layout, copy, icons and editorial composition are original to this theme and do not copy Shopify/reference markup or assets.
- UI copy lives in `locales/ar.json` / `locales/en.json` with English fallbacks; app code contains no Arabic literals.

## 5. Consistency and Quality Checks

- Shared editorial title/lede/folio rhythm, `--atelier-*` tokens and square geometry across the new blocks.
- Swatches and size chips share one design language on cards, quick view and product page; unavailable states are clear in both colour and semantics.
- RTL/LTR use logical properties; lookbook pins have a 44px hit target while keeping their 28px visual dot; tab weights do not shift on selection; reels scroll-snap horizontally with styled product chips.
- Reduced-motion guards cover reveal, tabs, countdown/coupon transitions, reels autoplay and maintenance bar transitions.
- Focus-visible rings are preserved on pins, close buttons, tabs, cards and coupon actions.
- Tests cover the flagship blocks, product extras, swatches, look table, lookbook, reels, seasonal sources (including tags), countdown hook and complete-the-look fallback.

### Verification

```bash
pnpm check:manifest --strict
pnpm typecheck
pnpm test -- --run
pnpm build
```
