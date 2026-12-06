# Atelier du Brostein

These are project-wide working agreements approved while iterating with Per Allan. Apply them to the homepage, Roads, product pages and future pages. Reuse and improve the shared components rather than creating a slightly different version on each page. A new page is not an opportunity to introduce another visual language.

## Shared implementation

| Responsibility | Source of truth |
| --- | --- |
| Existing homepage and Roads presentation | `styles.css` |
| Collection and product presentation | `products/products.css` |
| Link underlines, hover, keyboard feedback and arrow movement | `interactions.css` |
| Custom icon geometry | `icons.svg` |
| Fixed header, compact state and responsive header sizes | `navigation.css` |
| Shared scroll handling and clean URLs | `navigation.js` |
| Outbound site-exit effect and its preview | `leave.css`, `leave.js` |
| Product copy, generated HTML, Markdown and JSON-LD | `scripts/build-products.py` |
| Native SVG label and hangtag design previews | `scripts/label_artwork.py` |
| HTML/CSS social-preview artboards | `scripts/build-og.py`, `og/og.css` |
| Browser PNG export and OG metadata | `scripts/render-og.mjs`, `scripts/social_images.py`, `scripts/apply-og-metadata.py` |
| Product gallery, anonymous form and product events | `products/products.js` |
| Feedback validation and storage | `feedback/worker.mjs`, `feedback/migrations/` |

Every HTML page must load `interactions.css`, `navigation.css`, `navigation.js`, `leave.css` and `leave.js`. Load shared CSS after the page stylesheet. When adding a body class or different header markup, extend the shared selectors so the page actually receives the common behavior. Do not revive page-specific header/scroll scripts.

Exception: `og/index.html` and `og/templates/` are development artboards, not website pages. They intentionally omit navigation, site effects and analytics and must not be treated as new public routes.

## Visual identity

- Preserve the existing black, charcoal and off-white ADB identity and the voice of Collection 01.
- Keep **Fint tøy. Stygt vær.** as the brand motto. Use straightforward Norwegian product copy with dry humor where it belongs. Preserve the brand's wording rather than replacing it with generic sales language.
- The main punchline is exactly: **Sykkeltøy for landevei, brostein og dårlig dømmekraft.** Keep the complete wording.
- Keep the existing fonts. Do not add font families, external font imports or icon fonts. Product pages use Arial/Helvetica and Impact/Arial Narrow; retain established typography on the other pages.
- Vaskelapper and hangtags currently exist only as design sketches, not physical or approved production labels. Never present unconfirmed fibre composition, care instructions, pad specifications or size mappings as facts.
- Show the care-label and hangtag designs with a small “Foreløpig utforming – oppdateres fortløpende” disclaimer. Use the per-garment SVG care-label variant, not a Jersey 01 label on Bib 01. Leave size and fibre composition unconfirmed until verified; keep those data out of Product JSON-LD.
- Label artwork must be actual vector geometry and text with transparent surroundings, not a raster image embedded in SVG or a screenshot with a mismatched backdrop. Use existing system fonts. Preserve true transparent hang holes. Present sketches directly on the section background with generous, aligned space; use the same paper background in enlargement so dark care-label text stays legible. Source sketches are references, not finished presentation assets.

## Links, icons and motion

