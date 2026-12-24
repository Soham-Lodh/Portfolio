import { readFile, readdir, writeFile } from "node:fs/promises";

// Inline the single stylesheet and preload the two fonts so the first paint
// waits on no render-blocking request. The panel stays noindex.
const file = "dist/index.html";
let html = await readFile(file, "utf8");
const cssLink = html.match(
  /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/,
);
if (cssLink) {
  const css = await readFile("dist" + cssLink[1], "utf8");
  html = html.replace(cssLink[0], () => `<style>${css}</style>`);
}

const assets = await readdir("dist/assets");
const preload = (pattern) => {
  const asset = assets.find((name) => pattern.test(name));
  return asset
    ? `<link rel="preload" href="/assets/${asset}" as="font" type="font/woff2" crossorigin />`
    : "";
};

let apiBase = process.env.VITE_API_BASE_URL || "";
if (!apiBase) {
  try {
    const env = await readFile(".env", "utf8");
    apiBase = env.match(/^\s*VITE_API_BASE_URL\s*=\s*(.+?)\s*$/m)?.[1] || "";
  } catch {}
}
let apiOrigin = "";
try {
  apiOrigin = new URL(apiBase).origin;
} catch {}
if (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(apiOrigin)) apiOrigin = "";

const head = [
  ...(apiOrigin ? [`<link rel="preconnect" href="${apiOrigin}" crossorigin />`] : []),
  preload(/^space-grotesk-latin-wght-normal-.*\.woff2$/),
  preload(/^playfair-display-latin-400-italic-.*\.woff2$/),
].filter(Boolean);
if (head.length) html = html.replace("</head>", () => `    ${head.join("\n    ")}\n  </head>`);
await writeFile(file, html);
console.log(
  cssLink ? "Admin build inlined CSS" : "Admin build kept CSS link",
  head.length ? `with ${head.length} head hints` : "",
);
