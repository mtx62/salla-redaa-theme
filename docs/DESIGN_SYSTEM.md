# Current Design System — Image Reference Refresh

The active direction comes from the two images added in `docs/inspiration/`:

- `8872bacf7d1e94658d79d972b38aa1be.jpg`: warm cream paper, orange display type, generous whitespace, rectangular photography and fine section rules.
- `bbe687878ea2919e64f7252ada0a4c1f.jpg`: soft peach, organic silhouettes, curved transitions and expressive hero scale.

The older Generic Store HTML remains an interaction reference. Its blue/gray palette and circular leaf hero are superseded by this direction.

## Color and typography

| Token | Default | Purpose |
| --- | --- | --- |
| Primary | `#c84b20` | Burnt orange actions, links, selected states |
| Primary dark | `#ab3813` | Hover/pressed fallback |
| Secondary / ink | `#493039` | Warm plum headings and strong text |
| Paper | `#fff9ed` | Continuous page surface |
| Deep paper / top strip | `#f4e8d6` | Tonal section and image backgrounds |
| Peach | `#efd0c0` | Organic hero silhouette |
| Muted text | `#79675d` | Secondary copy |
| Fine rule | `#dfcfbc` | Dividers and control borders |

Continue using the self-hosted Dubai family (400/500/700) for Arabic and Latin. Display headings use a balanced line wrap, 48–94px on desktop and 36–56px on mobile. Section titles are 28–44px; product card titles 19px desktop / 16px mobile. Do not add letter spacing to Arabic body copy.

## Presentation and implementation

`app/styles/04-components/inspiration-refresh.scss` owns the current presentation and loads after legacy component styles in both full and critical stylesheets. Shared default colors stay synchronized in `app.css`, `critical.scss` and `01-settings/global.scss`.

- Header: warm paper, 38px utility/announcement strip with live ticker and interactive contact chips, 88px main row with tactile pill search capsule (`⌘K`) and 44px circular action controls, and 52px elevated navigation with an accented "تصفح الأقسام" pill button. Search contains **no category selector** (strictly adhering to UI_DECISIONS.md). Categories open through the navigation drawer trigger.
- Hero: larger start-aligned copy; still-image slides use peach organic shapes, replacing the floating leaf images and dashed circle. Still photographs fill and are clipped into the organic silhouette, with a subtle peach backing and offset contour; do not restore rectangular contained images over the shape. Video slides retain full-cover playback behind readable white copy. Merchant title/subtitle color overrides remain honored. A shallow curved paper edge joins the hero to the page.
- Sections: warm continuous surface, generous vertical rhythm, large titles and a fine divider. No fabricated headings, claims or promotions.
- Products: portrait-leaning photography by default, 3px image corners, persistent wishlist heart at the top end, contextual quick view/compare/cart tray. Merchant image-ratio choices remain honored. Ratings, prices, swatches and sizes use real data.
- Category links: rectangular images with orange captions, inspired by the second image.
- Services: simple separated columns rather than bordered floating cards.
- Product detail: larger title, warm gallery surface, existing native options and live prices.
- Footer: warm paper layers with wave mask entrance, an architectural 4-pillar brand guarantees ribbon (Delivery, Guarantee, Exchange, Support), interactive contact chips, elevated social pills, and a dedicated scroll-to-top control. Merchant dark-footer choice remains available.

## Merchant settings and interaction

`theme_color_primary`, `theme_color_secondary` and `theme_top_header_bg` continue to control the merchant colors. The new defaults are declared in `twilight.json` and mirrored in the local preview. The top strip now defaults to light (`topnav_is_dark: false`); merchants can retain the dark variant.

Wishlist appears once per card and uses the public engine hook after hydration. Other actions appear on hover/focus and remain visible on touch. Preserve visible focus rings, overlay focus handling, disabled options and reduced-motion behavior. Existing merchant copy, logo and media are retained, so actual store imagery determines the final visual content.

## Wave language

Use flowing shallow wave transitions at hero, testimonial and light-footer boundaries. Inside static hero photographs, two translucent peach/accent waves are clipped by the existing organic mask. A tonal wave also sits behind the hero copy. Keep overlays away from the main subject and copy, pointer-transparent, static and responsive. `--store-wave-mask` is shared between these treatments.

## Shared panels and protected decisions

Submenus, account menus, dialog shells, quick view/comparison, bottom sheets and the navigation drawer use the same warm paper, ink text, warm borders and accent focus states. Panel radius is 8px and shadow is --store-panel-shadow. See [UI_DECISIONS.md](UI_DECISIONS.md) for explicit user decisions, especially the prohibition on restoring category selection inside search and the shared header icon geometry.

The 2026-10-31 header.png/footer.png experiment was rejected by the user and reverted. Keep the established header and footer described above.

## Atelier issue identity

The marketplace asked for a niche, an authored visual language and real merchant value. The theme now behaves like a shoppable fashion magazine issue («العدد»): warm sand paper, cocoa and terracotta, with a folio rhythm and cinematic portrait photography instead of a generic storefront. The language follows the calm, image-led fashion reference the merchant asked for without copying it. `app/styles/04-components/editorial-identity.scss` owns this layer and loads last in the main, critical and product-critical stylesheets.

