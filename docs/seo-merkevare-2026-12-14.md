# Teknisk SEO og merkevare – ATELIER DU BROSTEIN / ADB

Gjennomgått 14. desember 2026. Produksjonen er kontrollert med HTTP-forespørsler. Den var lik repoet, bortsett fra Cloudflares e-postmaskering. Indeksering er **ikke** dokumentert: jeg har ikke tilgang til Search Console eller Bing Webmaster Tools.

## Kortversjon

Teknisk grunnmur er i orden. Ingen sider er utilsiktet blokkert, og omdirigeringer, kanoniske URL-er og sitemap stemmer. Det svakeste punktet var at «ADB» bare fantes i én JSON-LD-blokk på forsiden. Ingen synlig tekst forklarte forkortelsen, og produktsidene beskrev organisasjonen på en annen og tynnere måte. Det er nå rettet.

Den største begrensningen ligger ikke i koden:

- Produktsidene har `noindex` til Per Allan godkjenner noe annet.
- ADB er en mye brukt forkortelse.
- Nettstedet inneholder lite synlig tekst.

## Kontrollert og i orden (ingen endring)

| Område | Funn |
| --- | --- |
| Statuskoder | `/`, `/roads/`, `/products/`, `/jersey-01/`, `/bib-01/` og `/design/` gir 200. En ukjent side gir en reell 404. |
| Omdirigeringer | http → https, www → uten www og manglende `/` gir 301, og query-parametere bevares. |
| robots.txt | `Allow: /` for alle og henviser til sitemap. GPTBot, ClaudeBot, PerplexityBot, bingbot og Googlebot fikk 200 da jeg testet med deres user agent-strenger. Det viser ikke hvordan Cloudflare behandler *verifiserte* boter. |
| Canonical | Hver side peker korrekt på seg selv. |
| noindex | Gjelder bare de tre soft-launch-sidene (bevisst) og `.md`-filene via `X-Robots-Tag` (bevisst). Det finnes ingen utilsiktet noindex. |
| sitemap.xml | Inneholder `/`, `/roads/` og `/design/`. Produktsidene holdes bevisst utenfor. |
| Open Graph | Alle sider har eget PNG-bilde på 1200 × 630 med type, alt-tekst og tilsvarende Twitter-metadata. |
| Verifisering | Google site verification-meta og IndexNow-nøkkelfil finnes. |

## Endringer gjort – og hva de faktisk er verdt

| # | Endring | Verdi |
| --- | --- | --- |
| 1 | **Én felles entitetsdefinisjon** (`scripts/site_entities.py`) for Organization, Brand og WebSite med stabile `@id`-er. Den brukes på forsiden, Roads og alle genererte sider. Før dette viste Roads til `#organization` og `#website` uten å definere dem, så artikkelens forfatter og utgiver manglet navn når siden leses alene. Produktsidene hadde en egen Organization uten `alternateName` og `sameAs`, og en Brand uten ADB. | **Middels.** Dette er den eksplisitte maskinlesbare koblingen mellom ADB og ATELIER DU BROSTEIN, og den er nå lik overalt. |
| 2 | `name: "ATELIER DU BROSTEIN"`, `alternateName: ["ADB", "Atelier du Brostein"]` på Organization, Brand og WebSite. | Selve skrivemåten med store bokstaver er **kosmetisk** for entitetsmatching. Google kan vise nettstedsnavnet med store bokstaver i søkeresultatene. |
| 3 | Organization har fått logo med mål, beskrivelse, `slogan` (mottoet), Oslo/NO og kobling til Brand. `sameAs`: bare Instagram, normalisert med avsluttende `/` slik som de synlige lenkene. | Lav til middels. Ingen profiler er funnet på. |
| 4 | **Synlig ADB:** Forsidens tittel er nå «Atelier du Brostein (ADB) — Fint tøy. Stygt vær.». Metabeskrivelsen bruker den eksakte punchlinen. Bunnteksten er «© 2026 Atelier du Brostein (ADB)» på forsiden og produktsidene, og samlesiden har «Atelier du Brostein (ADB) er et lite sykkelprosjekt …». | **Middels.** Forkortelsen forklares nå i synlig tekst. Før dette brukte produktsidene «ADB-størrelsesguide» og «Grunnlegger av ADB» uten at ADB var forklart noe sted. |
| 5 | WebPage-node på forsiden, `isPartOf` på produkt- og samlesider, og brødsmulesti fra forsiden. | Lav. Strukturen er ryddigere. |
| 6 | `llms.txt` har fått en egen «Name»-del (fullt navn, ADB, motto, tagline på norsk og engelsk, Oslo) og en lenke til ADB Design. Datoen er oppdatert. `index.md` manglet Roads-delen fra forsiden og er synkronisert. | Lav til middels for AI-tjenester. Formuleringen «ADB refers only to Atelier du Brostein» hjelper modeller å skille merket fra andre betydninger av ADB. |
| 7 | `check-products.py` kontrollerer at de delte entitetene er identiske på alle fem sider, at ingen `@id` er duplisert og at alle referanser til delte entiteter finnes. | Vedlikehold. Hindrer at det sklir igjen. |
| 8 | `lastmod` for forsiden er oppdatert i sitemap. | Kosmetisk. |