- Every link needs a deliberate visible hover response, including text links, product-card calls to action, navigation, logos and footer links. Provide an equally clear `:focus-visible` state for keyboard users. Do not rely on an arrow moving as the only indication of hover.
- Use the site's own SVG icon in `icons.svg#arrow`, with `currentColor`. Do not use Unicode arrow glyphs, emoji arrows, generic icon libraries or a different arrow drawn inline for a new feature. Add custom icons to the shared sprite as actual needs arise.
- A directional text link uses an `adb-link__label` span and a sibling SVG with `adb-arrow`. The underline belongs to the label only and must stop before the icon. Do not underline the entire anchor when it contains an arrow.
- Underline interaction: keep a quiet baseline and reveal a stronger line smoothly across the label on hover/focus. Product cards must trigger this on the CTA label when any part of the card link is hovered or focused.
- Motion follows meaning: a down arrow moves a few pixels vertically down; an up arrow moves vertically up; a forward arrow moves forward; a diagonal arrow moves along its diagonal. Keep movement small and avoid layout shifts. Use the shared CSS rather than per-page hover variations.
- Current arrow geometry has square cuts and a deliberate gap between shaft and head. Rotate the shared symbol for direction instead of making independent variants. Arrow travel is 3px; underline reveal is approximately 240ms and arrow movement approximately 220ms. Change those values in the shared component if the design evolves.
- Keep keyboard focus visible. Decorative icons use `aria-hidden="true"` and `focusable="false"`. Real labels provide accessible link names.
- Respect `prefers-reduced-motion`. Disable decorative movement while preserving visible underline, color and focus feedback. Decorative hover movement belongs inside a fine-pointer/hover media query; keyboard feedback remains available independently.
- Shared hover rules live in `interactions.css`; shared site-exit animation lives in `leave.css` and `leave.js`. Include these consistently on every HTML page. Exit animation must not delay navigation, hijack history, intercept modified/new-tab/download/email links or install unload confirmation prompts.
- FAQ questions and answers need matching horizontal padding. Keep the expand/collapse icon inset from the edge and reserve enough space so text never collides with it.
- Apply accordion spacing to all expandable content, including size guides. Give the answer breathing room below its summary; a FAQ-only selector is insufficient. Product feedback fields stay visible rather than becoming another accordion.
- Current accordion rhythm: horizontal inset `clamp(22px, 2.5vw, 36px)`, summary padding 26px vertically, answer padding 18px above and 30px below. Use the same horizontal inset for question, answer and form contents. Reserve a separate area for the expand/collapse control. Keep paragraphs readable on mobile without overflow.
- Use shared `navigation.css` and `navigation.js` on every page. Headers are fixed and compact after 64px of scrolling, with the same expanded/compact rhythm across the site. Keep content clear of the fixed header.
- In-page links scroll without adding hash fragments or browser-history entries. Preserve semantic anchors as a no-JavaScript fallback, modifier/new-tab behavior, focus management and CSS reduced-motion support. Account for the compact header when aligning content. Clean old incoming hash URLs after locating their target.

### Directional link pattern

```html
<a class="adb-link" href="#detaljer">
  <span class="adb-link__label">Se detaljene</span>
  <svg class="adb-arrow adb-arrow--down" viewBox="0 0 32 24"
       aria-hidden="true" focusable="false">
    <use href="/icons.svg#arrow"></use>
  </svg>
</a>
```

The `href` is the semantic fallback, not the desired address-bar state. `navigation.js` handles normal same-document clicks without changing the URL; CSS controls scroll behavior. Available arrow classes are `--right`, `--down`, `--up` and `--diagonal`. For generated pages, use the existing `arrow()` and `text_link()` helpers. Do not turn working links into click-only spans.

### Header rhythm

| Viewport | Expanded header | Compact header |
| --- | --- | --- |
| Above 760px | 116px | 62px |
| Up to 760px | 118px | 79px |

Use `--header-expanded-height` and `--header-compact-height` in the shared stylesheet. Keep the body offset at the expanded height so compaction does not move the page content. Compact after 64px of scroll and initialize the state correctly on restored pages. The transition is approximately 340ms. Scroll targets leave 18px of breathing room below the compact header and account for section padding; headings must remain visible.

### Site-exit effect

The current direction is a short charcoal closure toward a central seam, a centered version of the site's wordmark and the motto below it. Reuse the existing wordmark and fonts. Panel motion is approximately 180ms; it is decorative, not a loading indicator. It applies to same-tab departures to other sites. Internal page navigation retains its own transitions. Do not expand the behavior to tab switching, every scroll or form submission.

