# IMD Picks: design

The design system of the final source. Tokens live in `:root` in `src/styles.css`; the logo lives
in `src/brand/geometry.ts`. Reuse both; do not add parallel values.

## Overview

IMD Picks lists upcoming sports events and sells one Swarm-researched pick per event for 1 IMD.
Visitors come to scan a schedule and act on one row, so the interface is a calm dark tool: black
with a green cast, emerald for the one action per view, and thin metallic hairlines as the only
decoration. The brand is "professional but chill": rounded monoline letterforms, round dot shapes,
no glow, no casino or robot imagery.

The logo is the **Consensus P**: a metal stem (precision), a bowl of seven emerald dots (the
Swarm's agents) and one emerald centre dot inside a fine metal ring (the pick they close around).
It appears in the header and footer (wordmark), beside the homepage headline at 640 px and up, in
page titles of Track record and Play safe, in the My picks empty state, at the foot of every
delivered report, in every loading state, on the pre-app loading screen, in the favicon, home-screen
icons and the share card.

## Colors

Notation is hex. Primitives (never used in components) and the semantic tokens that point at them:

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `--neutral-950` `#060a08` | page, header backdrop (`rgb(6 10 8 / .92)`), `theme-color` |
| `--surface` | `--neutral-900` `#0d1411` | cards, event rows, chips, inputs, ghost buttons |
| `--surface-2` | `--neutral-850` `#131c18` | nested fills: sheet rows, notes, bars, current nav item |
| `--surface-hover` | `--neutral-800` `#1a2520` | hover fill of buttons, chips, rows |
| `--line` / `--line-strong` | `#24332c` / `#34463d` | borders; strong on hover |
| `--text` | `--neutral-100` `#e9f1ec` | body and headings |
| `--muted` | `--neutral-400` `#9aaca3` | secondary text, captions, footer |
| `--accent` | `--emerald-500` `#2fbf85` | the filled primary action, probability bars, checkbox accent |
| `--accent-hover` / `--accent-press` | `#3fcb93` / `#24a873` | primary hover / active |
| `--accent-ink` | `--emerald-950` `#04130c` | text on accent fills |
| `--link` | `--emerald-300` `#6fdcae` | inline links, `summary` |
| `--metal-line` | gradient of `#8fa39a` and `#eef3f0` fading to transparent | 1 px hairline under the header and above the footer |
| `--ok` / `--warn` / `--bad` | `#7fd9b0` / `#f2c36b` / `#ff8f80` | status badge and note text, always with a word |
| `--focus` | `--neutral-100` | 2 px `:focus-visible` outline |
| `--brand-*` | metal `#eef3f0`→`#8fa39a`, accent `#2fbf85`, ink `#e9f1ec`, ink accent `#3fcb93`, tile `#07100c`, tile edge `#2a3a33`, light tile `#f4f7f5` | read by the inline logo (`CSS_VARS` in `geometry.ts`) and the brand kit tiles |

The exported logo files use the literal palettes `DARK` and `LIGHT` in `src/brand/geometry.ts`
(light: metal `#56665f`→`#16211c`, emerald `#0b7a50`, ink `#0b1310`). Contrast computed from the
declared token values (not measured in a browser) is in `VALIDATION.md`; the lowest text
pair is `--muted` on `--surface-2`, 7.29:1. The site is dark only (`color-scheme: dark`); light
variants exist for the logo files, not for the interface.

## Typography

- Family: Manrope Variable (`@fontsource-variable/manrope`, imported in `src/main.tsx`, WOFF2 in
  `dist/assets`), falling back to `ui-sans-serif, system-ui, …`. Token `--font`.
- Weights: 400 body, 600 buttons, chips, team names, rows, 700 headings, `.get`, numbers in `dl`.
- Scale, five sizes: `--t-xs` 13 px (captions, meta, footer, badges), `--t-sm` 15 px (body, buttons),
  `--t-md` 17 px (h3, brand kit card titles), `--t-lg` 22 px (h2, page titles in cards, pick
  selection), `--t-xl` 28 px (h1).
- Line-height 1.5 body, 1.2 headings. h1 letter-spacing -0.02em; nothing else is tracked and nothing
  is set in capitals by CSS (factor names use `capitalize`).
- Headings `text-wrap: balance`, paragraphs `pretty`. Measure: lede 60ch, empty states 52ch, report
  prose 70ch. Changing numbers use `tabular-nums`. Long team names truncate with ellipsis.
- The wordmark is not type: it is drawn from monoline paths (`GLYPHS` in `geometry.ts`, 3.6 stroke,
  round caps and joins) so it renders the same everywhere.

## Layout

- Spacing steps `--s1`…`--s7`: 4, 8, 12, 16, 24, 32, 48 px. Content column `.wrap`: max 1080 px,
  16 px inline padding. Stacks of cards use `.stack` (16 px gap).
- Below 640 px: the header is two rows (wordmark and Connect, then the nav scrolling sideways with a
  28 px fade at its trailing edge as the cue); event rows stack meta, teams and action; sheets
  rise from the bottom edge; the brand kit is one column; the homepage mark is hidden so the
  headline and the event list come first.
- 640 px and up: the homepage intro gains the 56 px mark beside the headline; event rows become a
  three-column grid (meta 11rem, teams, action); filters sit beside search; sheets are centred;
  brand kit cards go two up; the nav fade is removed.
- 900 px and up: the header is one 56 px row; the filter bar is sticky under it; teams sit side by
  side.
- Safe areas: header inline padding and footer bottom padding include `env(safe-area-inset-*)`.
- Logical properties throughout (`inset-inline`, `margin-inline-*`, `padding-inline-*`).

## Elevation & Depth

Flat. Depth comes from tonal layers (`--bg` < `--surface` < `--surface-2`) and 1 px borders on
interactive surfaces. No shadows. The sticky header uses a 92 % backdrop with an 8 px blur and the
metallic hairline. Sheets sit over a `rgb(0 0 0 / .6)` scrim at `z-index: 40`; the header is 10, the
sticky filters 5. Images in the brand kit get a 1 px `rgb(255 255 255 / .1)` outline.

## Shapes

`--r-sm` 10 px for buttons, inputs, notes, rows, tiles; `--r-md` 14 px for cards, event rows and
sheets; `--r-pill` for chips, nav items and badges. The app-icon tile has a 14.5/64 corner. Round
caps and dots are the brand's form language; keep new icons round-capped.

## Components

| Component | Source | Use and states |
| --- | --- | --- |
| `Wordmark` | `src/brand/Logo.tsx` | Horizontal lockup, `height` prop (28 header, 24 footer). The SVG has `role="img"` and the name "IMD Picks"; wrap it in a link with `aria-label="IMD Picks home"` |
| `Mark` | `src/brand/Logo.tsx` | The Consensus P. `size` (below 24 px it switches to the small drawing: larger dots, no ring), `label` (omit for decorative, then `aria-hidden`), `live` (dots pulse in sequence, only under `prefers-reduced-motion: no-preference`) |
| `Loader` | `src/brand/Logo.tsx` | Every loading state: live mark plus a sentence, in a `role="status"` paragraph |
| Splash | `index.html` `.splash`, mark injected by `vite.config.ts` | Shown until React mounts |
| `.btn` `.primary` / `.ghost` / `.small` | `src/styles.css` | 44 px tall (36 small). One primary per view. Hover, active (`scale: .96`), `:focus-visible`, disabled at 50 % opacity. Also used on links (`a.btn`) |
| `.nav a` | `src/App.tsx` | Pill links; `aria-current="page"` fills `--surface-2` |
| `.chip` | `src/components/Events.tsx` | Toggle filter, `aria-pressed` true inverts to text on bg |
| `.event-btn` | `src/components/Events.tsx` | Whole row is one button; `.get` is the visual action "Get pick · 1 IMD" |
| `.sheet` | `ConnectSheet.tsx`, `BuyPanel.tsx` | `role="dialog"`, close button focused on open, Escape and scrim close |
| `.card`, `.card-title` | `TrackRecord.tsx`, `PlaySafe.tsx`, `BrandKit.tsx` | Surface block; `.card-title` puts a 28 px mark beside the page h1 |
| `.report-sign` | `Dashboard.tsx` `PickCard`, `BrandKit.tsx` | 20 px mark and the line "IMD Picks report…" under a hairline, closing each delivered report |
| `.empty` | `Dashboard.tsx` | 48 px mark, h2, one sentence, a ghost "Browse events" button |
| `.badge` | Dashboard, Track record | Status text in a pill, coloured by `--ok/--warn/--bad`, never colour alone |
| `.kit`, `.tile`, `.downloads`, `.swatch` | `BrandKit.tsx` | Dark and light preview tiles and SVG/PNG download buttons per asset |
| `.foot`, `.foot-brand` | `App.tsx` | Metallic hairline, wordmark home link and "Brand kit" link, then the legal lines |

## Do's and Don'ts

- Do draw the logo with `Mark` or `Wordmark`; do not paste an `<img>` of a brand file into the app,
  so colours follow the tokens.
- Do change the logo only in `src/brand/geometry.ts`, then run `npm run brand` and `npm run build`.
- Do keep one emerald fill per view (the primary action); status and links use their own tokens.
- Do use the five type sizes and three weights; add a semantic token before adding a value.
- Don't add glow, neon gradients, shadows, dice, chips, cards or robot imagery. The metal is a
  hairline or the logo's stem, never a fill.
- Don't put labels in small tracked capitals above headings.

**Adding a page:** add a hash route in `ROUTES` (or a footer link, like `#/brand`), render one `h1`
(use `.card-title` with a 28 px `Mark` inside a `.card`, or `.intro` with `.lede`), build content
from `.card`, `.stack`, `.btn` and `.facts`, use `Loader` for loading and `.empty` for empty states.