Hovedsakelig kosmetisk: skrivemåten med store bokstaver i `name`, `lastmod`, brødsmulestien og WebPage-noden.

## Ikke gjort – krever beslutning eller dokumentasjon

1. **Race fit og gravel er ikke dokumentert.** Jersey 01 beskrives som «kroppsnær passform». Tilbakemeldingsskjemaet spør brukerne om de *foretrekker* «Tett / race», så passformen er ikke bestemt. «Gravel» finnes verken på nettstedet eller i produsentens tekniske ark. Å skrive dette inn ville vært å finne på produktegenskaper. Hvis Per Allan bekrefter det, legges det inn i `PRODUCTS` i `scripts/build-products.py`.
2. **Produktsidene har `noindex`.** Det er den største faktiske hindringen for søk som «ADB Jersey 01», «ADB bib» og «sykkeltøy brostein». Å fjerne den krever eksplisitt godkjenning, og jeg har ikke gjort det.
3. **ADB er en mye brukt forkortelse** (Android Debug Bridge, Asian Development Bank m.fl.). Det er realistisk å synes på kombinasjoner som «ADB sykkeltøy», «ADB cycling» og «ADB jersey», men ikke på «ADB» alene. Eksterne signaler betyr mer enn markup:
   - Instagram-bioen bør si «Atelier du Brostein (ADB)» og lenke til nettstedet.
   - Nye offisielle profiler, for eksempel en Strava-klubb, legges i `SAME_AS` først når de finnes.
4. **Tynt synlig innhold.** Forsiden har få ord om hva ADB lager. Nye Roads-utgaver og testnotater fra Torrox er den ekte måten å styrke koblingen til landevei, brostein og eventuelt gravel på. Generiske landingssider er det ikke.
5. **Google Fonts lastes ved kjøring** via `@import` i `styles.css` (DM Sans og Instrument Serif) på forsiden og Roads. Det strider mot prinsippet om lokale fonter, sender IP-adresser til Google og gir en blokkerende `@import`-kjede. Det har ingen direkte betydning for SEO. Fontene bør hostes lokalt i en egen oppgave med visuell kontroll.
6. `og:site_name` og sidetitlene bruker fortsatt «Atelier du Brostein» med vanlige bokstaver. Det er i samsvar med brødteksten og er en kosmetisk forskjell.
7. Roads er en engelsk side, men `og:image:alt` er på norsk. Det er kosmetisk.
8. Nettstedet har ingen egen 404-side (Apache-standard, ISO-8859-1). Det gjelder brukeropplevelsen, ikke SEO.

## Etter opplasting

Last opp følgende:

- `index.html`, `index.md` og `roads/index.html`
- `products/`, `jersey-01/` og `bib-01/`: `index.html` og `index.md`
- `llms.txt` og `sitemap.xml`

Ingen CSS- eller JS-hash er endret. Skriptene i `scripts/` skal ikke lastes opp.

Gjør deretter dette:

1. Kontroller forsiden og Roads i Rich Results Test eller Schema Markup Validator.
2. Be om ny indeksering av forsiden i Search Console og sjekk faktisk indekseringsstatus der.
3. Legg til nettstedet i Bing Webmaster Tools (import fra Google Search Console) og send inn sitemap. IndexNow-nøkkelen finnes allerede.

