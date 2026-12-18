# Atelier du Brostein

These are project-wide working agreements approved while iterating with Per Allan. Apply them to the homepage, Roads, product pages and future pages. Reuse and improve the shared components rather than creating a slightly different version on each page. A new page is not an opportunity to introduce another visual language.

## Shared implementation

| Responsibility | Source of truth |
| --- | --- |
| Existing homepage and Roads presentation | `styles.css` |
| Semantic color and initial layout roles | `tokens.css` |
| Collection and product presentation | `products/products.css` |
| Link underlines, hover, keyboard feedback and arrow movement | `interactions.css` |
| Custom icon geometry | `icons.svg` |
| Fixed header, compact state and responsive header sizes | `navigation.css` |
| Shared scroll handling and clean URLs | `navigation.js` |
| Outbound site-exit effect and its preview | `leave.css`, `leave.js` |
| Product copy, generated HTML, Markdown and JSON-LD | `scripts/build-products.py` |
| Shared Organization, Brand and WebSite JSON-LD (ATELIER DU BROSTEIN / ADB) | `scripts/site_entities.py`, `scripts/apply-site-entities.py` |
| Full-text LLM file | `scripts/build-llms-full.py` → `llms-full.txt` |
| Native SVG label and hangtag design previews | `scripts/label_artwork.py` |
| HTML/CSS social-preview artboards | `scripts/build-og.py`, `og/og.css` |
| Browser PNG export and OG metadata | `scripts/render-og.mjs`, `scripts/social_images.py`, `scripts/apply-og-metadata.py` |
| Product gallery, anonymous form and product events | `products/products.js` |
| Feedback validation and storage | `feedback/worker.mjs`, `feedback/migrations/` |

Every website HTML page must load the local font stylesheet, `typography.css`, `tokens.css`, `interactions.css`, `navigation.css`, `navigation.js`, `leave.css` and `leave.js`. Load shared CSS after the page stylesheet. When adding a body class or different header markup, extend the shared selectors so the page actually receives the common behavior. Do not revive page-specific header/scroll scripts.

Exception: `design/` is an isolated Storybook workbench; its previews use shared site CSS without production analytics, submission handlers or automatic site navigation/exit scripts. `og/index.html` and `og/templates/` are development artboards, not website pages. They intentionally omit navigation, site effects and analytics and must not be treated as new public routes.

The finished manager page (`/design/`) also carries a short static introduction inside `#root` and the shared ADB JSON-LD, both written by `scripts/finalize-design.mjs`, because crawlers and AI services often do not run the Storybook JavaScript. Storybook replaces the introduction when it renders; keep its text factual and in step with the design system. `npm run design:build` checks both.

The Storybook manager (the outer document) loads the shared `leave.css` and `leave.js`, approved on 7 December 2026. Actual departures from the design system use the same exit effect and `?leave=preview` controls as the website. Never install the navigation/exit handlers in preview iframes; the Bevegelse story stays an isolated demo.

## Visual identity

