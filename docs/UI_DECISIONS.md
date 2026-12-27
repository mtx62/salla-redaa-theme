# Storefront UI decisions — 2026-10-27

These decisions reflect explicit user requests. Read this with DESIGN_SYSTEM.md before changing header, menu or dialog presentation.

## Search has no category selector

**Do not restore a category selector inside the header search.** Remove its markup rather than hiding it at a breakpoint. The search field has one purpose: open native Salla search. Categories have their dedicated navigation/drawer trigger (`.site-header__categories`).

The removed `.site-header__search-category` must not return from older HTML references, historical changelog entries, upstream starter updates or screenshots. There are no remaining CSS rules for it. Header.test.tsx verifies its absence and the continued presence of the navigation category trigger.

## Header icons are one family and one control system

- ReferenceIcon supplies the local rounded icon family for guest account, cart and search; do not mix the engine's fallback cart icon with a custom account icon.
- Account and cart share a 44px circular control, 22px icon, 1px warm border, the same ink color and hover/focus treatment. The cart count sits outside the circle without changing the icon's center.
- Guests get exactly one custom login slot. Signed-in customers use the native user-menu avatar, sized inside the same control. Never mount custom trigger and login slots together.
- Keep responsive visibility rules: do not expose hidden native fallback slots or mobile-only controls.

## Panels belong to the same design system

Submenus, account menus, native modal shells, theme quick view/comparison, navigation drawer and bottom sheets use warm paper, ink text, warm dividers and the merchant accent. Panel corners use --store-panel-radius (8px), with a restrained plum-tinted shadow. Hover states use deep paper. Close controls use the same bordered circular language as the header. Backdrops use one warm translucent tone.

Preserve existing positioning, menu overflow measurement, nested-panel placement, focus containment, Escape/backdrop dismissal, scroll locking, RTL and native validation. Styling must not replace Salla workflows.

Salla authentication content is hosted in a cross-origin accounts.salla.com iframe. The theme controls its outer modal shell and close/backdrop styling; the provider owns the iframe's internal form. Do not recreate the authentication form or inject styles into that iframe.

## Source of truth

- Header markup: app/components/layout/Header.tsx
- Current presentation: app/styles/04-components/inspiration-refresh.scss
- Native menu geometry: app/styles/04-components/header.scss
- Shared theme overlay behavior: app/components/product/ProductOverlay.tsx
- Design palette and references: docs/DESIGN_SYSTEM.md

Validate search opening, the category drawer, guest login, cart routing, submenu hover/keyboard access and dialog open/close after changes.

## Preserve the established header and footer — 2026-10-28

The user rejected the oversized store-name footer, added contact sign-off, pill search and enlarged header/navigation. Retain the previous component hierarchy, proportions and all merchant data. Improvements must follow the established design tokens and preserve descriptions, contact details, links, apps, social, trust/tax and payments. Do not replace the footer with a reduced brand composition or introduce a new visual direction without a specific request.


## Product page surfaces and image viewer — 2026-10-31

The user requested removal of unrelated gray/white blocks around the brand, repeated price, gifting tile and product options. These belong to the continuous paper surface. Controls retain warm borders and an accent focus/selected state. Show the main details price once; only the floating mobile purchase bar repeats it for context while buying. Keep that fixed bar opaque. The browser image lightbox uses the same paper and circular control treatment as the theme; retain image/video navigation and the native-app gallery bridge.


## Absent ratings — 2026-11-01

The user does not want decorative empty stars or a no-reviews label. Omit the rating row in cards, quick view and product details unless both rating.stars and rating.count are positive. A comment count alone does not prove that a star rating exists. Keep actual customer comments. This supersedes the earlier suggestion to show no-reviews text.

## Search dialog and JoyParty inspiration — 2026-11-01

Per user request on 2026-11-01:
1. **Search dialog restored:** The user requested the original, clean search dialog from before. All artificial theme color overrides (`var(--store-paper)` tinting) on `.s-search-modal` have been removed, restoring Salla's crisp native white search modal with clean contrast and chips. Do not re-tint the search modal.
2. **Floating capsule header and island footer:** The header and footer layout is inspired by the newly provided `docs/inspiration/header.png` (floating white capsule island with rounded orange search button tab and peach circular social pills) and `docs/inspiration/footer.png` (floating white island card with 28px rounded corners, airy 4-column structure, and centered copyright outside the card).

## Khadija storefront replication — 2026-12-16

At the user's request the storefront now mirrors the dt-Khadija reference layout and palette while keeping the theme's current fonts. This supersedes the floating capsule header and island footer look from the 2026-11-01 entry; their markup and Salla workflows remain intact, only the presentation layer (`app/styles/04-components/khadija.scss`) and `ThemeFooter` composition changed.

