# Product feedback

Three static soft-launch pages, published on 6 December 2026: `/products/`, `/jersey-01/`, `/bib-01/`.

## Local preview

Requires Node 22.13+ with `node:sqlite` (Node 26 is available on this machine).

```sh
python3 scripts/build-products.py
node scripts/preview-products.mjs
```

Open <http://127.0.0.1:4173/products/>. The server binds only to loopback. Optional port: `node scripts/preview-products.mjs 4174`.

The actual Worker handler runs locally with SQLite in the OS temporary directory as `adb-product-feedback-preview.sqlite`. Feedback survives server restarts, but is disposable preview data. No replies are silently discarded or reported as saved when the database fails.

Local previews queue GA calls in `window.dataLayer` for inspection but do **not** load Google's script. The existing property `G-H5M2D723YM` loads on the production domain on all three new pages. This preserves the site's current direct Google tag approach. Do not also forward these events through Zaraz. A Zaraz migration needs one deliberate transport switch and matching consent configuration.

## Static content

Edit `scripts/build-products.py`, then regenerate. HTML, JSON-LD questions/answers and Markdown share the same source. Shared presentation and behavior are in `products/products.css` and `products/products.js`. Outputs are committed static files; the production host does not need Python or Node to serve them.

Current photos are real factory photographs of the samples, not finished production or Torrox action photos. Source originals: `Downloads/ADB-JERSEY` and `Downloads/ADB-BIB`. Responsive JPEG exports are in `products/assets`. Care labels and hangtags remain **unproduced design drafts**; there are no confirmed fibre percentages, care symbols or garment size mappings in the product structured data. The exact pad model remains pending confirmation. Founder impressions are explicitly attributed and are not review ratings.

The soft-launch pages retain `noindex, follow` and are absent from the homepage, sitemap and `llms.txt`. Only after an explicit indexing decision, review the confirmed content, change robots in the generator and add the three URLs to the sitemap and appropriate discovery files. Keep the canonical URLs stable. `noindex` is not access control.

`Product`, `Brand`, `WebPage`, visible `BreadcrumbList` and matching `FAQPage` / `Question` / `Answer` describe the content. The collection entry is a `CollectionPage` with an `ItemList`. Basic Product markup currently has no offer or rated review; it is not eligible for Google's enhanced product snippets yet. No price, availability, GTIN, ratings or certifications have been invented. FAQPage is still Schema.org vocabulary; Google's FAQ rich-result treatment was retired in 2026. Do not substitute QAPage for site-authored FAQs.

## Production Cloudflare setup

Per Allan configured the Worker, D1 binding `DB`, origin variable and exact route through the dashboard on 6 December 2026. A production GET returned the expected 405. His D1 query screenshot confirmed two saved Jersey 01 submissions, including a full response with size L, likely interest and the test comment. The two initial test replies were subsequently deleted in D1 Console. This confirms production form storage; GA Realtime page views have also been observed, while custom-event delivery still needs separate verification. The Wrangler example is a template, not a record of the dashboard's current deployed configuration.

The site is currently static. `/api/feedback` needs a separate Worker route in front of the existing host; adding a `feedback` directory alone will not activate it.

1. Create a D1 database named `adb-product-feedback` in the Cloudflare account serving the domain.
2. Copy `feedback/wrangler.example.jsonc` to `feedback/wrangler.jsonc` and enter the actual D1 database ID.
3. With Wrangler authenticated, run from `feedback/`: `wrangler d1 migrations apply adb-product-feedback --remote --config wrangler.jsonc`.
4. Deploy with `wrangler deploy --config wrangler.jsonc` and verify the exact `atelierdubrostein.no/api/feedback` route. The rest of the existing site's routes stay on the current origin. Do not publish internal source directories to the web host.
5. Add an edge rate-limit rule for POST requests to `/api/feedback`, tuned to real usage. The honeypot and strict validation are basic spam protection, not authentication; browser Origin headers are not proof against scripted clients. A Turnstile integration can be added if actual abuse warrants it.
6. Submit a real test on production, verify the D1 row and the GA event, then remove that test record. Network/HTML errors must keep the visitor's response on screen and offer retry.
7. Keep D1 private. There is no public response-reading or export endpoint. Read aggregate results and comments in D1 Console. Establish a retention period for research replies and remove stale data; avoid adding request logging or personal identifiers.

No Cloudflare resources, credentials or deployments were created by the local implementation. `observability.enabled` is false and the handler never logs bodies. The application does not retain IP, user agent, cookies, full referrer, query strings or precise timestamps with a reply. Cloudflare and Google's own processing remains separate from this response store. Users are asked to avoid personal information in optional comments. Do not promise that free text or all infrastructure processing is inherently anonymous.

An opaque request UUID identifies a single submitted payload for retry deduplication; it is not an account, cookie, visitor identity or GA parameter. A changed payload receives a new UUID. Failed storage does not generate a feedback-submit GA event.

## GA4 measurement

Use source links such as `/products/?source=facebook`, `instagram`, `linkedin`, `strava`, `bike2work`, `torrox` or `qr`. Only these fixed values enter feedback and custom events. Links to products preserve the source. Keep personal identifiers out of URL parameters. The GA page location/referrer strip queries and fragments.

| Event | Meaning |
| --- | --- |
| `collection01_landing_view` | Collection entry viewed |
| `collection01_product_click` | Product card selected |
| `collection01_view` | Individual product viewed |
| `product_interest_click` | Hero feedback link clicked |
| `product_image_view` | Detail photo enlarged |
| `size_guide_view` | Size-guide section opened, currently labelled in progress |
| `product_faq_open` | A question opened, fixed `detail_id` identifies it |
| `product_feedback_start` | First form interaction on this page load |
| `product_feedback_submit` | Response storage confirmed |
| `product_contact_click` | Email link clicked; not a sent email or confirmed signup |

Create event-scoped custom dimensions for `product_id`, `entry_source`, `reaction`, `usual_size`, `fit_preference`, `purchase_intent`, `hesitation`, `detail_id`, `image_id` and `price_status`. Shared product events include `collection: 01`. Feedback uses `price_status: not_announced`. The comment and request UUID never enter GA. Check existing GA4 Enhanced Measurement settings before production to avoid unwanted automatic form tracking.

Use `product_feedback_submit` as a response completion, not as a purchase. A likely intent while price is unknown is an initial signal only. Counts are responses, not guaranteed unique people: the anonymous form intentionally has no visitor identifier. D1 is the source of truth when analytics is blocked.

## Follow responses in D1 Console

Latest 20 responses:

```sql
SELECT created_date, product_id, reaction, usual_size,
       fit_preference, purchase_intent, hesitation, comment
FROM feedback
ORDER BY rowid DESC
LIMIT 20;
```

Response count per garment:

```sql
SELECT product_id, COUNT(*) AS antall_svar
FROM feedback
GROUP BY product_id;
```

Purchase-interest distribution per garment:

```sql
SELECT product_id, purchase_intent, COUNT(*) AS antall
FROM feedback
GROUP BY product_id, purchase_intent
ORDER BY product_id, antall DESC;
```

These are read-only queries. Initial test replies were removed; do not reuse cleanup SQL against real responses without identifying the exact test rows first.

## Checks

```sh
node --test feedback/worker.test.mjs
python3 scripts/check-products.py
```