- Preserve the existing black, charcoal and off-white ADB identity and the voice of Collection 01.
- Keep **Fint tøy. Stygt vær.** as the brand motto. Use straightforward Norwegian product copy with dry humor where it belongs. Preserve the brand's wording rather than replacing it with generic sales language.
- The main punchline is exactly: **Sykkeltøy for landevei, brostein og dårlig dømmekraft.** Keep the complete wording.
- IBM Plex Sans is the approved body font (chosen by Per Allan on 6 December 2026) for site copy, navigation, buttons and forms. Use the shared `--font-body` variable from `typography.css` and self-hosted WOFF2 faces in `fonts/ibm-plex-sans.css`. Arial/Helvetica remain fallbacks. Preserve existing wordmarks, Impact/Arial Narrow display headings and intentionally editorial serif treatments. The homepage wordmark's DM Sans and Roads' Instrument Serif italics are self-hosted in `fonts/` by the same installer (14 December 2026); no page may request Google Fonts at runtime. Do not add other font families or icon fonts. Run `npm run fonts:install` when the local font files are missing; never claim the selected font is rendered before verifying loading.
- Vaskelapper and hangtags currently exist only as design sketches, not physical or approved production labels. Never present unconfirmed fibre composition, care instructions, pad specifications or size mappings as facts.
- Show the care-label and hangtag designs with a small “Foreløpig utforming – oppdateres fortløpende” disclaimer. Use the per-garment SVG care-label variant, not a Jersey 01 label on Bib 01. Leave size and fibre composition unconfirmed until verified; keep those data out of Product JSON-LD.
- Supplier sample panel compositions and written care advice received on 7 December 2026 live in `scripts/product_data.py`, with provenance and outstanding questions in `docs/supplier-tech-pack-2026-12-07.md`. Reuse these data in product copy, Markdown and label sketches. Do not collapse panel percentages into a whole-garment composition. The supplier identifies the bib pad as Elastic Interface Paris HP; duration, density, thickness and version remain unconfirmed. The worksheet says “room temperature”; Per Allan explicitly clarified 30 °C on 7 December 2026. Use 30 °C in copy and label drafts, retaining the distinction in the source record. Jab subsequently confirmed max 30 °C, normal or gentle cycle in a laundry bag, no bleach/additives/softener, no tumble drying, hanging air drying, no ironing and hanging storage (email `1a24f3c40e60ee2f`). Use these confirmed instructions and matching draft symbols; no wash-cycle bar is needed because normal washing is allowed. Jab described professional cleaning as not recommended. Per Allan explicitly chose “Skal ikke renses” and the crossed-circle (do not dry clean) symbol on 7 December 2026. Apply that ADB decision consistently to both garments and label sketches, retaining its provenance separately from the supplier wording. Production-label approval remains pending. Per Allan confirmed China as the country of manufacture on 7 December 2026; show Kina in product data and Made in China on label sketches. ADB sizing and production-label approval remain pending.
- Label artwork must be actual vector geometry and text with transparent surroundings, not a raster image embedded in SVG or a screenshot with a mismatched backdrop. Use existing system fonts. Preserve true transparent hang holes. Present sketches directly on the section background with generous, aligned space; use the same paper background in enlargement so dark care-label text stays legible. Source sketches are references, not finished presentation assets.

## Links, icons and motion

- Every link needs a deliberate visible hover response, including text links, product-card calls to action, navigation, logos and footer links. Provide an equally clear `:focus-visible` state for keyboard users. Do not rely on an arrow moving as the only indication of hover.
- Use the site's own SVG icon in `icons.svg#arrow`, with `currentColor`. Do not use Unicode arrow glyphs, emoji arrows, generic icon libraries or a different arrow drawn inline for a new feature. Add custom icons to the shared sprite as actual needs arise.
- A directional text link uses an `adb-link__label` span and a sibling SVG with `adb-arrow`. The underline belongs to the label only and must stop before the icon. Do not underline the entire anchor when it contains an arrow.
- Underline interaction: keep a quiet baseline and reveal a stronger line smoothly across the label on hover/focus. Product cards must trigger this on the CTA label when any part of the card link is hovered or focused.
- Motion follows meaning: a down arrow moves a few pixels vertically down; an up arrow moves vertically up; a forward arrow moves forward; a diagonal arrow moves along its diagonal. Keep movement small and avoid layout shifts. Use the shared CSS rather than per-page hover variations.
- Current arrow geometry has square cuts and a deliberate gap between shaft and head. Rotate the shared symbol for direction instead of making independent variants. Arrow travel is 3px; underline reveal is approximately 240ms and arrow movement approximately 220ms. Change those values in the shared component if the design evolves.
- Text selection uses the shared `::selection` rule in `interactions.css`: an inversion like filled buttons (off-white with charcoal text on dark surfaces, charcoal with off-white on paper). Extend its light-surface list when adding a new paper surface instead of styling selection per page.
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

Keep `?leave=preview` available on every page with replay and close controls. Closing the preview must preserve other query parameters. Never add artificial navigation delays to make the effect visible: quick navigations and closing tabs may provide no opportunity to paint. Clear the overlay after cancelled navigation and history restoration, and keep the completed departure frame visible until navigation finishes or is explicitly cancelled. Never dismiss a real exit overlay on a timer. Reduced-motion users get no animated departure.

## Pages and editing

- Structured data: Organization, Brand and WebSite are defined once in `scripts/site_entities.py` with `name` ATELIER DU BROSTEIN and `alternateName` ADB / Atelier du Brostein and identical `@id` values on every page. Generated pages get them automatically; run `python3 scripts/apply-site-entities.py` after changing them. Add a profile to `SAME_AS` only once it exists and is the brand's own (approved 14 December 2026); never guess profile URLs.
- `llms-full.txt` is generated from the Markdown counterparts by `build-products.py`. Update the `.md` counterpart with any visible homepage or Roads change, then rebuild.