## Kjørte kontroller

- `python3 scripts/build-products.py` og `python3 scripts/check-products.py`: OK, inkludert den nye entitetskontrollen.
- `npm run check:leave`: 11/11.
- `node --test feedback/worker.test.mjs`: 8/8.
- `git diff --check`: OK.
- `npm run design:build` kunne ikke kjøres fordi Storybook-avhengighetene ikke er installert (`npm run design:install`). Endringene berører ikke `design/`.
- Visuelt sjekket i lokal forhåndsvisning, desktop og 375 px: bunnteksten på forsiden og Jersey 01, og teksten på samlesiden. Den lokale forsiden viser «[email protected]» fordi den lagrede HTML-en inneholder Cloudflares maskering. I produksjon dekodes adressen.

## Oppfølging samme dag – godkjent av Per Allan

- **Jersey 01 og Bib 01 er åpnet for indeksering** (`index, follow`) og ført opp i `sitemap.xml`, `llms.txt` og `llms-full.txt`. `/products/` beholder `noindex, follow`. Ingen av sidene er lagt i forsidens navigasjon. Det er et eget designvalg, men en lenke fra forsiden vil gi produktsidene vesentlig mer tyngde enn sitemap alene.
- Produktsidene har Product-markup uten `offers`, `review` og `aggregateRating`. Det er bevisst, fordi vi ikke dikter opp priser eller anmeldelser. Rich Results Test vil derfor melde at produktutdrag ikke er tilgjengelige. Det hindrer ikke indeksering.
- **`llms-full.txt`** er ny. Den inneholder en kort introduksjon til merket (navn og opphav, motto, tagline), en tabell over hva som er kjent og ukjent, en norsk–engelsk ordliste og full tekst fra forsiden, Jersey 01, Bib 01 og Roads. Den genereres av `scripts/build-llms-full.py`, som `build-products.py` kjører til slutt. Kontrollskriptet sjekker at indekserte og ikke-indekserte sider er ført opp riktig.
- **`sameAs`:** Nye offisielle profiler legges i `SAME_AS` i `scripts/site_entities.py` når de finnes (godkjent). Regelen står i AGENTS.md.
- **Instagram-bio:** «Atelier du Brostein (ADB)» må endres i Instagram av Per Allan selv.
- **Google Fonts er fjernet.** DM Sans og Instrument Serif (vanlig og kursiv) er lastet ned som WOFF2 med OFL-lisens til `fonts/` med samme installasjonsskript som IBM Plex Sans. `@import` i `styles.css` og `preconnect` på forsiden er fjernet. Lokalt er det kontrollert at fontene lastes, at det ikke går noen forespørsler til Google, og at forsiden og Roads ser identiske ut med produksjon.

### Opplastingsrekkefølge

1. Last opp disse filene først:
   - `fonts/dm-sans*.woff2`, `fonts/instrument-serif*.woff2`, `fonts/dm-sans.css` og `fonts/instrument-serif.css`
   - OFL-filene
   - `styles.css`
2. Last deretter opp `index.html`, `roads/index.html`, `jersey-01/`, `bib-01/` og `products/` (HTML og MD).
3. Last opp `llms.txt`, `llms-full.txt` og `sitemap.xml` til slutt.

Etter opplasting sender du sitemap på nytt i Search Console og ber om indeksering av `/jersey-01/` og `/bib-01/`.

### Lenke fra forsiden (godkjent samme dag)

Forsiden lenker nå til `/products/` fra to steder: punktet COLLECTION 01 i menyen og lenken «Se prøvene av Jersey 01 og Bib 01» i teksten om Collection 01. Lenkene bruker de felles lenke- og pilkomponentene.

Kontrollert lokalt:

- Menyen får plass ved 1280, 375 og 320 px, både i full og kompakt header.
- Siden scroller ikke horisontalt.
- Hover og tastaturfokus er synlige.

Senere samme dag godkjente Per Allan at også `/products/` åpnes for indeksering. Alle tre sider har nå `index, follow` og står i `sitemap.xml`, `llms.txt` og `llms-full.txt`. Per Allan har kjørt Rich Results Test uten feil.
