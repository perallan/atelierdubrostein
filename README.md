# Atelier du Brostein

**Fint tøy. Stygt vær.**

**Sykkeltøy for landevei, brostein og dårlig dømmekraft.**

An independent Norwegian cycling project, built around functional apparel, a distinct visual identity and a particular affection for cobblestones, bad weather and long days on the bike. This repository contains the static website, its ADB design system, product-page generators and an anonymous feedback service on Cloudflare Workers + D1.

[atelierdubrostein.no](https://atelierdubrostein.no/)

## The project

Atelier du Brostein (ADB) started as a joke. Then it became a project.

Collection 01 starts with **Jersey 01** and **Bib 01**. The first samples are here; fit, comfort and practical details are being tested before the first small production order. Prices have not been announced. Socks and gloves are possible later additions.

The product pages were soft-launched on **6 December 2026**, with a shared collection link posted on Facebook. On **14 December 2026** Collection 01, Jersey 01 and Bib 01 were opened for search (`index, follow`, listed in the sitemap, `llms.txt` and `llms-full.txt`), and the homepage gained links to Collection 01. The indexed set is `INDEXED` in `scripts/build-products.py`.

| Page | URL |
| --- | --- |
| Home | [atelierdubrostein.no](https://atelierdubrostein.no/) |
| Collection 01 | [products/](https://atelierdubrostein.no/products/) |
| Jersey 01 | [jersey-01/](https://atelierdubrostein.no/jersey-01/) |
| Bib 01 | [bib-01/](https://atelierdubrostein.no/bib-01/) |
| Roads / 001 | [roads/](https://atelierdubrostein.no/roads/) |

The current product images are original factory photographs of the samples. Action photography is planned from Torrox, where Allan and friends will ride from 15 December. Care-label and hangtag artwork is presented as provisional SVG design sketches. The supplier tech pack received on 7 December confirms panel compositions, fabric weights, a YKK zipper and an Elastic Interface Paris HP pad. Jab’s follow-up confirms max 30 °C, normal/gentle washing in a laundry bag, no bleach/tumble drying/ironing, hanging air drying and hanging storage. ADB has chosen “Skal ikke renses” and the crossed-circle symbol, approved by Per Allan. Country of manufacture is China, confirmed by Per Allan. Pad technical ratings, final ADB sizing and production-label approval remain pending. Source notes are in [docs/supplier-tech-pack-2026-12-07.md](docs/supplier-tech-pack-2026-12-07.md); shared data for generated pages and labels are in `scripts/product_data.py`.

## Roads / 001

**Four Days on the Stones.** In November 2026, four days of riding in Belgium and Northern France became the first entry in the ADB photographic journal.

Flanders. Oudenaarde after dark. Wallers–Arenberg. The Muur.

Original photographs from roads actually ridden. **Ridden. Not staged.**

## Run locally

The public website is static HTML, CSS and JavaScript. No CMS or frontend framework is required on the webhotel. Python 3 generates product pages and OG templates; the local feedback preview requires Node 22.13+ with `node:sqlite`.

```sh
python3 scripts/build-products.py
node scripts/preview-products.mjs
```

Open <http://127.0.0.1:4173/products/>. An optional port can be supplied, for example `node scripts/preview-products.mjs 4174`.

The preview runs the actual feedback Worker handler against a separate local SQLite database in the OS temporary directory. It does not write to production D1. Product analytics queue locally for inspection without loading Google's script.

## Edit and verify

Edit product content in `scripts/build-products.py`, then regenerate the HTML, Markdown and JSON-LD together. Do not edit generated product pages alone.

```sh
python3 scripts/build-products.py
python3 scripts/check-products.py
node --test feedback/worker.test.mjs
npm run check:leave
git diff --check
```

The checks cover product links, assets, metadata, structured data, FAQ parity, analytics privacy and feedback storage behavior. Also review changed UI at desktop and mobile widths, including keyboard focus and reduced motion. Automated checks do not replace visual review.

[AGENTS.md](AGENTS.md) is the source of truth for the site's shared design and implementation rules: approved typography, custom SVG arrows, label-only underlines, visible hover/focus, generous accordion spacing, fixed compacting headers, clean scroll URLs, form behavior and motion. Apply these across the entire site.

## ADB design system

The design system runs on **Storybook 11.0.2** in `design/`, using the actual website styles and generated component markup. Its current v1 is **ready for review**, with **17 documentation pages** and **16 graphic entries from Start**.

| Section | Contents |
| --- | --- |
| Start | Introduction and cards linking to every documentation section |
| 01 Foundations | Colors, typography, WCAG 2.2 AA guidance, logo/icons, spacing/layout, images, voice and semantic tokens |
| 02 Components | Links, buttons, product-card entry, keyboard focus, FAQ and size guide |
| 03 Patterns | Header states, anonymous-feedback states and motion |
| 04 Workflow | New-page recipe, source-file map, Jersey 01 review checklist, status and change records |

```sh
npm run design:install
npm run design:dev
```

Open [Start](http://127.0.0.1:6006/?path=/docs/start--docs). The website can run separately on port 4173 for real integration testing.

```sh
npm run design:build
```

Storybook renders its pages with JavaScript, so `scripts/finalize-design.mjs` writes a short static introduction (with links to the homepage, Collection 01 and Roads) and the shared ADB JSON-LD into the exported `index.html`. Search engines and AI services that do not run JavaScript see that text; Storybook replaces it as soon as it loads.

The build exports static files and runs `scripts/check-design.mjs`. It checks documentation order, Start-card destinations, Norwegian labels, subpath-safe entry assets, indexing settings, the external SVG symbol sprite and font checksums. `npm run design:check` repeats those artifact checks against an existing build.

**Deployment is deferred.** The selected target is `https://atelierdubrostein.no/design/` on the existing webhotel. When ready, upload only the contents of `design/storybook-static/`, including `.htaccess`, to `/design/`. No separate hosting service or subdomain is needed. The documentation manager permits indexing; raw duplicate iframe canvases retain `noindex, follow`.

`design/status.json` records v1 status and decisions. Jersey 01 is the reference page for integration review. Its checklist covers responsive layout, fonts, keyboard use, zoom, galleries, form states, reduced motion, browser departures and Back restoration. Checklist boxes are temporary notes, not persisted test evidence.

The core visual direction has been approved during iteration. Static checks and targeted DOM/event checks pass; a complete manual browser/accessibility review is still pending. Contrast calculations do not certify full WCAG conformance. Storybook feedback and image demos do not send production submissions or analytics. The outer manager uses the shared site exit effect; preview iframes retain isolated demos without automatic navigation handlers.

See [design/README.md](design/README.md) for the workbench and [AGENTS.md](AGENTS.md) for the project-wide rules.

## Typography

IBM Plex Sans is selected for body text, navigation, buttons and forms across the website and design workbench. Display headings and existing wordmarks retain their typography. The homepage wordmark's DM Sans and the Roads editorial italics in Instrument Serif are self-hosted alongside it; no page requests Google Fonts at runtime. The shared family is `--font-body` in `typography.css`. All five pages also load `tokens.css` for semantic roles. Upload it with updated styles and HTML.

```sh
npm run fonts:install
```

This downloads licensed Latin and Latin-extended WOFF2 files for all three families, creates one self-hosted stylesheet per family, records checksums and refreshes HTML references. The selected WOFF2 files, license and checksum manifest are now present in `fonts/`. The command reinstalls them when needed and refreshes HTML asset references. Keep font files and the license together in Git and FTP uploads; a missing font must not be mistaken for a verified fallback-free rendering. Restart Storybook, review layout and font loading, then regenerate OG PNGs with `npm run og:render`. Upload fonts and changed styles before HTML. See [fonts/README.md](fonts/README.md).

## Shared presentation

| Responsibility | Files |
| --- | --- |
| Home and Roads styles | `styles.css` |
| Semantic colors and initial layout roles | `tokens.css` |
| Self-hosted IBM Plex Sans, DM Sans and Instrument Serif; the shared body family | `fonts/`, `typography.css` |
| Design-system decisions and release stage | `design/status.json` |
| Product styles, gallery, feedback and events | `products/products.css`, `products/products.js` |
| Shared hover, focus, underlines and directional arrows | `interactions.css`, `icons.svg` |
| Fixed header and fragment-free in-page scrolling | `navigation.css`, `navigation.js` |
| Site-exit effect | `leave.css`, `leave.js` |
| Product copy, HTML, Markdown and JSON-LD generation | `scripts/build-products.py` |
| Organization, Brand and WebSite JSON-LD shared by every page | `scripts/site_entities.py`, `scripts/apply-site-entities.py` |
| Full-text file for language models | `scripts/build-llms-full.py` → `llms-full.txt` |
| Supplier panel data and written care advice | `scripts/product_data.py` |
| Transparent vector label artwork | `scripts/label_artwork.py` |
| OG artboards and PNG rendering | `scripts/build-og.py`, `og/og.css`, `scripts/render-og.mjs` |
| Feedback API and database schema | `feedback/worker.mjs`, `feedback/migrations/` |
| Canonical host and directory redirects | `.htaccess` |

Semantic tokens are introduced incrementally. Product colors, control borders, section spacing and content widths use the first set, with established values preserved. The homepage and Roads also load `tokens.css`; this is not a claim that all their styles have been migrated. Legacy ink/paper names have different meanings on Roads, so new shared components use semantic roles.

Buttons remain stationary on hover. Keyboard focus inverts the button surface/text and adds an explicit light 3px ring with a 5px gap, independent of the text color. Text-link underlines stop before the shared arrow.

The header stays fixed and compacts after 64px of scrolling. In-page navigation scrolls to its target without leaving hash fragments in the address bar. Directory pages use trailing slashes; the server permanently redirects `/products` to `/products/` while retaining query parameters.

The site-exit effect closes charcoal panels around the centered ADB wordmark on external link departures. A passive beforeunload fallback also covers unclassified departures from bookmarks or the address bar; that fallback has no destination URL. Known internal navigation, reloads and same-origin form submissions are suppressed when identified. The overlay stays through pagehide and clears on pageshow or a real abort. A slow destination keeps the completed frame visible; Escape or renewed pointer interaction recovers a stopped browser-UI departure. Test it on any page with `?leave=preview`, for example <http://127.0.0.1:4173/jersey-01/?leave=preview>. It never delays navigation and respects reduced motion; fast departures and tab closure may provide no opportunity to paint.

## Anonymous feedback and measurement

Visitors can leave a reaction and optionally share usual size, preferred fit, purchase interest, missing information and a short comment. All fields belong to one form. Successful storage clears the fields; failures preserve the answers for retry.

Production submissions use **Cloudflare Worker → D1** at `/api/feedback`, independently of Google Analytics. The Worker and D1 database are named `adb-product-feedback`, with database binding `DB`. Production storage was verified on 6 December; the two initial test responses were subsequently removed. Read replies privately in D1 Console. There is no public read endpoint.

The application stores no IP address, user agent or contact fields with a response. Comments and request UUIDs never go to GA. Counts represent submitted responses, not guaranteed unique people or orders. Users are asked to avoid personal information in comments; infrastructure providers process their own request data separately.

All five website pages include the existing GA4 property **G-H5M2D723YM**. Keep a single delivery path through the direct Google tag; do not duplicate events through Zaraz. Production page views have been observed in GA Realtime. Custom-event delivery and custom dimensions need separate verification.

Share source-tagged links such as <https://atelierdubrostein.no/products/?source=facebook>. The supported source is carried into product links and feedback; canonical and OG URLs remain undecorated.

See [feedback/README.md](feedback/README.md) for the event list, setup, privacy boundaries and SQL queries for following responses.

## Social previews

Every website page has its own **1200 × 630 PNG**, rendered from HTML/CSS in installed Google Chrome with the existing fonts and original photographs.

```sh
npm install
npm run og:render
```

The pinned `playwright-core` dependency is a local build tool, not a production dependency. The renderer verifies that the real local IBM Plex Sans face loaded before capturing; missing fonts fail instead of silently producing fallback-font PNGs. The command builds five artboards, renders the PNGs, writes `og/manifest.json` and updates social metadata on all five pages. Inspect the results at <http://127.0.0.1:4173/og/> and in `og/images/`.

Image filenames contain a content hash. Preserve old images so existing shares keep working. The Collection 01 preview has been verified in Facebook Sharing Debugger and in the published Facebook post.

See [og/README.md](og/README.md) for the rendering and publishing workflow.

## Publish to the webhotel

GitHub stores the source and generated outputs. The current publishing workflow is **manual FTP** to the existing webhotel, with Cloudflare in front; a Git commit does not deploy the website.

1. Regenerate affected product pages and, when artwork changes, render the OG images. Run the relevant checks and inspect the result locally.
2. Upload changed images, SVGs, CSS and JavaScript first, keeping their repository-relative paths. For social previews, upload `og/images/` before HTML.
3. Upload the updated HTML and matching Markdown, then `llms.txt`, `llms-full.txt` and `sitemap.xml` when they changed. Shared asset changes may affect several pages. Generated product pages use content-hashed `?v=` asset URLs; rebuild after changing referenced CSS or JavaScript.
4. Upload the root `.htaccess` when server rules change. Ensure the FTP client shows hidden files.
5. Notify IndexNow (Bing and other IndexNow engines) once the upload is finished. First a dry run, then `--send`. Use the commit that was live before the upload as the reference:

   ```sh
   npm run indexnow -- --changed <previous-live-commit>
   npm run indexnow -- --changed <previous-live-commit> --send
   ```

   Only URLs in `sitemap.xml` are sent; the script refuses to send unless the live key file `/<key>.txt` matches the repository. `--all` submits every sitemap URL. Google does not use IndexNow; use URL Inspection in Search Console for Google.
6. Run `npm run check:live`. It starts from every sitemap page plus `llms.txt`, `llms-full.txt`, `robots.txt` and `sitemap.xml`, follows the same-site files they load (HTML, CSS `url()`/`@import`, srcset, OG images, manifest icons) and fails on anything that does not answer 200 or differs from the repository. A failing file is fetched again with a cache-buster to tell a missing or outdated upload apart from a stale Cloudflare/Varnish copy that only needs purging. Cloudflare's email obfuscation is decoded before HTML is compared. It does not parse JavaScript, so lazily loaded Storybook chunks are only covered when linked.
7. Check production pages, redirects and form behavior in a browser. Use [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) to refresh and inspect a changed share preview. Purge relevant Cloudflare cache entries if stale files persist; incognito does not bypass CDN caching.

Do not upload `node_modules/`, build scripts, `feedback/`, local databases, Storybook source files or development OG templates/gallery. The design-system export is a separate upload when it is ready. The feedback Worker is deployed separately through Cloudflare; FTP does not update it. See the component documentation before changing its deployed code or schema.

## Security

The website is static, but it is not without an attack surface. The biggest risk is access: anyone with the FTP, webhotel, Cloudflare (including DNS), GitHub or domain-registrar account can put script on every page. Use SFTP/FTPS, unique passwords and two-factor authentication on all of them. The GitHub repository is public, so never commit keys, database IDs or `wrangler` configuration with real values.

The root `.htaccess` sets HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, a narrow `Content-Security-Policy` (`frame-ancestors`, `base-uri`, `object-src`, `form-action` only) and `Permissions-Policy` on every response, and answers 404 for source folders and files (`feedback/`, `scripts/`, `docs/`, `node_modules/`, `.py`, `.mjs`, `.sql`, `package.json`, dotfiles) even when uploaded by mistake. A full script/style CSP is deliberately not set yet: gtag, inline JSON-LD, the inline GA bootstrap and Cloudflare's email obfuscation script would need hashes or nonces and a separate browser review. `nosniff` requires correct MIME types; add an `AddType` when introducing a new file type. `npm run check:live` verifies the headers and that source files are not served.

The anonymous feedback endpoint (`/api/feedback`) is a Cloudflare Worker, not static. It checks `Origin` and limits body size, but `Origin` can be forged outside a browser. Protect it with a Cloudflare rate-limiting rule (for example 5 requests per minute per IP on that path) rather than trusting the check alone.

## Discoverability

The site uses page-specific metadata, canonical URLs, Open Graph/Twitter cards, JSON-LD, Google Search Console verification, Markdown counterparts, `llms.txt` and `llms-full.txt` for the indexed site content.

The brand is described as one entity everywhere: `name` **ATELIER DU BROSTEIN**, `alternateName` **ADB** and *Atelier du Brostein*, with the same `@id` values on every page. The visible text introduces the short form as "Atelier du Brostein (ADB)". Change the shared entities in `scripts/site_entities.py`, rebuild the product pages and run `python3 scripts/apply-site-entities.py` for the homepage and Roads; `scripts/check-products.py` fails if they drift. Add a profile to `sameAs` only once it exists and belongs to ADB.

`llms-full.txt` is generated from the Markdown counterparts by `python3 scripts/build-products.py`. When the visible homepage or Roads text changes, update its `.md` counterpart first.

Collection and product markup describes the visible content without invented prices, availability or ratings, so Google will not offer product rich results. FAQ structured answers match the visible FAQs; do not promise Google FAQ rich results. Markdown counterparts are excluded from indexing by `.htaccess`. The audit behind these choices is in [docs/seo-merkevare-2026-12-14.md](docs/seo-merkevare-2026-12-14.md).

**Fint tøy. Stygt vær.**

© 2026 Atelier du Brostein
