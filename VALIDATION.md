# IMD Picks branding: validation and Better Interface review

## 1. Scope and assumptions

- Brief: replace the old logo (IMD EDGE on the live site, a lime "P" in the GitHub source) with an
  original IMD PICKS logo and apply it across the site. The source is the requester's repository
  `identity-md-launches/launch-3488-build-deploy-imd-picks` (Vite, React, TypeScript, viem), imported
  here and kept on its stack. Contract, ABI, addresses, chain and wallet code are unchanged.
- Delivered: the Consensus P mark and monoline wordmark (`src/brand/geometry.ts`), transparent SVG
  and PNG files in dark and light variants, app icon, favicon (SVG and 32 px PNG), touch and
  manifest icons, a 1200 x 630 share card, the Brand kit page (`#/brand`), and the logo in header,
  homepage, footer, My picks, reports, Track record, Play safe, loading screen and loaders.
- Palette moved from lime on blue-black to emerald on green-black with metallic hairlines, as the
  brief asks. Font moved from the system stack to Manrope Variable, bundled locally.
- Reviewed: the static export in `dist/`, every route (`#/`, `#/picks`, `#/record`, `#/safe`,
  `#/brand`), the purchase and wallet sheets, and the brand files.
- Dark interface only (as before). Light variants are delivered for the logo files.

## 2. Coverage

No browser could run: Playwright's Chromium download failed with ENOSPC (the machine's disk filled
to 0 MB free during the run). Every "with a browser" check below is **Not verified**.

| Domain | Status | Evidence | Unperformed |
| --- | --- | --- | --- |
| Accessibility | Checked (source + happy-dom) | One h1 per route (test), names on wordmark links and SVG `role="img"`, decorative marks `aria-hidden`, loaders `role="status"`, dialogs `aria-modal` with Escape close (test), skip link, `:focus-visible` ring, reduced motion gates all animation | Keyboard walk with visible focus, screen reader, 200% zoom, forced colours |
| Layout | Checked (source) | Breakpoints 640 and 900 px from content, logical properties, safe-area insets, wordmark width at 28 px tall computed as about 130 px so header fits 320 px with Connect | Rendered overflow at 320/390/1440, the 390 first screen |
| Writing | Checked (source) | Hero h1 five words with one plain line, verb-first buttons ("Browse events", "Get pick · 1 IMD"), brand kit copy states where each file goes, no em dashes or emoji added | none beyond rendering |
| Typography | Checked (source) | Five sizes, three weights (400/600/700, counted in `src/styles.css`), one family, tracking only on h1 (-0.02em), balance/pretty wrapping | Whether Manrope rendered (font loading not observed) |
| Colors | Checked (computed from declared tokens) | See table below; all text pairs pass WCAG AA | Rendered pairs over the blurred header and the scrim |
| UI | Checked (source) | Named transition properties (no `transition: all`), press `scale: .96`, hover gated with `(hover: hover)` on nav, flat surfaces without border+shadow, image outlines on brand tiles | Motion replay |

Contrast, computed with the WCAG formula from declared hex values (not measured on screen):

| Pair | Ratio |
| --- | --- |
| `--text` #e9f1ec on `--bg` #060a08 | 17.31 |
| `--text` on `--surface` #0d1411 | 16.23 |
| `--muted` #9aaca3 on `--bg` / `--surface` / `--surface-2` | 8.35 / 7.82 / 7.29 |
| `--link` #6fdcae on `--bg` / `--surface` | 11.88 / 11.13 |
| `--accent-ink` #04130c on `--accent` / hover / press | 8.08 / 9.22 / 6.27 |
| `--warn` / `--bad` / `--ok` on `--surface-2` | 10.60 / 7.86 / 10.32 |
| wordmark PICKS #3fcb93 on `--bg` | 9.65 |
| light-file emerald #0b7a50 on light tile #f4f7f5 | 4.97 |

## 3. Findings and fixes

| Sev | Where | Finding | Fix | Recheck |
| --- | --- | --- | --- | --- |
| High | `src/App.tsx:40` (was `<img src="./favicon.svg">` + text) | Old lime "P" logo in header; old name on the live site | `Wordmark` inline SVG with accessible name | Test "header: wordmark links home" and "no trace of the old logo" pass |
| High | `index.html:6-27` | Share card, favicon and title showed the old brand | New title, favicon SVG/PNG, touch icon, manifest, og/twitter tags, `og.png` | Test "dist/index.html has title, favicon, description, og:title, og:image" passes; `og.png` inspected as an image |
| Medium | `src/components/Events.tsx:43`, `Dashboard.tsx:31,81`, `TrackRecord.tsx:52` | Loading states were plain grey text, unbranded | `Loader`: live mark + sentence in `role="status"`; animation only without reduced motion | Test "loading state uses the branded loader" passes |
| Medium | `src/components/TrackRecord.tsx:44`, `PlaySafe.tsx:40` | Routes had no h1 (page titles were h2) | `h1.card-title` with a decorative mark | Test: one h1 per route passes on all five routes |
| Medium | `src/components/Dashboard.tsx:37` | Empty My picks had no way forward | Mark, sentence and a "Browse events" button | Test "My picks empty state" passes |
| Medium | `src/styles.css:85` `.nav` | At 320 to 390 px the four nav pills overflow sideways with no cue | 28 px trailing fade mask below 640 px | Not verified rendered |
| Low | `src/components/BrandKit.tsx:39-40` | Eight "SVG" and eight "PNG" links had identical names out of context | `aria-label` "Wordmark, dark, SVG" (keeps the visible word) | Source |
| Low | `src/styles.css:216` `.tile.light` | Raw hex instead of a token | `--brand-tile-light` | Source |
| Low | `src/styles.css` `.btn` | Hover/active colours were raw hexes (`#d4f770`, `#e0fa94`, `#222c39`, `#34414f`) | Semantic tokens `--accent-hover`, `--accent-press`, `--surface-hover`, `--line-strong` | grep: no raw hex outside `:root` and the brand tile |

## 4. Verification

| Command | Result |
| --- | --- |
| `npm run brand` | 23 files written; contact sheet and `og.png` viewed as images |
| `npm run typecheck` | 0 errors |
| `npm run build` | Passed, Vite 7.3.8: index.html 4.36 kB, CSS 19.09 kB, JS 575 kB + 102 kB lazy Coinbase chunk, five Manrope WOFF2 subsets 72 kB; `dist/` 1.3 MB |
| `npm test` | 7 passed, 0 failed, 1 skipped (live ESPN, needs `LIVE=1`) |
| `node test/scratch/ui.test.mjs` | 22/22 passed (happy-dom at 390 x 844, real `App`, mocked ESPN; checks listed in README) |
| `node .imd/reads/skills/design-critic/scripts/taste.mjs --out test/scratch/taste` | Did not run: Playwright not installed; installing Chromium failed with ENOSPC. No screenshots |

No screenshot of the site exists, so the 390 px first screen is argued from source only: header
(about 104 px with the nav row), a five-word h1 and one-sentence lede, the filter chips and search,
then the first event row with its "Get pick · 1 IMD" action.

## 5. Completion

**Incomplete** for rendered checks: the build, typecheck, logic tests and interaction tests pass,
and every brand deliverable is in place, but no browser inspection, taste probe or screenshot was
possible on this machine (disk full). Contract tests were not rerun because no contract code
changed.
