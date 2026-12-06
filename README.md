# Atelier du Brostein

**Fint tøy. Stygt vær.**

**Sykkeltøy for landevei, brostein og dårlig dømmekraft.**

An independent Norwegian cycling project, built around functional apparel, a distinct visual identity and a particular affection for cobblestones, bad weather and long days on the bike.

[atelierdubrostein.no](https://atelierdubrostein.no/)

## The project

Atelier du Brostein (ADB) started as a joke. Then it became a project.

Collection 01 starts with **Jersey 01** and **Bib 01**. The first samples are here; fit, comfort and practical details are being tested before the first small production order. Prices have not been announced. Socks and gloves are possible later additions.

The product pages were soft-launched on **6 December 2026**, with a shared collection link posted on Facebook. They remain outside the homepage navigation, sitemap and `llms.txt`, with `noindex, follow`. Public access and social sharing are intentional; search indexing is a separate decision.

| Page | URL |
| --- | --- |
| Home | [atelierdubrostein.no](https://atelierdubrostein.no/) |
| Collection 01 | [products/](https://atelierdubrostein.no/products/) |
| Jersey 01 | [jersey-01/](https://atelierdubrostein.no/jersey-01/) |
| Bib 01 | [bib-01/](https://atelierdubrostein.no/bib-01/) |
| Roads / 001 | [roads/](https://atelierdubrostein.no/roads/) |

The current product images are original factory photographs of the samples. Action photography is planned from Torrox, where Allan and friends will ride from 15 December. Care-label and hangtag artwork is presented as provisional SVG design sketches. Fibre composition, care instructions, pad details and size mappings must be confirmed with the supplier before being published as facts.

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
git diff --check
```

The checks cover product links, assets, metadata, structured data, FAQ parity, analytics privacy and feedback storage behavior. Also review changed UI at desktop and mobile widths, including keyboard focus and reduced motion. Automated checks do not replace visual review.

[AGENTS.md](AGENTS.md) is the source of truth for the site's shared design and implementation rules: existing fonts, custom SVG arrows, label-only underlines, visible hover/focus, generous accordion spacing, fixed compacting headers, clean scroll URLs, form behavior and motion. Apply these across the entire site.

## Shared presentation

| Responsibility | Files |
| --- | --- |
| Home and Roads styles | `styles.css` |
| Product styles, gallery, feedback and events | `products/products.css`, `products/products.js` |
| Shared hover, focus, underlines and directional arrows | `interactions.css`, `icons.svg` |
| Fixed header and fragment-free in-page scrolling | `navigation.css`, `navigation.js` |
| Site-exit effect | `leave.css`, `leave.js` |
| Product copy, HTML, Markdown and JSON-LD generation | `scripts/build-products.py` |
| Transparent vector label artwork | `scripts/label_artwork.py` |
| OG artboards and PNG rendering | `scripts/build-og.py`, `og/og.css`, `scripts/render-og.mjs` |
| Feedback API and database schema | `feedback/worker.mjs`, `feedback/migrations/` |
| Canonical host and directory redirects | `.htaccess` |

The header stays fixed and compacts after 64px of scrolling. In-page navigation scrolls to its target without leaving hash fragments in the address bar. Directory pages use trailing slashes; the server permanently redirects `/products` to `/products/` while retaining query parameters.

The site-exit effect closes charcoal panels around the centered ADB wordmark on same-tab departures to another site. Test it on any page with `?leave=preview`, for example <http://127.0.0.1:4173/jersey-01/?leave=preview>. It never delays navigation and respects reduced motion; fast departures and tab closure may provide no opportunity to paint.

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

The pinned `playwright-core` dependency is a local build tool, not a production dependency. The command builds five artboards, renders the PNGs, writes `og/manifest.json` and updates social metadata on all five pages. Inspect the results at <http://127.0.0.1:4173/og/> and in `og/images/`.

Image filenames contain a content hash. Preserve old images so existing shares keep working. The Collection 01 preview has been verified in Facebook Sharing Debugger and in the published Facebook post.

See [og/README.md](og/README.md) for the rendering and publishing workflow.

## Publish to the webhotel

GitHub stores the source and generated outputs. The current publishing workflow is **manual FTP** to the existing webhotel, with Cloudflare in front; a Git commit does not deploy the website.

1. Regenerate affected product pages and, when artwork changes, render the OG images. Run the relevant checks and inspect the result locally.
2. Upload changed images, SVGs, CSS and JavaScript first, keeping their repository-relative paths. For social previews, upload `og/images/` before HTML.
3. Upload the updated HTML and matching Markdown. Shared asset changes may affect several pages. Generated product pages use content-hashed `?v=` asset URLs; rebuild after changing referenced CSS or JavaScript.
4. Upload the root `.htaccess` when server rules change. Ensure the FTP client shows hidden files.
5. Check production pages, asset loading, redirects and form behavior. Use [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) to refresh and inspect a changed share preview. Purge relevant Cloudflare cache entries if stale files persist; incognito does not bypass CDN caching.

Do not upload `node_modules/`, build scripts, `feedback/`, local databases or development OG templates/gallery. The feedback Worker is deployed separately through Cloudflare; FTP does not update it. See the component documentation before changing its deployed code or schema.

## Discoverability

The site uses page-specific metadata, canonical URLs, Open Graph/Twitter cards, JSON-LD, Google Search Console verification, Markdown counterparts and `llms.txt` for the indexed site content.

Collection and product markup describes the visible content without invented prices, availability or ratings. FAQ structured answers match the visible FAQs; do not promise Google FAQ rich results. The soft-launch pages retain `noindex` until an explicit indexing decision. Markdown counterparts are also excluded from indexing by `.htaccess`.

**Fint tøy. Stygt vær.**

© 2026 Atelier du Brostein
