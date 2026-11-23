// Generates PWA PNG icons from the EchoScan logo. Run: node scripts/make-icons.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const glyph = `
  <path d="M20 6 L33 28 A15 15 0 0 1 7 28 Z" fill="white" opacity=".16"/>
  <path d="M20 6 L33 28 M20 6 L7 28" stroke="white" stroke-opacity=".45" stroke-width="1"/>
  <path d="M6 22 H13 L16 15 L20 29 L23 19 L25 22 H34" fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const grad = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2878B8"/><stop offset="1" stop-color="#20A48A"/></linearGradient></defs>`;

// "any" icon: rounded square
const anySvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${grad}<rect width="40" height="40" rx="10" fill="url(#g)"/>${glyph}</svg>`;
// maskable: full-bleed background, glyph inside the 80% safe zone
const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${grad}<rect width="40" height="40" fill="url(#g)"/><g transform="translate(6 6) scale(0.7)">${glyph}</g></svg>`;
// apple: full-bleed square (iOS rounds corners itself)
const appleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${grad}<rect width="40" height="40" fill="url(#g)"/><g transform="translate(3 3) scale(0.85)">${glyph}</g></svg>`;

mkdirSync("public/icons", { recursive: true });
const out = [
  [anySvg, 192, "icon-192.png"],
  [anySvg, 512, "icon-512.png"],
  [maskSvg, 192, "maskable-192.png"],
  [maskSvg, 512, "maskable-512.png"],
  [appleSvg, 180, "apple-touch-icon.png"],
  [anySvg, 96, "shortcut-96.png"],
];
for (const [svg, size, name] of out) {
  await sharp(Buffer.from(svg), { density: 1200 }).resize(size, size).png().toFile(`public/icons/${name}`);
  console.log("wrote", name);
}