- Palette: paper `#EEEAE8`, bone `#F4F0EE`, band `#D9CFC9`, ink `#3D3633`, muted `#736C69`, accent `#88472E`, accent deep `#6E3823`, line `#DAD2CD`, radius `0px`.
- Fonts stay as previously approved: Aref Ruqaa (Arabic display), Marcellus (Latin display), IBM Plex Sans Arabic (body); do not adopt the reference's Lora.
- Protected rules still apply: no category selector in header search, one icon family with the single guest login slot preserved, Salla workflows/modals untouched, merchant footer data (description, contacts, menu links, social, trust/tax, payments) preserved, absent ratings omitted.
- Local pattern assets only; no copied reference images or brand assets.

## Editable storefront controls and consistency pass — 2026-12-16

- All Khadija palette tokens follow the merchant's primary/secondary/background color settings; no static accent overrides.
- Keep the approved fonts (Aref Ruqaa, Marcellus, IBM Plex Sans Arabic). Dubai remains a fallback face only; no stylesheet may override `--font-main`/`--font-ar`.
- New features stay merchant-controlled: announcement bar toggle/text, coupon code/description, back-to-top toggle, footer policy links (page/custom URL picker; column hides when empty), and the four new home blocks in the Salla editor.
- Consistency rules: one hero height variable, one section rhythm (`.s-block` margin; full-bleed bands at 0), logical margins, square flat controls, unified card option/size styles and badge stacking, and palette tokens instead of legacy blue/gray literals.

## Fullscreen media hero and overlay header — 2026-12-17

- The first home hero (`home.enhanced-slider`) may fill the viewport (`hero_fullscreen`, default on) and float the header transparent over its media (`hero_header_overlay`, default on); image and video slides behave the same.
- The header uses white brand/icons over media until it pins on scroll, then returns to the paper bar with ink controls. Announcement marquee stays opaque.
- Fullscreen uses `100svh` (with `100vh` fallback) for a stable mobile viewport; `in_container` and non-first sliders opt out automatically.

## Luxury visual polish pass — 2026-12-24

- Shared editorial tokens now cover type scale (`--atelier-text-kicker/body/title-sm/md/lg/hero`), motion (`--atelier-fast/med/slow`), semantic statuses (`--atelier-success/--atelier-danger`), kicker/rule (`.editorial-kicker`) and diamond ornament (`.editorial-ornament`). All colors still flow through `--atelier-*` tokens driven by merchant settings.
- Hero: one scrim token for image/video, slow Ken Burns on the active photo, a centered scroll cue, and hairline progress pagination on the fullscreen slider; all motion is disabled for `prefers-reduced-motion`. The scrim stacks above the photo and below the hero copy so white type stays crisp on light slides, with a stronger top grade while the transparent header overlays it. The overlay header clears instantly on hydration; only the pinned scrolled bar transitions to paper.
- Banners and bands: square banners use a flat bone plate with a rose inner outline on hover/focus; image banner gains an inset hairline frame and slow image scale; coupon band uses ticket notches and an accessible copy button (`aria-label` includes the code, `aria-live="polite"`); marquee fades at its edges and pauses on hover/focus-within.
- Cards and grids: category tiles and product images share one slow zoom + focus-visible parity; testimonials get an oversized display quote ornament and tokenized stars; photos reveal an ink scrim/line accent on hover/focus; store features use a hairline grid and accent-tinted circular icon plates instead of a sepia filter hack; newsletter pattern opacity, focus underline and status colors use tokens.
- Footer and back-to-top: headings/links/social/payments use token transitions and focus rings; back-to-top clears the mobile bottom bar and reads body/document scroll containers as well as `window`.
- Motion: `useRevealOnScroll` adds a one-time, below-fold-only reveal to direct home `.s-block` children (never the hero). Content stays visible without JS; the hero and above-fold blocks are never hidden; route changes and reduced motion cleanly disable it.
- Protected behavior remains unchanged: fonts, header search (no category selector), icon family/guest login slot, Salla workflows/modals/drawers, absent ratings, merchant footer data and manifest fields. No `twilight.json` changes.

## Maintenance alert editorial bar — 2026-12-24

- Salla injects `salla-maintenance-alert` in flow above the app; the previous look was Salla's navy banner with the CDN `alert.png` illustration, and the absolute overlay home header resolved against the page and covered it. Keep Salla's close and activation behavior intact; restyle only through CSS (`body salla-maintenance-alert.s-maintenance-alert-wrapper` rules in `khadija.scss`): slim ink/bone/rose bar, diamond ornament, hidden illustration, logical margins, focus rings and mobile wrapping.
- When `body.has-maintenance-bar.has-hero-overlay` is present, `.app-inner` becomes `position: relative` so the absolute home overlay header starts below the alert and adapts to its height. The fixed `.is-scrolled` header is unchanged; once scrolled the alert leaves the viewport and the pinned bar takes over.
- Non-maintenance pages are untouched, and no manifest/settings changes were needed.