Keep `?leave=preview` available on every page with replay and close controls. Closing the preview must preserve other query parameters. Never add artificial navigation delays to make the effect visible: quick navigations and closing tabs may provide no opportunity to paint. Clear the overlay after cancelled navigation and history restoration, and keep a recovery timeout. Reduced-motion users get no animated departure.

## Pages and editing

- Soft-launch routes: `/products/`, `/jersey-01/`, `/bib-01/`, published on 6 December 2026. Keep them out of homepage navigation, sitemap and `llms.txt`, with `noindex, follow`, until Per Allan explicitly approves a change to discovery/indexing. A public social post does not imply approval to remove `noindex`.
- Directory page URLs end in `/`. Enforce permanent server redirects in the root `.htaccess`, preserving query parameters. Keep canonical URLs, OG URLs and internal links consistent. Do not replace HTTP redirects with JavaScript navigation; API endpoints and real files must remain unchanged.
- Product pages and their Markdown and JSON-LD are generated by `scripts/build-products.py`. Edit the generator and rebuild; do not edit generated files alone.
- Each public page needs its own designed OG image. Use the real-browser HTML/CSS rendering pipeline in `og/README.md`, with the existing fonts and correct original imagery. Export actual 1200 × 630 PNGs; do not point public metadata to SVG artboards or missing renders. Include image dimensions/type/alt and matching Twitter metadata. Publish image files before updated HTML, and preserve old hashed image files for existing social shares. Do not claim rendering or production social-preview verification before it has happened.
- The generated pages use content-hashed `?v=` URLs for CSS and JavaScript through `asset_url()`. Rebuild after changing any referenced stylesheet/script so the fingerprints stay current. For FTP updates upload changed assets first, then generated HTML together; a new hash cannot repair an old file that was not uploaded. An old cached HTML document can still refer to an older asset URL. Avoid treating incognito as a Cloudflare cache purge.
- Keep visible FAQ content and structured answers identical. Schema.org FAQPage remains valid vocabulary, but do not promise Google's retired FAQ rich-result treatment or invent product offers/reviews to satisfy a validator.
- All new pages use the existing GA4 property `G-H5M2D723YM`. Avoid duplicate delivery through both gtag and Zaraz. Local preview must not send GA hits to production.
- Anonymous product feedback must work independently of GA. Do not collect names or email in the anonymous form. Never send comment text, request UUIDs or personal identifiers to analytics. A success message and submit event require confirmed storage. Preserve answers on errors and retain idempotency for retries.
- Show the optional size/fit/intent/comment fields directly in the same form as the reaction and submit button; do not hide them behind an unexplained plus. Clearly state that one button sends the entire form. Reset all fields only after confirmed successful storage, retain the confirmation, and prevent accidental repeat submission. On errors keep every answer for retry.
- Native selects keep native keyboard and option-picker behavior but use the shared SVG arrow for their closed appearance. Reserve 68px of right padding for the icon, inset it 30px from the right border and disable pointer events on the icon. Keep this generous spacing consistent on all selects.

## Checks

For any new page or changed shared component, review normal and compact headers at desktop and mobile widths, text-link and full-card hover, keyboard focus, arrow/underline separation, open accordion spacing, hash-free scrolling and reduced-motion behavior. Review the existing pages affected by a shared change as well as the new page. Do not add a new font request, duplicate analytics, or drift into a page-specific interaction pattern.

After product content changes, run:

```sh
python3 scripts/build-products.py
python3 scripts/check-products.py
```

For feedback handler changes, run `node --test feedback/worker.test.mjs`. Run `git diff --check` before finishing. Use the local preview (`node scripts/preview-products.mjs`) to review responsive layout and interaction where browser access is available. Report when visual inspection was unavailable; DOM checks do not establish visual correctness.