- Soft-launch routes: `/products/`, `/jersey-01/`, `/bib-01/`, published on 6 December 2026. Per Allan approved indexing of all three on 14 December 2026: they use `index, follow` and are listed in the sitemap, `llms.txt` and `llms-full.txt` (`INDEXED` in `scripts/build-products.py`). Per Allan approved linking `/products/` from the homepage on 14 December 2026: a COLLECTION 01 item in the homepage navigation and a directional link in the Collection 01 story. The product pages themselves are reached through `/products/`. A public social post does not imply approval to change discovery/indexing.
- Security headers and source-file blocking live in the root `.htaccess` (approved 18 December 2026). Keep them on every response; add `AddType` for new file types because `nosniff` is on. Do not add a script/style Content-Security-Policy without hashes/nonces for gtag, inline JSON-LD and Cloudflare's email script and a browser review. Never commit real keys, D1 IDs or Wrangler configuration: the GitHub repository is public.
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

For any new page or changed shared component, review normal and compact headers at desktop and mobile widths, text-link and full-card hover, keyboard focus, arrow/underline separation, open accordion spacing, hash-free scrolling and reduced-motion behavior. Review the existing pages affected by a shared change as well as the new page. Do not add an unapproved font request, duplicate analytics, or drift into a page-specific interaction pattern.

After product content changes, run:

```sh
python3 scripts/build-products.py
python3 scripts/check-products.py
```

For feedback handler changes, run `node --test feedback/worker.test.mjs`. For IndexNow changes, run `npm run check:indexnow`. Submit to IndexNow only after the FTP upload has finished and only for indexable sitemap URLs (`npm run indexnow -- --changed <ref>`, then `--send`). Keep the root key file `<key>.txt` uploaded and unchanged. After an FTP upload, run `npm run check:live` and fix every reported missing or stale file before calling the upload done; comparing HTML alone missed an unuploaded `tokens.css` for over a week. Run `git diff --check` before finishing. Use the local preview (`node scripts/preview-products.mjs`) to review responsive layout and interaction where browser access is available. Report when visual inspection was unavailable; DOM checks do not establish visual correctness.

## Design workbench

Storybook lives in `design/`, with separate development dependencies. Start with `npm run design:install`, then `npm run design:dev`. Examples import the actual site CSS and extract existing generated product markup; do not copy components into a second style system. `design/.storybook/workbench.css` is for specimen framing only. Document simulated behavior explicitly and never send real feedback or analytics from stories. Production behavior remains in the existing shared sources. Per Allan approved public search indexing on 6 December 2026: the workbench manager uses `index, follow`; raw duplicate iframe canvases retain `noindex, follow`. Run `npm run design:build` before publishing the static output separately; do not FTP Storybook sources or dependencies to the website.

The design workbench starts with a standalone `Start` documentation page (`design/stories/Start.mdx`), followed by numerically ordered independent sections and subpages. Do not nest the library under Start. Its introductory text and graphical cards must link to every existing subpage; keep their targets and the explicit Storybook menu order in sync.

## Accessibility and clean controls

- Target WCAG 2.2 AA. WCAG 3 is still a draft; do not describe it as the conformance baseline. These are implementation rules, not a claim of full-site conformance.
- Minimum text contrast is 4.5:1 (large text 3:1). Essential control boundaries/icons need 3:1 against adjacent colors. Keep decorative divider colors separate from readable text and essential control borders. Check normal, hover, focus, error and pending states after the browser cascade, not only token values.
- Buttons and full-card links have no text underlines, including in Storybook Docs. Buttons use clear surfaces/borders with deliberate hover and keyboard focus. Plain prose links retain a non-color visual cue; do not remove their affordance indiscriminately. Underline-only directional links continue to use the shared label/arrow pattern where appropriate.
- No default blue links or accidental Storybook prose styles in ADB-designed pages. Apply the ADB docs theme and scoped resets without changing the production component styles to compensate for workbench defaults.
- Keep a visible focus outline, prevent focused controls being obscured, use semantic controls and visible form labels, and announce feedback states. Project button target goal is 44 × 44 CSS pixels (WCAG 2.2 AA minimum 24 × 24 with exceptions). Check 200% text resizing, 320px reflow and reduced motion.
- The design workbench has a numbered Accessibility page with guidance and calculated color-pair examples. Calculated ratios and a successful build do not constitute a rendered contrast audit or full accessibility certification.
- Use correct Norwegian display names in Storybook, including Spørsmål and Størrelse. ASCII export identifiers may remain stable for URLs.

