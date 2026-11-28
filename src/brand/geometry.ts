/**
 * IMD Picks brand geometry: the one source for the mark, the wordmark and every exported file.
 *
 * The mark is called the Consensus P. A solid metallic stem (precision) carries a bowl drawn as
 * seven emerald dots (the Swarm, many agents), which close around one emerald centre dot inside a
 * fine metallic ring (the pick the Swarm agrees on). Read together it is the P of Picks.
 *
 * Everything here is plain strings so the same code renders inline in React (src/brand/Logo.tsx)
 * and writes the static SVG and PNG files (scripts/brand.ts). Colours go into style attributes so
 * a value can be a literal (#0B7A50) or a CSS variable (var(--brand-accent)).
 */

export type BrandPalette = {
  /** metallic stem and ring, top to bottom */
  metalTop: string;
  metalBottom: string;
  /** swarm dots and the centre pick */
  accent: string;
  /** "IMD" in the wordmark */
  ink: string;
  /** "PICKS" in the wordmark */
  inkAccent: string;
  /** app-icon tile, when drawn */
  tile: string;
  tileEdge: string;
};

/** On black and near-black surfaces. */
export const DARK: BrandPalette = {
  metalTop: "#EEF3F0",
  metalBottom: "#8FA39A",
  accent: "#2FBF85",
  ink: "#EDF3EF",
  inkAccent: "#3FCB93",
  tile: "#07100C",
  tileEdge: "#2A3A33",
};

/** On white and light surfaces. */
export const LIGHT: BrandPalette = {
  metalTop: "#56665F",
  metalBottom: "#16211C",
  accent: "#0B7A50",
  ink: "#0B1310",
  inkAccent: "#0B7A50",
  tile: "#F4F7F5",
  tileEdge: "#CBD6D0",
};

/** Inline use: colours follow the site's CSS tokens (see src/styles.css, --brand-*). */
export const CSS_VARS: BrandPalette = {
  metalTop: "var(--brand-metal-top)",
  metalBottom: "var(--brand-metal-bottom)",
  accent: "var(--brand-accent)",
  ink: "var(--brand-ink)",
  inkAccent: "var(--brand-ink-accent)",
  tile: "var(--brand-tile)",
  tileEdge: "var(--brand-tile-edge)",
};

const r2 = (n: number) => Math.round(n * 100) / 100;

/* ---------- the mark, in a 64 x 64 box ---------- */

const STEM_X = 18;
const TOP = 13;
const BOTTOM = 51;
const BOWL_CY = 27;
const BOWL_R = 14;
const BOWL_X = 32; // where the straight runs meet the arc
const DOT_R = 3.1;
const DOTS = 7;
const RUN_FROM = 26; // dots start clear of the stem

/** Evenly spaced points along the bowl: top run, the half circle, bottom run. */
export function bowlDots(count = DOTS): { x: number; y: number }[] {
  const run = BOWL_X - RUN_FROM;
  const arc = Math.PI * BOWL_R;
  const total = run * 2 + arc;
  const step = total / (count - 1);
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const d = i * step;
    if (d <= run) pts.push({ x: RUN_FROM + d, y: BOWL_CY - BOWL_R });
    else if (d <= run + arc) {
      const a = -Math.PI / 2 + (d - run) / BOWL_R;
      pts.push({ x: BOWL_X + BOWL_R * Math.cos(a), y: BOWL_CY + BOWL_R * Math.sin(a) });
    } else pts.push({ x: BOWL_X - (d - run - arc), y: BOWL_CY + BOWL_R });
  }
  return pts;
}

type MarkOpts = {
  palette: BrandPalette;
  /** unique id prefix for the gradient when several marks share a page */
  id: string;
  /** small sizes: thicker stem, larger dots, no ring */
  small?: boolean;
  /** draw the rounded app-icon tile behind the mark */
  tile?: boolean;
};

/** The mark's inner SVG (no <svg> wrapper), drawn in a 64 x 64 box. */
export function markBody({ palette: p, id, small = false, tile = false }: MarkOpts): string {
  const g = `${id}-metal`;
  const dotR = small ? 3.7 : DOT_R;
  const dots = bowlDots(small ? 6 : DOTS)
    .map((d) => `<circle class="bd" cx="${r2(d.x)}" cy="${r2(d.y)}" r="${dotR}" style="fill:${p.accent}"/>`)
    .join("");
  const ring = small ? "" : `<circle cx="${BOWL_X}" cy="${BOWL_CY}" r="7.4" style="fill:none;stroke:url(#${g});stroke-width:1.3"/>`;
  const pick = `<circle class="bp" cx="${BOWL_X}" cy="${BOWL_CY}" r="${small ? 5 : 4.4}" style="fill:${p.accent}"/>`;
  const stem = `<path d="M${STEM_X} ${TOP}V${BOTTOM}" style="fill:none;stroke:url(#${g});stroke-width:${small ? 7.5 : 6.5};stroke-linecap:round"/>`;
  const bg = tile
    ? `<rect x="0.5" y="0.5" width="63" height="63" rx="14.5" style="fill:${p.tile};stroke:${p.tileEdge};stroke-width:1"/>`
    : "";
  const defs = `<defs><linearGradient id="${g}" x1="0" y1="${TOP - 4}" x2="0" y2="${BOTTOM + 4}" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:${p.metalTop}"/><stop offset="1" style="stop-color:${p.metalBottom}"/></linearGradient></defs>`;
  // nudge so the mark's optical centre sits at the box centre
  return `${defs}${bg}<g transform="translate(1 0)">${stem}${dots}${ring}${pick}</g>`;
}

