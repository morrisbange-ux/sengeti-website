// Draws the red light streaks behind the page heroes once, as images, so browsers only
// slide ready-made pictures instead of re-blurring an SVG on every frame.
//
//   node scripts/redlight.mjs
//
// Writes src/assets/redlight/flow-a.webp and flow-b.webp. Run again after changing the
// paths below (they match the shapes RedLight.astro used to draw live).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const out = fileURLToPath(new URL('../src/assets/redlight/', import.meta.url));
const W = 1440, H = 900, SCALE = 0.8;

const defs = `
  <linearGradient id="s" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ff3130" stop-opacity="0"/>
    <stop offset="0.35" stop-color="#ff3130" stop-opacity="0.9"/>
    <stop offset="0.7" stop-color="#ff6a4d" stop-opacity="1"/>
    <stop offset="1" stop-color="#ff3130" stop-opacity="0"/>
  </linearGradient>
  <filter id="g" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>
  <filter id="f" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>`;

const flows = {
  'flow-a': `
    <path d="M-100 720 C 260 560, 420 820, 760 600 S 1180 260, 1560 360" stroke="url(#s)" stroke-width="70" fill="none" filter="url(#g)"/>
    <path d="M-100 720 C 260 560, 420 820, 760 600 S 1180 260, 1560 360" stroke="url(#s)" stroke-width="5" fill="none" filter="url(#f)"/>`,
  'flow-b': `
    <path d="M-120 520 C 300 420, 520 700, 880 480 S 1260 160, 1580 220" stroke="url(#s)" stroke-width="40" stroke-opacity="0.55" fill="none" filter="url(#g)"/>
    <path d="M-120 520 C 300 420, 520 700, 880 480 S 1260 160, 1580 220" stroke="url(#s)" stroke-width="2" stroke-opacity="0.8" fill="none"/>`,
};

for (const [name, body] of Object.entries(flows)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * SCALE}" height="${H * SCALE}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`;
  const file = path.join(out, `${name}.webp`);
  const info = await sharp(Buffer.from(svg)).webp({ quality: 70, alphaQuality: 70, effort: 6 }).toFile(file);
  console.log(file, `${Math.round(info.size / 1024)} KB`);
}
