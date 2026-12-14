# Self-hosted fonts

IBM Plex Sans is the body font. DM Sans (homepage wordmark) and Instrument Serif (Roads editorial italics, regular and italic) are existing display faces, self-hosted since 14 December 2026 instead of being requested from Google Fonts at runtime. Each family has its own `<slug>.css` and `OFL-<Family>.txt`; `manifest.json` lists every file with source and SHA-256.

## IBM Plex Sans

Selected by Per Allan on 6 December 2026 for body text, navigation, buttons and forms. Large Impact/Arial Narrow headings and existing wordmarks retain their typography.

Run from the repository root:

```sh
npm run fonts:install
```

The script fetches the official Google Fonts CSS for the variable normal face (100–700), downloads the Latin and Latin-extended WOFF2 subsets from fonts.gstatic.com, and obtains the SIL Open Font License from the official google/fonts repository. It verifies responses, WOFF2 signatures and license text before writing files. `manifest.json` records source URLs and SHA-256 digests. It generates local `@font-face` rules and refreshes HTML asset fingerprints.

Only installation contacts those services. The site and Storybook serve the resulting files locally, using `font-display: swap`. The bootstrap CSS contains no remote font URLs; until installation is complete, the system fallback is used. Commit downloaded fonts, manifest, license and updated CSS together. Preserve previous hashed fonts while old CSS references may still be cached.

After installation, restart Storybook, verify font loading and layout, then run `npm run og:render` to update social previews. Upload this directory's font files and generated CSS plus `typography.css` and other changed styles before publishing updated HTML. The root font family variable is defined in `typography.css`; do not scatter new family literals through page-specific stylesheets.
