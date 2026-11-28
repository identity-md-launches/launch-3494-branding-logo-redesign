/**
 * Writes every IMD Picks brand file into public/ from src/brand/geometry.ts.
 * Run with `npm run brand` (Node 22.6+ strips the types). PNGs are rasterised with resvg.
 *
 * Output:
 *   public/favicon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png
 *   public/og.svg, og.png (1200 x 630 share card)
 *   public/brand/*  mark, app icon, wordmark and stacked lockups, dark and light, SVG and PNG
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { DARK, LIGHT, markSvg, stackedSvg, wordmarkSvg, wordmarkText, markBody } from "../src/brand/geometry.ts";

const PUB = new URL("../public/", import.meta.url);
const BRAND = new URL("brand/", PUB);
mkdirSync(BRAND, { recursive: true });

const FONT_FILES = ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"].filter((f) => existsSync(f));

function png(svg: string, width: number, background?: string): Buffer {
  const r = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    background,
    font: { fontFiles: FONT_FILES, loadSystemFonts: FONT_FILES.length === 0, defaultFontFamily: "DejaVu Sans" },
  });
  return r.render().asPng();
}

const files: string[] = [];
function write(url: URL, data: string | Buffer) {
  writeFileSync(url, data);
  files.push(url.pathname.split("/public/")[1]);
}
const svgOut = (name: string, svg: string, at = BRAND) => write(new URL(`${name}.svg`, at), `${svg}\n`);
const pngOut = (name: string, svg: string, width: number, at = BRAND) => write(new URL(`${name}.png`, at), png(svg, width));

// mark: transparent, for dark and for light surfaces
const markDark = markSvg({ palette: DARK, id: "m", size: 64, title: "IMD Picks" });
const markLight = markSvg({ palette: LIGHT, id: "m", size: 64, title: "IMD Picks" });
svgOut("imd-picks-mark-dark", markDark);
svgOut("imd-picks-mark-light", markLight);
pngOut("imd-picks-mark-dark", markDark, 512);
pngOut("imd-picks-mark-light", markLight, 512);

// app icon: the mark on its tile
const appDark = markSvg({ palette: DARK, id: "a", size: 64, tile: true, title: "IMD Picks" });
const appLight = markSvg({ palette: LIGHT, id: "a", size: 64, tile: true, title: "IMD Picks" });
svgOut("imd-picks-icon-dark", appDark);
svgOut("imd-picks-icon-light", appLight);
pngOut("imd-picks-icon-dark", appDark, 512);
pngOut("imd-picks-icon-light", appLight, 512);

// horizontal wordmark
const wmDark = wordmarkSvg({ palette: DARK, id: "w", height: 40 });
const wmLight = wordmarkSvg({ palette: LIGHT, id: "w", height: 40 });
svgOut("imd-picks-wordmark-dark", wmDark);
svgOut("imd-picks-wordmark-light", wmLight);
pngOut("imd-picks-wordmark-dark", wmDark, 1200);
pngOut("imd-picks-wordmark-light", wmLight, 1200);

// stacked lockup
const stDark = stackedSvg({ palette: DARK, id: "s" });
const stLight = stackedSvg({ palette: LIGHT, id: "s" });
svgOut("imd-picks-stacked-dark", stDark);
svgOut("imd-picks-stacked-light", stLight);
pngOut("imd-picks-stacked-dark", stDark, 800);
pngOut("imd-picks-stacked-light", stLight, 800);

// favicons and home-screen icons (small-size mark: larger dots, no ring)
const fav = markSvg({ palette: DARK, id: "f", size: 64, tile: true, small: true });
svgOut("favicon", fav, PUB);
pngOut("favicon-32", fav, 32, PUB);
const touch = markSvg({ palette: DARK, id: "t", size: 64, tile: false });
// full-bleed square for iOS and Android: the OS applies its own corner mask
const bleed = (size: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><rect width="64" height="64" style="fill:${DARK.tile}"/><g transform="translate(6.4 6.4) scale(0.8)">${touch.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
pngOut("apple-touch-icon", bleed(180), 180, PUB);
pngOut("icon-192", bleed(192), 192, PUB);
pngOut("icon-512", bleed(512), 512, PUB);

// share card, 1200 x 630
const text = wordmarkText(DARK);
const ogScale = 3.4;
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="glow" cx="900" cy="300" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:#0E3A27"/><stop offset="1" style="stop-color:#050A08"/></radialGradient></defs>
<rect width="1200" height="630" style="fill:url(#glow)"/>
<g transform="translate(96 150) scale(${ogScale})">${text.body}</g>
<text x="96" y="330" style="font-family:Manrope,'DejaVu Sans',sans-serif;font-size:36px;font-weight:700;fill:#EDF3EF">Sports picks researched by the Swarm.</text>
<text x="96" y="388" style="font-family:Manrope,'DejaVu Sans',sans-serif;font-size:28px;fill:#A9BAB2">Browse free. Pay 1 IMD for one researched pick.</text>
<text x="96" y="540" style="font-family:Manrope,'DejaVu Sans',sans-serif;font-size:26px;fill:#8FA39A">UFC · NHL · NFL · NBA · MLB · Soccer · Tennis</text>
<g transform="translate(872 168) scale(4.5)" opacity="0.98">${markBody({ palette: DARK, id: "o" })}</g>
</svg>`;
write(new URL("og.svg", PUB), `${og}\n`);
write(new URL("og.png", PUB), png(og, 1200, "#050A08"));

console.log(`brand: wrote ${files.length} files\n  ${files.join("\n  ")}`);
