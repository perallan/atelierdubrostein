# ADB / Design

Storybook 11.0.2 workbench in the existing ADB repository. Its development dependencies are isolated from the static site's tooling. A branded start page offers graphic entries into foundations, components and patterns. The stories cover typography, existing CSS color variables, directional links, buttons, product-card text, FAQs, the size guide, feedback fields and header states.

## Start

From the repository root, with Node 22.12+ (Node 26 is already used locally):

```sh
npm run design:install
npm run design:dev
```

Open <http://127.0.0.1:6006/>. The product preview can keep running separately on port 4173. Installation creates `design/package-lock.json`; commit it after successful installation. The static build passes with installed Storybook 11.0.2 (latest stable verified on 6 December 2026). The generated story index checks confirm the numeric order, documentation destinations and Norwegian display labels.

The manager uses an ADB dark theme with the existing Arial/Helvetica font stack. Start at `/?path=/docs/start--docs`. Start is a standalone MDX documentation page, not a story group. It introduces the system and links to every independent subpage: numbered colors, typography, accessibility, links/buttons, FAQ/size guide, header and feedback. Explicit nested ordering in `.storybook/main.js` matches the numbered card structure. The welcome page uses native vector cobblestones, typography and component drawings, with shared arrow geometry and hover/focus treatment. No webfonts are introduced. `stories/Start.mdx`, `stories/welcome.js` and `stories/welcome.css` define this documentation landing page only.

## Source of truth

Stories import the actual `products/products.css`, `interactions.css`, `navigation.css` and `leave.css`. `stories/source.js` extracts component markup directly from the generated product pages and uses Vite's asset URL for the shared SVG sprite. Rebuild product pages after changing their generator so the examples stay current.

`workbench.css` supplies specimen framing only. The body uses the product page context so shared selectors work; header position is scoped to its example. No production styles or behavior were changed by this setup. This is the first inventory of existing components, not a completed token extraction or whole-site component migration.

Use the story controls to change direction, button state, accordion state and expanded/compact headers. Review real hover with a mouse and focus with Tab. Resize the canvas for mobile layouts. Respect the OS reduced-motion preference.

The feedback example uses local demonstration behavior with no network request. Its sending/error/success controls illustrate states rather than testing production storage. Header compactness is a controlled class; scroll behavior and the exit animation remain tested on the actual site (including `?leave=preview`). Storybook does not import the product submission or analytics scripts. The manager permits search indexing, approved by Per Allan on 6 December 2026. Raw duplicate iframe canvases retain noindex. The design system is public; indexing settings are not access control.

## Build and publish separately

```sh
npm run design:build
```

Output: `design/storybook-static/`. After a successful build and visual review, upload the **contents** of that folder to `/design/` on the existing webhotel. The public address is `https://atelierdubrostein.no/design/`; no separate domain, DNS or hosting service is needed. The build uses relative asset paths and includes a `.htaccess` that clears the former global noindex header and sets `noindex, follow` only on raw `iframe.html` canvases. Include hidden files in the upload. Do not upload sources, dependencies or overwrite the website root with the workbench build. Verify the production shell, iframe, internal card links and font files after upload. The source folder and export folder are different: publish only `design/storybook-static/` contents.

## Accessibility baseline

Target WCAG 2.2 AA. The numbered Accessibility page documents contrast, keyboard focus, target size, labels, reflow and reduced motion; it calculates contrast pairs from the current site colors. The Docs theme and scoped workbench styles prevent accidental blue prose links, underlined button text and low-contrast default text inside ADB content. Whole-card links and buttons have deliberate hover/focus states without text underlines; prose links retain their affordance. These token-level checks do not certify the rendered workbench or the full website. Review in-browser styles, keyboard navigation, zoom and mobile layout separately.

## Approved body typography

IBM Plex Sans was selected for both website and workbench. Run `npm run fonts:install` from the root to fetch the local WOFF2 files and OFL license, then restart Storybook. Until that succeeds, system fallbacks are shown. Manager, documentation and component previews import the shared local face stylesheet and use the chosen family. There is no longer a runtime Google Fonts trial loader.

`/?path=/story/adb-type--sammenligning` now defaults to the selected font, with Arial/Helvetica retained as a historical comparison. Barlow and Archivo are removed. Display headings and wordmarks remain unchanged. Review Norwegian glyphs, wrapping, keyboard focus, fields and mobile widths before publishing.

## Logo, icons and layout

The numbered foundation pages include 04 Logo og ikoner (existing wordmark, favicon monogram, clear space and the real arrow sprite) and 05 Spacing og layout (a reference scale, current production dimensions, responsive column examples and the actual FAQ spacing). Their Start cards link to independent documentation pages. The reference scale is documented guidance for future work, not an assertion that every current spacing value has been converted to a token.

## Motion

03 Mønstre / 03 Bevegelse documents timing, reduced motion and the browser-UI departure fallback. Its bounded atelier-stamp demo uses actual leave.css without installing navigation handlers in Storybook. Actual bookmark rendering and Back restoration require review on the website in the target browser. Run `npm run check:leave` for event logic; those tests do not establish that the browser painted the effect.

## Images and voice

06 Bilder og dokumentasjon uses original product JPEGs with actual responsive widths, a contain/cover control, provisional vector labels and a local native-dialog enlargement demo with no analytics. 07 Språk og tone records the approved motto/punchline and concrete guidance for product copy, buttons, errors and storage confirmations. Image captions distinguish samples from production and design drafts from approved labels. No supplier claims are invented.

## v1 workflow and status

08 Semantiske tokens reads the real roles in `tokens.css`; product colors, field borders, section spacing and widths consume the first set without changing their established values. This is an incremental migration, not a claim that every page value is tokenized. Upload `tokens.css` before the updated product styles and HTML.

04 Arbeidsmåte contains a new-page recipe, responsibility map, the Jersey 01 reference checklist and status/change records. `design/status.json` is the source of truth for release stage and decisions. v1 is **Til gjennomgang**; a complete browser/accessibility audit and production design-system deployment remain unverified. Checklist boxes are temporary UI notes, not persisted QA results.

The outer Storybook manager imports the shared site exit CSS and JavaScript (approved 7 December 2026). Preview iframes have no automatic navigation or exit listeners. Test the manager with `?path=/docs/start--docs&leave=preview`, a real external bookmark, and Back; the motion story remains an isolated CSS demo.

Supplier sample data received on 7 December are recorded in `scripts/product_data.py` and `docs/supplier-tech-pack-2026-12-07.md`. Label examples now show panel composition and written care guidance, while final symbols and ADB sizing remain pending.
