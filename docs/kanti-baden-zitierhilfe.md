# Kanti Baden Zitierhilfe: how it works and what it does

Reference notes on the sister project
[`acceptable-vibecoding/kanti-baden-zitierhilfe-`](https://github.com/acceptable-vibecoding/kanti-baden-zitierhilfe-)
(live: https://acceptable-vibecoding.github.io/kanti-baden-zitierhilfe-/), written as a starting
point for Recht Zitieren. The notes describe the code as of commit `fc6ecb1`. Paths are relative to that repository.

## In one paragraph

It is an unofficial, free, static web app with a German UI. The user pastes a link, DOI or ISBN.
The app fetches metadata **directly from the browser**, guesses the source type and proposes two
strings that follow the Kantonsschule Baden citation rules (5th edition, 2025): a **footnote**
(*Kurzbeleg*) and a **bibliography entry** (*Quellenverzeichnis-Eintrag*). The user can correct
every field. Entries are collected in a sorted bibliography stored only in `localStorage`. There is
no backend, no account, no cookies and no tracking. It is hosted on GitHub Pages.

## Tech stack

| Part | Choice |
|------|--------|
| Language | TypeScript, no UI framework (DOM is built with a small `h()` helper in `src/ui/dom.ts`) |
| Build | Vite (`index.html` plus static pages `hilfe.html`, `datenschutz.html`, `impressum.html`, `nutzungsbedingungen.html`) |
| Unit tests | Vitest + happy-dom (`tests/*.test.ts`, `tests/citation/*`) with recorded fixtures in `tests/fixtures/` |
| E2E tests | Playwright with network mocked by fixtures, plus an axe-core accessibility check (`tests/e2e/`) |
| Live checks | `scripts/live-check.ts`, `scripts/live-qa.ts` run real inputs against the live services |
| CI / Deploy | `.github/workflows/ci.yml` (typecheck, test, e2e, build on Node 22), `deploy.yml` (GitHub Pages) |

## Architecture

```
src/
  types.ts          SourceData, Person, DateParts: shared data model
  metadata/         input -> SourceData   (network + parsing)
  citation/         SourceData -> footnote / entry text   (pure, no I/O)
  ui/               form, preview, bibliography, storage
  content/          legal + help pages as HTML fragments
```

The pipeline has three stages with clean boundaries:

```
user input ──detectInput──▶ Detected ──resolveSource──▶ SourceData ──formatFootnote / formatEntry──▶ text + html + warnings
                (metadata/detect.ts)    (metadata/index.ts)         (citation/formatters.ts)
```

### 1. Input detection (`src/metadata/detect.ts`)

`detectInput(raw)` classifies the input as one of `url | doi | isbn | arxiv | googlebooks`, or returns
a German error message:

- **ISBN**: ISBN-10 and ISBN-13 with checksum validation. ISBN-10 is converted to ISBN-13. Amazon
  product URLs are mapped to their ISBN.
- **DOI**: `10.xxxx/...`, including `doi.org` links and `doi:` prefixes.
- **arXiv**: new (`2101.01234`) and old (`hep-th/9901001`) IDs.
- **Google Books** volume links.
- **URL cleanup**: strips wrapping quotes and brackets, removes ~40 tracking parameters (`utm_*`, `fbclid`,
  `gclid`, …), decodes punycode for display, rejects non-http(s) schemes and **private/local
  hosts** (SSRF-style guard), caps length (4000 chars input, 2048 URL). If several links are pasted,
  the first is used and a notice is shown.

### 2. Metadata resolution (`src/metadata/index.ts`, `resolvers/`)

`resolveSource(input)` never throws. Invalid input gives `{ ok: false, error }`. A failed lookup gives a
**partial result with a warning**, so the user can always continue by hand.

| Input | Services (in priority order) | Resolver |
|-------|------------------------------|----------|
| DOI | Crossref → doi.org (CSL-JSON content negotiation) → DataCite | `resolvers/doi.ts` |
| ISBN | Open Library → Google Books | `resolvers/books.ts` |
| arXiv | arXiv Atom API (no CORS, so it seldom works in a browser) | `resolvers/arxiv.ts` |
| Wikipedia URL | Wikipedia REST `page/summary` | `resolvers/wikipedia.ts` |
| YouTube / Vimeo | oEmbed (noembed, youtube.com, vimeo.com) **in parallel with** the watch page for date and duration, limited to 6 s | `resolvers/video.ts` + `index.ts` |
| Any other URL | Page HTML through CORS proxies, then HTML parsing | `resolvers/webpage.ts`, `html.ts` |
| Scholarly page with DOI | Page first, then Crossref, merged with `fillGaps` | `index.ts` |

**CORS proxies** (`src/metadata/proxies.ts`, the single list of every external host): allorigins →
microlink (JSON metadata, ~50 requests per day per IP) → codetabs. An optional own proxy can be set at
build time with `VITE_PAGE_PROXY="https://…/?url={url}"` and is then tried first. Timing: 8 s per
request, 22 s total budget, and **hedging**: if a proxy is still busy after 3.5 s, the next one is
asked in parallel and the first usable answer wins.

**HTML extraction** (`html.ts`) reads, in order of trust: Highwire `citation_*` tags, JSON-LD
(`NewsArticle`, `Article`, … with `@id` graph resolution, `isPartOf` periodicals), OpenGraph, Dublin
Core, Twitter cards, `<h1>`, `<title>`. It strips site-name suffixes from titles ("… | NZZ"),
detects bot walls and paywalls (`looksLikeBlockedPage`), and infers the source type from LD types, the host
(a list of known news sites in `news.ts`) and the URL. PDF and image URLs get special handling.

**Name parsing** (`names.ts`): splits author lists, strips academic titles (Dr., Prof., …), keeps
particles (von, van, de …), recognises organisations, drops junk authors ("Redaktion", the site's
own name) and title-cases names written in capitals. **Dates** (`dates.ts`) are parsed in the
`Europe/Zurich` time zone, future dates are rejected, and ISO durations are converted.

**Bookmarklet fallback** (`bookmarklet.ts`, `ui/bookmarklet-ui.ts`): for pages that proxies cannot read
(paywalls, bot walls), a `javascript:` bookmarklet opens the app in a new tab. It then sends the current
page's HTML through `postMessage` until the app acknowledges it. The receiver checks the
origin and the message shape (`isKbzPageMessage`). `resolveFromHtml` then parses the HTML without
network access. The bookmarklet loads no remote code and uses no `eval`.

### 3. Citation formatting (`src/citation/`)

Pure functions, fully unit-tested against the examples in the official PDF:

- `formatEntry(data, type, opts)` produces the bibliography entry.
- `formatFootnote(data, type, { keyword, pages })` produces the short footnote.
- Both return `{ text, html, warnings }`. `html` is escaped, and `warnings` lists missing required fields and
  substitutes used (`o.O.` = no place, `o.J.` = no year).

**31 citation types** (`citation/types.ts`, `fields.ts`), more than the 10 `SourceType`s that the
metadata layer can detect:

- *Internet*: Webseite, Wikipedia, Online-Zeitung, Online-Lexikon, Blog, Social Media, Video, Podcast, TV-Sendung, Bild
- *Print*: Buch, E-Book, Sammelband, Beitrag im Sammelband, Zeitschriftenartikel, Zeitungsartikel, Lexikonartikel, Hochschulschrift
- *Images*: own photo, agency photo, self-made chart (Grafik)
- *Audio/Video*: Musikalbum, Lied, Radiobeitrag, Film, Serie, Game
- *KI* (AI tools such as ChatGPT: name, version, prompt, date, how it was used)
- *Other*: Brief/E-Mail, Interview, **Gesetz/Rechtsnorm (footnote only**: abbreviation, provision,
  optional "Vgl.")

`FIELDS_BY_TYPE` is the single source of truth for which fields each type has, their order, their labels,
which are required, and the field kind (`text | persons | date | pages | url | longtext`). The form, the completeness check and the
formatters all read it.

Rule details that are implemented:

- Several authors are separated by `/` in the footnote and listed in full in the entry.
- A missing author means the entry starts with the title (rule 3.2). An organisation author that only repeats the
  publication's name is dropped (`sameOrganisation`, e.g. "SRF" vs "Schweizer Radio und Fernsehen (SRF)").
- The footnote keyword is suggested by `suggestKeyword`: the first word that is not a German or English stop word,
  preferring capitalised words and skipping author names.
- Only some types carry page numbers or a keyword in the footnote (`FOOTNOTE_TAKES_PAGES`, `FOOTNOTE_TAKES_KEYWORD`).
- Dates use the form `TT.MM.JJJJ`, with month and year precision supported. Online sources end with `abgerufen am …`.
- Known inconsistencies in the official PDF are documented at the top of `formatters.ts`. The code follows
  the PDF's *examples* over its patterns.
- Bibliography sorting (`sort.ts`) uses an `Intl.Collator('de-CH')` that ignores case, accents and leading punctuation.

Example outputs (from `tests/citation/`):

```
Entry:    Muster, Max: Ein Buch. Mit Untertitel, Zürich: NZZ Libro, 2003.
Footnote: Muster: Buch (2003).
Missing:  Muster, Max: Ein Buch. Mit Untertitel, o.O.: NZZ Libro, o.J.
Journal:  A, B: T, in: J 3, Nr. 2 (2019), S. 1-9. DOI: 10.1/x. https://u, abgerufen am 05.03.2025.
KI:       ChatGPT (Version 4o): «Erkläre mir X», 02.01.2025. Als Inspiration verwendet.
```

## UI features (`src/ui/`)

- **One input field** for a link, DOI or ISBN, with a progress status and a cancel button (`AbortController`). A **"Ohne Link
  erfassen"** button starts manual entry through a searchable **type chooser** with examples and keywords
  (`type-chooser.ts`, `type-data.ts`).
- **Correction form** built from `FIELDS_BY_TYPE` (`form.ts`):
  - Required and recommended fields come first. The rest sit under "Weitere Angaben".
  - The **persons field** parses "Nachname, Vorname" input and marks organisations (`persons-field.ts`, `person-input.ts`).
  - The **date field** accepts free text (`12.3.24`, `März 2024`, `2024`) with day, month or year precision and an "unknown"
    option that yields `o.J.` (`date-field.ts`, `date-parse.ts`).
  - Each field has help text (`field-help.ts`). Fields with low confidence are flagged.
- **Live preview** of footnote and entry. Missing required fields show as placeholders and as clickable
  "chips" that jump to the field (`completeness.ts`). Placeholders are never stored.
- **Copy** buttons (Clipboard API with a selection fallback). The app asks for confirmation before copying an incomplete
  citation.
- **Bibliography** (side panel): add, edit, delete and copy single entries, "Alles kopieren", download as **.txt**, and "Alle
  löschen". **Duplicate detection** checks DOI first, then ISBN, then URL, and offers to replace the existing entry.
- **Persistence**: `localStorage` keys `kbz.v1.list` (bibliography) and `kbz.v1.draft` (autosaved form draft with
  a restore prompt). Stored data is re-validated on load (`store.ts` `sanitizeData`). If storage is
  blocked, the app falls back to memory.
- **Accessibility**: `aria-live` announcements, labelled controls, an accessible confirm dialog, a contrast test
  (`tests/contrast.test.ts`) and an axe check in the E2E tests.

## Privacy and security choices

- There is no own server. The browser talks to third parties directly, and every host is listed in `proxies.ts`.
  The privacy page tells users that these services see the input and the IP address.
- Requests send no custom headers, so no CORS preflight is needed. There are no keys and no cookies.
- Input sanitising, the private-host rejection, the HTML size cap (1.5 M chars), escaped HTML output, strict
  `postMessage` validation and re-validation of stored data. Tests for these are in `tests/security.test.ts`.

## What Recht Zitieren could reuse

Ideas only. Nothing has been copied. The Zitierhilfe is MIT-licensed.

1. **The three-stage split** (detect → resolve → format), with the formatter as pure functions tested against the
   examples in the official rules document.
2. **A `FIELDS_BY_TYPE` table** as the single schema that drives the form, validation and formatting. Legal source types
   (Gesetz, Entscheid/BGE, Botschaft, Kommentar, Aufsatz in Festschrift …) would be new rows.
3. **Return warnings instead of throwing**: partial results plus German hints keep the user moving.
4. **A static, backend-free deployment** with all external hosts in one config file.
5. **The Gesetz type is footnote-only** in the Zitierhilfe and quite basic (abbreviation + provision + "Vgl."). Legal citation
   would need much more here, for example SR numbers, BGE references (`BGE 140 III 86 E. 2`) and commentary citations.