export function markSvg(opts: MarkOpts & { size?: number; title?: string }): string {
  const size = opts.size ?? 64;
  const title = opts.title ? `<title>${opts.title}</title>` : "";
  const a11y = opts.title ? `role="img" aria-label="${opts.title}"` : `aria-hidden="true"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" ${a11y}>${title}${markBody(opts)}</svg>`;
}

/* ---------- the wordmark letters ---------- */

/** Monoline letters, stroke centrelines in a box 20 units tall. w is the advance without spacing. */
const GLYPHS: Record<string, { d: string; w: number }> = {
  I: { d: "M0 0V20", w: 0 },
  M: { d: "M0 20V0L8.5 12.5L17 0V20", w: 17 },
  D: { d: "M0 0H6A10 10 0 0 1 6 20H0Z", w: 16 },
  P: { d: "M0 20V0H7.5A6 6 0 0 1 7.5 12H0", w: 13.5 },
  C: { d: "M16.07 3.93A9.6 10 0 1 0 16.07 16.07", w: 16.07 },
  K: { d: "M0 0V20M13.5 0L0 12.6M5.4 7.6L14 20", w: 14 },
  S: { d: "M13.6 3.4C12.3 1.2 10.2 0 7.3 0C3.7 0 1 2.1 1 5.2C1 11.8 14.2 8.5 14.2 14.7C14.2 18 11.4 20 7.5 20C4.3 20 1.7 18.7 0 16.4", w: 14.2 },
};

const STROKE = 3.6;
const TRACK = 7.2;
const WORD_GAP = 14;

function lettersPath(word: string, x0: number): { d: string; end: number } {
  let x = x0;
  const parts: string[] = [];
  [...word].forEach((ch, i) => {
    const g = GLYPHS[ch];
    if (i > 0) x += TRACK;
    parts.push(`<path transform="translate(${r2(x)} 0)" d="${g.d}"/>`);
    x += g.w;
  });
  return { d: parts.join(""), end: x };
}

/** Text of the wordmark only, starting at x = 0, 20 units tall (plus stroke). */
export function wordmarkText(p: BrandPalette): { body: string; width: number } {
  const half = STROKE / 2;
  const imd = lettersPath("IMD", half);
  const picks = lettersPath("PICKS", imd.end + WORD_GAP);
  const style = `fill:none;stroke-width:${STROKE};stroke-linecap:round;stroke-linejoin:round`;
  const body = `<g style="${style};stroke:${p.ink}">${imd.d}</g><g style="${style};stroke:${p.inkAccent}">${picks.d}</g>`;
  return { body, width: picks.end + half };
}

/**
 * The full horizontal lockup: mark (40 tall) then IMD PICKS.
 * Returns an <svg> with a 40-unit-tall viewBox; scale it with height.
 */
export function wordmarkSvg(opts: { palette: BrandPalette; id: string; height?: number; title?: string }): string {
  const { palette: p, id } = opts;
  const text = wordmarkText(p);
  const markSize = 40;
  const gap = 5;
  const textScale = 0.92; // letters' cap height sits a little under half the mark
  const capH = (20 + STROKE) * textScale;
  const ty = (markSize - capH) / 2 + (STROKE / 2) * textScale;
  const w = r2(markSize + gap + text.width * textScale + 1);
  const h = opts.height ?? 40;
  const title = opts.title ?? "IMD Picks";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 40" width="${r2((w * h) / 40)}" height="${h}" role="img" aria-label="${title}"><title>${title}</title><g transform="scale(${markSize / 64})">${markBody({ palette: p, id })}</g><g transform="translate(${markSize + gap} ${r2(ty)}) scale(${textScale})">${text.body}</g></svg>`;
}

/** Stacked lockup: mark above the wordmark text, for square spaces. */
export function stackedSvg(opts: { palette: BrandPalette; id: string; width?: number }): string {
  const { palette: p, id } = opts;
  const text = wordmarkText(p);
  const tw = text.width;
  const W = Math.max(tw + 8, 120);
  const markSize = 72;
  const H = markSize + 14 + 20 + STROKE + 4;
  const svgW = opts.width ?? W * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(W)} ${r2(H)}" width="${r2(svgW)}" height="${r2((svgW * H) / W)}" role="img" aria-label="IMD Picks"><title>IMD Picks</title><g transform="translate(${r2((W - markSize) / 2)} 0) scale(${markSize / 64})">${markBody({ palette: p, id })}</g><g transform="translate(${r2((W - tw) / 2)} ${markSize + 14 + STROKE / 2})">${text.body}</g></svg>`;
}
