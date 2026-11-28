import { defineConfig, type Plugin } from "vite";
import { DARK, markSvg } from "./src/brand/geometry.ts";

// The loading screen in index.html draws the same mark as the app, from the one geometry source.
const splashMark = (): Plugin => ({
  name: "imd-picks-splash-mark",
  transformIndexHtml: (html) => html.replace("<!--splash-mark-->", markSvg({ palette: DARK, id: "splash", size: 72 })),
});

// Static export for IPFS / gateway subpaths: every asset URL is relative.
export default defineConfig({
  base: "./",
  plugins: [splashMark()],
  esbuild: { jsx: "automatic" },
  build: { outDir: "dist", assetsDir: "assets", sourcemap: false, chunkSizeWarningLimit: 900 },
});
