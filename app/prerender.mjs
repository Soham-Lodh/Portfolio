import { readFile, writeFile } from "node:fs/promises";
import { build } from "vite";
import { Resvg } from "@resvg/resvg-js";

// Render the same React tree used in the browser. Only dist is published.
const outDir = "node_modules/.cache/portfolio-ssr";
await build({
  build: {
    ssr: "src/prerender.tsx",
    outDir,
    emptyOutDir: true,
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: "render.mjs" } },
  },
});
const { render, signaturePath, API_BASE_URL } = await import(
  "./" + outDir + "/render.mjs"
);

const dev = process.argv.includes("--dev");
if (!dev) {
  let projects;
  try {
    const response = await fetch(API_BASE_URL + "/user/projects", {
      signal: AbortSignal.timeout(22000),
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    // Only embed the same public fields that go on the shelf.
    projects = data.projects.map(
      ({
        _id,
        title,
        description,
        domain,
        technologies,
        githubLink,
        liveLink,
      }) => ({
        _id,
        title,
        description,
        domain,
        technologies,
        githubLink,
        liveLink,
      }),
    );
  } catch (error) {
    console.warn(
      "Unable to snapshot projects. The client will fetch them on load.",
      error.message,
    );
  }
  const html = await readFile("dist/index.html", "utf8");
  const snapshot = JSON.stringify(projects ?? null).replaceAll("<", "\\u003c");
  const body = render(projects);
  await writeFile(
    "dist/index.html",
    html.replace(
      '<div id="root"></div>',
      () =>
        `<div id="root">${body}</div><script type="application/json" id="project-data">${snapshot}</script>`,
    ),
  );
  console.log("Prerendered portfolio with", projects?.length ?? 0, "projects");
}

// Generate every brand surface from the exact loader outline.
const mark = `<path fill="#a5a6ff" stroke="#a5a6ff" stroke-linejoin="round" stroke-width="2" fill-rule="evenodd" d="${signaturePath}"/>`;
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-72 -112 330 330">
<rect x="-72" y="-112" width="330" height="330" fill="#09090f" rx="64"/>
<g transform="rotate(-12 93 53)">${mark}</g></svg>`;
const png = (svg, value) =>
  new Resvg(svg, { fitTo: { mode: "width", value } }).render().asPng();
const output = dev ? "public" : "dist";
await writeFile(output + "/signature.svg", icon);
for (const size of [96, 192, 512])
  await writeFile(`${output}/signature-${size}.png`, png(icon, size));
await writeFile(output + "/apple-touch-icon.png", png(icon, 180));
// A single PNG entry in an ICO directory for browsers requesting /favicon.ico.
const favicon = png(icon, 64);
const header = Buffer.from([
  0, 0, 1, 0, 1, 0, 64, 64, 0, 0, 1, 0, 32, 0, 0, 0, 0, 0, 22, 0, 0, 0,
]);
header.writeUInt32LE(favicon.length, 14);
await writeFile(output + "/favicon.ico", Buffer.concat([header, favicon]));
if (!dev) await writeFile("dist/favicon.png", png(icon, 96));
if (!dev) await writeFile("dist/favicon1.png", png(icon, 192));

const stars = Array.from(
  { length: 380 },
  (_, i) =>
    `<circle cx="${(i * 113.23) % 1200}" cy="${(i * i * 17.67) % 630}" r="${0.5 + (i % 6) * 0.22}" fill="${i % 2 ? "#a5a6ff" : "#c4b5fd"}" opacity="${0.22 + (i % 7) * 0.08}"/>`,
).join("");
const preview = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<defs><radialGradient id="sky"><stop stop-color="#242444"/><stop offset="1" stop-color="#09090f"/></radialGradient>
<filter id="glow" x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>
<rect width="1200" height="630" fill="url(#sky)"/>${stars}
<g transform="translate(600 315) scale(2.45) translate(-93 -53)"><g opacity=".55" filter="url(#glow)">${mark}</g>${mark}</g></svg>`;
await writeFile(output + "/soham-lodh.png", png(preview, 1200));
