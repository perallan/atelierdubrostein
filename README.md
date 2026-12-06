# Atelier du Brostein

**Fint tøy. Stygt vær.**

An independent Norwegian cycling project. Functional apparel, a distinct visual identity, and a particular affection for cobblestones, bad weather and long days on the bike.

[atelierdubrostein.no](https://atelierdubrostein.no/)

## The idea

Atelier du Brostein (ADB) started as a joke. Then it became a project.

The idea is simple: cycling apparel should be functional, carefully considered and built for actual riding.

No polished racing fantasies. No staged suffering.

**Ridden. Not staged.**

## Collection 01

Our first collection is in development, with an initial focus on:

- Short-sleeve jersey
- Bib shorts
- Socks
- Gloves

Fit, comfort, materials and practical details come first.

The visual identity draws from dark tones, rough textures, wet asphalt, gravel and the cobbled roads of Northern Europe.

## Roads / 001

**Four Days on the Stones**

In November 2026, four days of riding in Belgium and Northern France became the first entry in the ADB photographic journal.

Flanders. Oudenaarde after dark. Wallers–Arenberg. The Muur.

Original photographs from roads actually ridden. No stock photography, no staged scenes.

[Explore ROADS / 001](https://atelierdubrostein.no/roads/)

## The website

### Collection 01 drafts

Local drafts are available at `/products/`, `/jersey-01/` and `/bib-01/`, without links from the public homepage. They currently use `noindex` and are excluded from the sitemap and `llms.txt`.

Start the local preview with `node scripts/preview-products.mjs` and open `http://127.0.0.1:4173/products/`. Anonymous product feedback is saved locally through the same handler prepared for Cloudflare Worker + D1. The production feedback service has not been configured or deployed.

Edit `scripts/build-products.py` and regenerate with `python3 scripts/build-products.py`. All three pages include the existing GA4 property; the Google script is not loaded on localhost. Product pages use the existing Arial/Helvetica and Impact/Arial Narrow font stacks. `interactions.css` adds shared hover and keyboard feedback across the website.

See [feedback documentation](feedback/README.md) for data handling, events, checks and the Cloudflare setup.

### Site exit animation

`leave.css` and `leave.js` add a centered ADB wordmark and charcoal closing panels when navigating to another site in the same tab. All five HTML pages include the same files. Preview with `/products/?leave=preview` (also available on the other pages); the preview has replay and close controls.

`navigation.css` and `navigation.js` provide the fixed, compacting header and URL-clean in-page scrolling across all five pages. Anchor destinations account for the compact header, preserve keyboard focus and respect reduced motion. Incoming old fragment links reach their destination before the fragment is removed from the address bar.

The animation observes native navigation and never delays links, intercepts the browser's Back button or adds unload confirmation dialogs. Internal navigation keeps the existing page transitions. Modified clicks, new tabs, downloads, hash links and email links retain their normal behavior. Reduced-motion preference disables the departure animation. The overlay clears on restored/cancelled pages and has a recovery timeout. Browsers may leave too quickly to paint it; tab closure cannot guarantee an animation.

The website is intentionally small.

No CMS. No frontend framework. No unnecessary dependencies.

Just carefully written HTML, modern CSS and a minimal amount of JavaScript where it adds value.

The site uses native browser capabilities, including:

- Cross-document View Transitions
- CSS scroll-driven animations
- Responsive editorial layouts
- Progressive enhancement
- Reduced-motion support
- Semantic HTML and accessible navigation

The goal is not to demonstrate technology for its own sake. Good frontend engineering should make the experience better without drawing attention to itself.

## Structure

```text
/
├── index.html
├── index.md
├── roads/
│   ├── index.html
│   └── index.md
├── images/
├── llms.txt
└── sitemap.xml
```

The structure above shows the main public content files. Additional assets and configuration files are omitted.

## Discoverability

The site includes:

- Page-specific metadata and canonical URLs
- Open Graph and social sharing metadata
- JSON-LD structured data
- Google Analytics 4
- Google Search Console verification
- Cloudflare integration
- Markdown counterparts of public HTML pages
- `llms.txt` for an overview of official content

HTML and Markdown versions should remain consistent when published content changes.

The Markdown files and `llms.txt` are additional discovery resources, not guarantees of indexing or inclusion in AI-generated answers.

## Principles

Keep it small.

Use native web technologies.

Make every image, animation and line of copy earn its place.

Document real experiences.

**Fint tøy. Stygt vær.**

© 2026 Atelier du Brostein
