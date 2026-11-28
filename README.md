# IMD Picks

![IMD Picks](public/brand/imd-picks-wordmark-light.svg)

Sports betting analysis bought with the original IMD token and produced by the real IMD Swarm.
Browse upcoming UFC, NHL, NFL, NBA, MLB, soccer (Premier League, LaLiga, Champions League, MLS) and
ATP/WTA tennis events for free; pay exactly 1 IMD and the Swarm researches one event and returns a
pick, win probabilities, expected value, reasoning and a risk rating. Target domain:
`imd-picks.imd.site`.

## Status: what works and what is blocked

| Part | State |
| --- | --- |
| Website (static export in `dist/`) | Built and committed. Events load live from ESPN. |
| Payment contract `contracts/src/IMDPicks.sol` | Written, unit-tested, fork-tested against the real IMD Intake on Ethereum mainnet. **Not deployed.** |
| Swarm integration | Real: the contract pays the IMD Intake v2 `job.open@job-1` with 0.5 IMD and the Intake calls back with the result hash and URI. |
| Payments in the live site | **Closed until the contract is deployed** and its address is written into `dist/deployment.json`. |

**Blocker: mainnet deployment.** Deploying needs a funded Ethereum account. This build had none,
and it must not borrow one, so the contract is deploy-ready but not deployed. Payments stay closed
until it is. The site says so in the purchase panel instead of faking a payment. To go live:

```sh
cd contracts
forge script script/Deploy.s.sol --rpc-url https://ethereum-rpc.publicnode.com --account <your-keystore> --broadcast
# then fund the refund reserve (the creator or anyone): approve the contract for N IMD and call fundReserve(N * 1e18)
```

Write the address and its deploy block into `dist/deployment.json` (and `public/deployment.json`
for future builds). The site reads it at runtime, so no rebuild is needed.

## How payment and analysis work

1. The visitor connects a wallet (MetaMask and Rabby appear by name through EIP-6963; phones get
   "Open in" links; Coinbase Smart Wallet is also offered) on Ethereum mainnet, chain 1.
2. They pick an event. Browsing is free and needs no wallet.
3. They approve the contract for exactly 1 IMD, then call `buy(league, eventId, competitionId, label)`.
4. In that one transaction the contract pulls 1 IMD, sends 0.5 IMD to the creator wallet
   `0x83027AD9d0D5374335086c539dADD1db983441B0`, and pays 0.5 IMD to the IMD Intake
   (`0xa43e6F75ee006411F79Ac1C84120606C2330DE82`) for a `job.open` research job. The contract builds
   the job body itself from a fixed template, so nobody can buy a different job through it.
5. Swarm agents research statistics, injuries, form, the matchup, odds, weather and news, and write
   `artifacts/pick.json` and `artifacts/analysis.md`.
6. The Intake calls `onResult(requestId, resultHash, uri)`. The dashboard fetches `result.json`,
   checks its keccak-256 against the onchain hash, and shows the pick to the wallet that paid.
7. **My picks** reads `purchasesOf(wallet)` from the contract, so purchases are saved per wallet.
   `buy` reverts with `AlreadyPurchased` for an event the wallet already bought, so it is never
   charged twice.

**Verified 0.5 IMD funds each analysis.** `GET https://api.imd.fun/requests/capabilities` lists
Ethereum (chain 1) `job.open@job-1` at `intakePrice` 500000000000000000 (0.5 IMD) in IMD
`0xd34a99bc0f67ae1bbd63c660e6d0b0dd03e263b7`. The mainnet-fork test runs `buy` against the real
Intake: the buyer pays 1 IMD, the creator gets +0.5 IMD, the Intake treasury gets +0.5 IMD, and a
request id comes back. The exact body the contract emits passed `POST /requests/check` with
`blockers: []` and `suggestions: []` (kind `report`, skill `research-report`).

**IMD token verification.** The address comes from imd.fun/docs ("Get $IMD" and the contract table).
Onchain it reads `name()` "Identity.md", `symbol()` "IMD", `decimals()` 18. No new token is created.

**Refunds (funded).** If the Intake reports a failure, or no result arrives within 14 days, the
buyer calls `claimRefund` and gets the full 1 IMD from the refund reserve held in the contract.
`buy` only accepts a purchase while the reserve covers every open purchase plus the new one, so
every refund is funded before the money is taken. The creator may withdraw only reserve above
those liabilities.