| Token | Value | Purpose |
| --- | --- | --- |
| `--atelier-paper` | `#f5eee2` | Page and cover surface |
| `--atelier-bone` | `#faf4e9` | Raised paper, print frame |
| `--atelier-velvet` | `#5b3528` | Look table panel, dark editorial bands |
| `--atelier-velvet-deep` | `#42251c` | Hover and shadow on velvet |
| `--atelier-ink` | `#3a2e28` | Headings and primary text |
| `--atelier-muted` | `#8a7466` | Supporting copy and folio meta |
| `--atelier-rose` | `#ad5427` | Sale price, active line, key action (terracotta) |
| `--atelier-rose-deep` | `#8f421c` | Pressed and hover terracotta |
| `--atelier-honey` | `#d99a3d` | Countdown and look-table numbers (ochre) |
| `--atelier-line` | `#ddc9ae` | Paper rules and catalogue divider |
| `--atelier-velvet-line` | `#7a5140` | Rules inside cocoa panels |
| `--atelier-display` | Aref Ruqaa | Arabic display face |
| `--atelier-display-en` | Marcellus | Latin display face |
| `--atelier-body` | IBM Plex Sans Arabic | Body and labels at 16px |
| `--atelier-gap` | `clamp(16px, 2.4vw, 32px)` | Section and column rhythm |
| `--atelier-radius` | `4px` | Shared print-like corner |

Rules for this layer:

- Every colour and font is token-only. No literal palette value lives outside the token block. Body copy never drops below 16px; display faces are used for headings and figures, never for labels or controls.
- The cover is a magazine spread: issue line, one display headline, one sentence, actions, framed portrait print and a folio. The headline comes before the image on mobile. The cover is the only block with a full-bleed masthead.
- The look table is the signature: a velvet panel of numbered rows, each with image, name and live price, a honey running total and one add-all action. It uses the Salla cart API per row and reports adding, done and failure states without disabling the page.
- Seasonal collections use underline tabs with a rose active rule, not pills. Lookbook, reels, limited offer, coupon ticket, price clock and complete-the-look keep their interaction model from the previous layer, restyled in atelier tokens.
- Product pages carry a folio line above a display product name, rose sale price, thread countdown, coupon «بطاقة العدد», and a compact complete-the-look table.
- The catalogue keeps `--store-catalog-cols` for 3/4/5 desktop columns and stays two columns on mobile. Out-of-stock cards desaturate the photo and expose a stock pill while retaining swatches and notify-when-available.
- Motion uses `transform` and `opacity` only. Every interactive element has an instant `:focus-visible` ring. Reduced motion removes reveals and hover playback. Grid tracks that carry images use `minmax(0, 1fr)`.

## Khadija flat editorial layer — 2026-12-16

The storefront was re-skinned to match the reference fashion store layout while keeping the theme's own fonts (Aref Ruqaa Arabic display, Marcellus Latin display, IBM Plex Sans Arabic body; Dubai fallback). No reference assets are copied; the damask tile is drawn locally at `public/images/patterns/damask.svg`.

### Palette tokens

| Token | Value | Role |
| --- | --- | --- |
| `--atelier-paper` | `#EEEAE8` | Page and header background |
| `--atelier-bone` | `#F4F0EE` | Cards, labels, inset panels |
| `--atelier-band` | `#D9CFC9` | Marquee, testimonials and newsletter bands |
| `--atelier-ink` | `#3D3633` | Headings and primary text |
| `--atelier-muted` | `#736C69` | Secondary copy |
| `--atelier-rose` | `#88472E` | Accent, links, buttons, announcement bar |
| `--atelier-rose-deep` | `#6E3823` | Accent hover / deep accent |
| `--atelier-line` | `#DAD2CD` | Dividers and borders |
| `--atelier-radius` | `0px` | Flat corners throughout |

### Layer and blocks

`app/styles/04-components/khadija.scss` is imported last in `app.scss`, `critical.scss` and `critical-product.scss`. It maps existing markup to the reference layout: 35px announcement marquee, 81px translucent sticky header with centered display wordmark and flat line icons, full-bleed hero with centered white display title, limited-offer banner (optional `banner_only`), portrait category tiles, two-column image banners, 3-column centered product cards with hover actions and SOLD OUT badge, coupon band, two-button image banner, 50/50 lookbook, marquee strip, three-column blog cards, banded testimonials, 4-column photo grid, 3+2 store features with thin dividers, damask newsletter inset, centered About footer with three columns and bottom bar, and round back-to-top control.

New home blocks: `home.coupon-band`, `home.image-banner`, `home.marquee-strip`, `home.newsletter`. Header setting `announcement_enabled` (default on) and `announcement_text` (`|`-separated). Footer uses `ThemeFooter` with preserved merchant data, Salla footer menu, social, trust, tax and payments.

### Merchant settings wiring

- Colors: `--atelier-paper`, `--atelier-bone`, `--atelier-band`, `--atelier-ink`, `--atelier-muted`, `--atelier-rose`, `--atelier-rose-deep`, `--atelier-line` derive from `theme_color_primary`, `theme_color_secondary` and `theme_bg_color` (with `#EEEAE8 / #F4F0EE / #3D3633 / #736C69 / #88472E / #6E3823 / #D9CFC9 / #DAD2CD` fallbacks). `ThemeLayout` writes the same variables at runtime.
- Fonts: `public/fonts/dubai.css` no longer overrides `--font-main`/`--font-ar`; the body face is IBM Plex Sans Arabic with Dubai kept only as fallback.
- New blocks are merchant-addable from the Salla editor: `home.coupon-band`, `home.image-banner` (URLs use the shared variable-list picker), `home.marquee-strip` (repeatable phrases collection + fallback text) and `home.newsletter`.
- Theme settings: `announcement_enabled` / `announcement_text`, `coupon_code` / `coupon_description`, `back_to_top_enabled` (default on), `footer_policy_links` (pages or custom URLs, hides the column when cleared), `footer_is_dark`.
- Hero height has one source of truth: `--store-hero-height` in `khadija.scss` (`clamp(560px, 78vw, 900px)` desktop, `clamp(440px, 128vw, 560px)` mobile).
