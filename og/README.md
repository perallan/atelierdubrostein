# ADB social previews

Five hand-designed HTML/CSS cards, rendered in a real browser to static 1200 × 630 PNG files. This adopts the HTML/CSS-to-browser-image approach without adding a runtime service to the FTP-hosted website. The site continues to serve normal static files.

## Preview the design

```sh
python3 scripts/build-og.py
```

With the existing preview server running, open <http://127.0.0.1:4173/og/>. Individual full-size templates are at `/og/templates/home.html`, `roads.html`, `products.html`, `jersey-01.html` and `bib-01.html`.

These are build-tool artboards, not regular website pages. They deliberately omit the site header, navigation scripts, transitions and analytics so the browser captures only the designed 1200 × 630 canvas. They use the self-hosted IBM Plex Sans body family and the existing display-heading and wordmark stacks. Run `npm run fonts:install` first; the renderer rejects a missing body font instead of silently capturing a fallback. Product photos are original sample photographs; the artwork does not invent or edit garments.

## Render and wire the metadata

Requires Node and an installed Google Chrome. From the repository root:

```sh
npm install
npm run og:render
```

The one development dependency, pinned `playwright-core`, drives the installed Chrome. It does not add a frontend framework or require uploading Node, dependencies or a renderer to the webhotel. The renderer starts its own temporary loopback server, uses a clean browser profile, allows only its own local assets, waits for fonts and image decoding, rejects broken resources and overflowing text, and captures exactly 1200 × 630 at device scale 1.

All five PNGs must succeed before `og/manifest.json` is written and the page metadata updated. A failed browser launch or missing dependency leaves current OG metadata usable. Existing image URLs remain until real PNG files are ready. The product generator consumes the completed manifest on future builds; `apply-og-metadata.py` also updates the homepage and Roads. Metadata includes image URL, type, dimensions, alternative text and matching Twitter image.

## Publish

1. Inspect the PNGs visually, especially the full punchline on Collection 01, photo cropping and legibility at thumbnail size.
2. Upload the newly created files in `og/images/` to the same relative directory on the webhotel.
3. Upload the updated `index.html`, `roads/index.html`, `products/index.html`, `jersey-01/index.html` and `bib-01/index.html`.
4. Use Facebook's Sharing Debugger on the canonical page URL and verify the fetched image and title before posting.

Each PNG filename includes a hash of the actual rendered bytes. Changed artwork receives a new image URL, which matters because social networks cache images separately from the site's CDN. Do not delete old PNGs referenced by existing posts. `og/templates/`, `og/og.css`, the gallery, package files and scripts are build inputs; only `og/images/` is needed in production for the new previews.

The renderer cannot establish that Facebook or LinkedIn has fetched the production files. That last check must happen after FTP upload. The optional `?source=facebook` parameter is useful for the shared landing-page link, while `og:url` keeps the canonical URL without tracking parameters.