**Gas, disclosed in the purchase panel with a live ETH estimate.** Measured with
`forge test --gas-report` and the fork test: approve about 46,000 gas, `buy` about 432,000 gas
(it carries the ~1.9 KB job body), `claimRefund` about 45,000, `selfExclude` about 46,000. Gas is
paid in ETH to the network. There are no other fees.

**No backdoors.** The contract has no owner, no pause, no upgrade and no fee switch. The token,
Intake, creator and prices are immutable. The only privileged call is the creator's
`withdrawSurplus`, which cannot touch reserve that open purchases need.

**Access control, and its limit.** There is no separate server: the contract is the backend.
Entitlement is `purchase(requestId).buyer`, and the dashboard reveals an analysis only to the
connected wallet that bought it. Two limits are stated plainly. The IMD plane publishes job results
publicly (`/jobs/:id/result` is a public route), so someone who finds the job id can read it. And a
static export cannot hide data from a determined visitor. The track record only shows picks after
their event has finished.

**Track record.** The Track record view grades every delivered pick against ESPN's final score
(moneyline: win, loss or no bet; profit at the pick's American odds). It counts only results whose
hash matches the onchain hash. With no deployment yet, it shows zero graded picks and says why.

**Responsible gambling.** Age and no-guarantee confirmation before paying. A daily purchase limit
in the browser (default 3 per 24 hours). Onchain self-exclusion (`selfExclude`): a wallet can lock
itself out of purchases for 1 day to 1 year, and it can never be shortened. Helplines are listed
(1-800-GAMBLER, the UK National Gambling Helpline, gamblingtherapy.org). The site never promises
winnings.

## Brand

IMD Picks has one logo, the **Consensus P**: a metal stem (precision) carries a bowl of seven
emerald dots (the Swarm's agents) that close around one emerald pick inside a fine metal ring. Next
to it, a custom monoline wordmark sets **IMD** in ink and **PICKS** in emerald. It replaces the old
lime "P" mark and the IMD EDGE name everywhere: header, homepage, footer, My picks (dashboard),
each delivered report, Track record, Play safe, the loading screen, the favicon and home-screen
icons, and the share card.

All brand geometry lives in one file, `src/brand/geometry.ts`. The site draws the logo inline from
it (`src/brand/Logo.tsx`: `Mark`, `Wordmark`, `Loader`), the Vite config injects the same mark into
the loading screen of `index.html`, and `npm run brand` writes every static file from it:

| File | What |
| --- | --- |
| `public/brand/imd-picks-wordmark-{dark,light}.{svg,png}` | horizontal lockup, transparent |
| `public/brand/imd-picks-stacked-{dark,light}.{svg,png}` | stacked lockup, transparent |
| `public/brand/imd-picks-mark-{dark,light}.{svg,png}` | standalone mark, transparent, 512 px PNG |
| `public/brand/imd-picks-icon-{dark,light}.{svg,png}` | mark on its rounded tile |
| `public/favicon.svg`, `favicon-32.png` | favicon (small-size mark: larger dots, no ring) |
| `public/apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest` | phone home screens |
| `public/og.svg`, `og.png` | 1200 x 630 share card |

"Dark" files are for black or deep green backgrounds, "light" files for white. The site's
**Brand kit** page (`#/brand`, linked in the footer) previews every file and downloads it.

## Install, preview, rebuild

```sh
npm ci                 # Node 22.6+ (brand script and tests use built-in type stripping)
npm run dev            # local dev server
npm run brand          # regenerate every logo, icon and share-card file in public/ from src/brand/geometry.ts
npm run typecheck      # tsc --noEmit for the app, then for scripts/ and vite.config.ts
npm run build          # typecheck, then vite build into dist/ (base ./, relative asset URLs)
npm run preview        # serve dist/ locally
npm test               # logic tests (node --test)
npm run test:live      # same, plus a live ESPN request
cd contracts && forge test                                   # contract unit tests
FORK_RPC=https://ethereum-rpc.publicnode.com forge test      # adds the mainnet-fork test
```

`dist/` is committed: the host serves it as is and does not rebuild. After changing the logo, run
`npm run brand` and then `npm run build`, and commit `public/` and `dist/`. Routes are hash routes
(`#/`, `#/picks`, `#/record`, `#/safe`, `#/brand`), so the site works at any gateway subpath.
`og:image` uses the absolute `https://imd-picks.imd.site/og.png` so link previews resolve; every
other asset URL is relative.

## Layout

- `src/brand/geometry.ts`: the logo's geometry and palettes (dark, light, CSS variables)
- `src/brand/Logo.tsx`: `Mark`, `Wordmark`, `Loader` components
- `scripts/brand.ts`: writes the brand files (resvg for PNG)
- `src/components/BrandKit.tsx`: the Brand kit page
- `src/lib/config.ts`: addresses, chain, public RPCs, gas figures, runtime `deployment.json` loader
- `src/lib/wallet.ts`, `open-in.ts`, `wallet-icons.ts`, `components/ConnectSheet.tsx`: wallets
- `src/lib/espn.ts`, `leagues.ts`: events from ESPN's public scoreboard API (no key)
- `src/lib/chain.ts`, `abi.ts`: contract reads and writes through viem
- `src/lib/results.ts`: result fetch, hash check, grading
- `src/components/`: Events, BuyPanel, Dashboard (My picks), TrackRecord, PlaySafe, BrandKit
- `contracts/`: Foundry project (`src/IMDPicks.sol`, `test/`, `script/Deploy.s.sol`, `AUDIT.md`)

## Validation record (branding build, 2026-11-28)

| Check | Command | Result |
| --- | --- | --- |
| Brand files | `npm run brand` | Wrote 23 files (list above). PNGs inspected as images: mark, tile, wordmark, stacked, favicon at 16 and 32 px, touch icon, share card |
| Typecheck | `npm run typecheck` | Passed, 0 errors (app, and scripts + vite config) |
| Production build | `npm run build` | Passed (Vite 7.3.8): JS 575 kB + 102 kB lazy chunk, CSS 19 kB, Manrope WOFF2 72 kB; `dist/` 1.3 MB |
| Logic tests | `npm test` | 7 passed, 0 failed, 1 skipped (the live ESPN test runs only with `LIVE=1`) |
| Interaction tests | `node test/scratch/ui.test.mjs` (happy-dom, mocked ESPN feed; scratch file, not committed) | 22 of 22 passed: export head tags and relative assets, splash mark, no old logo left, manifest icons, header wordmark name, branded loader, hero h1, events and main action, sport filter, search and its empty state, purchase dialog open and Escape, wallet sheet, every route's h1 and current nav, My picks empty state, 16 brand downloads exist, footer wordmark |
| Design probe | `node .imd/reads/skills/design-critic/scripts/taste.mjs --out test/scratch/taste` | **Did not run.** Playwright's Chromium (about 200 MB download) could not be installed: the disk filled up (ENOSPC). No screenshots exist and no rendered claim is made |
| Contract tests, fork test, Swarm body check | as listed in the previous build | **Not rerun.** No contract or payment code changed in this branding build |

The Better Interface review (coverage, findings with `file:line`, fixes, limits) is in
`VALIDATION.md` (identical delivery copy: `artifacts/validation.md`).

### Known limitations

- No browser was available, so nothing was inspected rendered: the 390 px first screen, overflow at 320 px, focus rings, rendered contrast and the Manrope font loading are unverified. The interaction tests run the real React app in happy-dom, which has no layout engine.
- Contract not deployed (see Blocker). Payments, My picks, Track record and self-exclusion activate once `deployment.json` has an address.
- wagmi is not used. The connect sheet follows the network's wallet guide (EIP-6963 discovery, "Open in" links on phones, Coinbase Smart Wallet) on top of viem and `@coinbase/wallet-sdk` directly.
- Rabby publishes no documented dapp link, so its phone row opens rabby.io. The wallet row marks are simplified drawings, not the vendor files.
- The share card's text is set in DejaVu Sans when rendered (resvg has no WOFF2 support); the site itself uses Manrope.
- The live site at imd-picks.imd.site still served the older IMD EDGE build when this was made. This repository's `dist/` is the replacement; publishing it is done by IMD after the job.
- ESPN's public API is unofficial and can change; a league that fails to load is named on the page.