- Button surfaces stay stationary on hover: use color, border and surface transitions, never translate the whole button. Directional icons may retain the small shared arrow movement. Center button labels independently of their icon and inherit the button state color.
- Standalone designed Storybook documentation belongs inside `sb-unstyled` to opt out of generated prose rules. Set heading continuation lines to inherit the full heading font; do not let generic span typography replace the existing heading stack.

### Approved body typography

Per Allan chose IBM Plex Sans for both the design system and website on 6 December 2026. The earlier Barlow and Archivo trials are retired. The Typography comparison keeps Arial/Helvetica only as a historical reference and defaults to IBM Plex Sans. There are no runtime Google Fonts requests for the new body family. `scripts/install-fonts.mjs` downloads Latin/Latin-extended variable WOFF2 files and the OFL license, writes content-hashed files, then regenerates page references. The checked-in bootstrap face stylesheet uses fallbacks until installation succeeds; do not publish it as completed typography. OG rendering must confirm the real font loaded before creating new PNGs. SVG production-label sketches retain their separately drawn artwork typography.

The approved design-system hosting target is `https://atelierdubrostein.no/design/` on the existing webhotel. Build with relative asset paths and upload only the contents of `design/storybook-static/`, including its indexing `.htaccess`, to that subdirectory. Keep internal Storybook links subpath-safe; no separate subdomain or hosting service is needed. Hosting choice is not evidence of completed upload or production verification.

Logo/icon documentation is in `design/stories/brand.stories.js`; spacing/layout documentation is in `design/stories/layout.stories.js`. Use the existing wordmark, `icon.svg` and shared arrow sprite. Distinguish the documented reference spacing scale from existing production values; do not imply a whole-site token migration has happened.


### Browser-UI departures

`leave.js` observes external clicks/native navigation and uses a passive `beforeunload` fallback for bookmark/address-bar departures that do not expose an early destination event. Never call preventDefault, assign returnValue or delay navigation. Suppress known internal links, reloads and same-origin form submissions; beforeunload alone cannot determine the destination, so document the limitation for unclassified departures. Keep the overlay through pagehide and clear on pageshow/navigation abort or explicit Escape/pointer recovery. Do not use a timeout to dismiss the completed exit frame while the next page may still be loading. Reduced-motion users get no departure animation. A unit test does not prove the browser painted a frame: test an actual bookmark and Back in the target browser. Firefox may disable its BFCache when a beforeunload listener is present; verify the tradeoff during browser review.

Run `npm run check:leave` for exit event logic, and `npm run design:build` for the static workbench and its artifact checks. The Bevegelse story is an isolated CSS demo, not a second navigation implementation.

Storybook must import the shared SVG symbol sprite with `?url&no-inline`. External `<use>` references need a real same-origin resource; Vite-inlined data URLs can render blank. The design artifact checker verifies that the emitted SVG contains the original symbol geometry.

Image guidance lives in `design/stories/media.stories.js`; voice guidance lives in `design/stories/tone.stories.js`. Use original sample images, actual source dimensions in srcset, useful alt text and captions explaining source/status. Label sketches remain provisional per garment. Preserve the exact motto and punchline. Keep humor out of technical care instructions and error recovery; success copy requires confirmed storage. Storybook image enlargement is a local demonstration with no GA events.


### v1 workflow and reference

`tokens.css` is the source of truth for the first semantic color/control/layout roles. Product styles consume those roles and preserve their previous values; the rest of the site is only partially migrated. Keep legacy ink/paper semantics separate, especially on Roads. New shared styles should use semantic role names. Upload token dependencies before updated styles/HTML and refresh asset hashes after changes.

Jersey 01 is the reference page for integration review. The manual checklist is in `design/stories/reference.stories.js`; checking a local box is not recorded test evidence. Workflow documentation is in `design/stories/workflow.stories.js`. Status and change records live in `design/status.json` and are rendered by `status.stories.js`. Update the record for shared design decisions and distinguish approved direction, implemented code, manual verification and publication. The current v1 is ready for review, not declared fully audited or deployed. Do not introduce commerce components before the sale flow is defined.

Filled-button keyboard focus must change the surface/text colors as well as show a 3px semantic focus ring with a 5px gap. Do not derive a filled button ring from currentColor: dark button text makes it invisible against the dark page. Secondary buttons invert to a light surface. Keep focus stationary and visible on both dark and paper sections.
