// Makes the four-page company profile (A4 PDF) from the same text as the website,
// so the profile never says something the site doesn't.
//
//   node --experimental-strip-types scripts/profile.mjs
//
// Needs Playwright with Chromium. Writes public/sengeti-technologies-company-profile.pdf.
// Run it again after changing src/i18n/en.ts or src/config/site.ts (phone, email, city).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { default: en } = await import(path.join(root, 'src/i18n/en.ts'));
const { sengetiEdu } = await import(path.join(root, 'src/i18n/pages/sengetiedu.ts'));
const { site } = await import(path.join(root, 'src/config/site.ts'));

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  ({ chromium } = await import('playwright-core'));
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dataUri = async (p, type) => `data:${type};base64,${(await fs.readFile(path.join(root, p))).toString('base64')}`;

const logoWhite = await dataUri('src/assets/brand/sengeti-logo-white.png', 'image/png');
const logoDark = await dataUri('src/assets/brand/sengeti-logo-dark.png', 'image/png');
const geist = await dataUri('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2', 'font/woff2');
const mono = await dataUri('node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2', 'font/woff2');
const serif = await dataUri('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2', 'font/woff2');

const { home, about, services, footer, nav } = en;
const edu = sengetiEdu.en;
const year = new Date().getFullYear();
const host = site.url.replace('https://', '');
const contact = [host, site.email, site.phone, site.phone2, site.locations.map((l) => l.city).join(' · ')];
const n2 = (i) => String(i + 1).padStart(2, '0');

const foot = (page) => `
  <footer class="foot"><img src="${logoDark}" alt=""><span>${esc(footer.profile.replace(/\s*\(PDF\)/, ''))} · ${page}</span></footer>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
@font-face{font-family:Geist;font-weight:100 900;src:url(${geist}) format('woff2')}
@font-face{font-family:GeistMono;font-weight:100 900;src:url(${mono}) format('woff2')}
@font-face{font-family:Serif;font-style:italic;src:url(${serif}) format('woff2')}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
:root{--red:#ff3131;--deep:#e11d1d;--ink:#0e0e10;--paper:#f7f5f1;--muted:#5e5e66;--line:rgb(14 14 16/.1)}
body{font-family:Geist,sans-serif;color:#2a2a2e;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;background:var(--paper);page-break-after:always}
.body{position:absolute;inset:0 0 22mm;padding:18mm 18mm 0;overflow:hidden}
.eyebrow{font-family:GeistMono;font-size:8.5pt;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);display:flex;align-items:center;gap:8px;margin-bottom:5mm}
.eyebrow::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--red)}
h1,h2,h3{color:var(--ink);font-weight:700;letter-spacing:-.04em;line-height:1.02}
h2{font-size:25pt;margin-bottom:4mm}
h3{font-size:12pt;letter-spacing:-.01em;line-height:1.25;margin-bottom:1.5mm}
p{font-size:10pt;line-height:1.55}
.lead{font-size:12pt;color:var(--muted);max-width:150mm}
.acc{font-family:Serif;font-style:italic;font-weight:400;color:#e8201f;letter-spacing:-.02em}
.foot{position:absolute;left:18mm;right:18mm;bottom:9mm;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:4mm;font-family:GeistMono;font-size:7.5pt;color:var(--muted);letter-spacing:.06em}
.foot img{height:6mm}
.card{background:#fff;border:1px solid var(--line);border-radius:5mm;padding:4mm}
.grid{display:grid;gap:4mm}
.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:repeat(4,1fr)}
.sec{margin-top:7mm}
.ic{width:7mm;height:7mm;border-radius:2mm;background:rgb(255 49 49/.1);color:var(--deep);display:grid;place-items:center;font-family:GeistMono;font-size:8pt;font-weight:600;margin-bottom:3mm}

/* Cover */
.cover{background:#0c0c0e;color:#e8e8ea}
.cover .ring{position:absolute;border-radius:50%;border:1px solid rgb(255 49 49/.35)}
.cover .r1{width:190mm;height:190mm;right:-70mm;top:-40mm}
.cover .r2{width:130mm;height:130mm;right:-40mm;top:-10mm;border:14mm solid rgb(255 49 49/.07)}
.cover .r3{width:260mm;height:260mm;right:-110mm;top:-75mm;border:1px dashed rgb(255 255 255/.08)}
.cover .dot{position:absolute;width:5mm;height:5mm;border-radius:50%;background:var(--red);right:52mm;top:118mm;box-shadow:0 0 0 3mm rgb(255 49 49/.15)}
.cover .in{position:absolute;inset:0;padding:20mm 18mm;display:flex;flex-direction:column}
.cover img{width:52mm}
.cover .eyebrow{color:#a1a1aa;margin-top:auto}
.cover h1{color:#fafaf9;font-size:46pt;letter-spacing:-.055em;max-width:165mm;margin-bottom:7mm}
.cover h1 .acc{color:#ff6b63;font-size:1.06em}
.cover .lead{color:#a1a1aa;font-size:13pt;margin-bottom:16mm}
.cover .strip{display:flex;flex-wrap:wrap;gap:3mm;border-top:1px solid rgb(255 255 255/.12);padding-top:6mm}
.cover .strip span{font-family:GeistMono;font-size:8.5pt;color:#e8e8ea;border:1px solid rgb(255 255 255/.14);border-radius:99px;padding:2mm 4mm}

.mv{background:var(--ink);color:#e8e8ea;border:0}
.mv h3{color:#fff}.mv p{color:#c4c4cc}
.quote{border-left:2px solid var(--red);padding:2mm 0 2mm 6mm;margin-top:9mm}
.quote p{font-family:Serif;font-style:italic;font-size:17pt;line-height:1.3;color:var(--ink)}
.quote span{display:block;margin-top:2mm;font-family:GeistMono;font-size:8pt;letter-spacing:.12em;text-transform:uppercase;color:var(--deep)}
.founder{display:flex;gap:5mm;align-items:center;margin-top:9mm}
.founder .av{width:15mm;height:15mm;border-radius:50%;background:var(--deep);color:#fff;display:grid;place-items:center;font-weight:700;font-size:13pt;flex:none}

.prob{display:grid;grid-template-columns:12mm 1fr;gap:2mm;padding:2.4mm 0;border-top:1px solid var(--line)}
.prob:last-child{border-bottom:1px solid var(--line)}
.prob .n{font-family:GeistMono;font-size:9pt;color:var(--muted);padding-top:1mm}
.svc p{font-size:8.5pt;color:var(--muted)}

.step .num{font-family:Serif;font-style:italic;font-size:26pt;color:#e8201f;line-height:1;margin-bottom:3mm}
.step p{font-size:8.3pt;color:var(--muted)}
.edu{background:#0c0c0e;color:#e8e8ea;border-radius:6mm;padding:6mm 7mm;position:relative;overflow:hidden}
.edu::after{content:'';position:absolute;width:90mm;height:90mm;border-radius:50%;border:1px solid rgb(255 49 49/.35);right:-30mm;top:-40mm}
.edu h3{color:#fff;font-size:17pt;letter-spacing:-.03em;margin-bottom:3mm}
.edu p{color:#c4c4cc;max-width:120mm}
.edu .eds{display:flex;gap:3mm;margin-top:5mm}
.edu .eds span{border:1px solid rgb(255 255 255/.15);border-radius:99px;padding:1.6mm 3.6mm;font-size:8.5pt;color:#fff}
.why p{font-size:9pt;color:var(--muted)}
.cta{background:var(--red);color:var(--ink);border-radius:6mm;padding:7mm 7mm;position:relative;overflow:hidden}
.cta::before{content:'';position:absolute;width:110mm;height:110mm;border-radius:50%;border:16mm solid rgb(0 0 0/.06);left:-40mm;top:-50mm}
.cta h3{font-size:21pt;letter-spacing:-.04em;margin-bottom:3mm;position:relative}
.cta p{position:relative;max-width:135mm;color:#1a1a1d}
.cta .row{display:flex;flex-wrap:wrap;gap:3mm;margin-top:6mm;position:relative}
.cta .row span{background:var(--ink);color:#fff;border-radius:99px;padding:2.2mm 4.5mm;font-size:9pt;font-weight:600}
</style></head><body>

<section class="page cover">
  <div class="ring r3"></div><div class="ring r1"></div><div class="ring r2"></div><div class="dot"></div>
  <div class="in">
    <img src="${logoWhite}" alt="${esc(site.name)}">
    <div class="eyebrow">${esc(footer.profile.replace(/\s*\(PDF\)/, ''))} · ${year}</div>
    <h1>${esc(home.heading)} <span class="acc">${esc(home.headingAccent)}</span></h1>
    <p class="lead">${esc(home.lead)}</p>
    <div class="strip">${contact.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
  </div>
</section>

<section class="page">
  <div class="body">
    <div class="eyebrow">${esc(about.storyHeading)}</div>
    <h2>${esc(about.heading)}</h2>
    <p class="lead">${esc(about.lead)}</p>
    ${about.story.map((s) => `<p style="margin-top:4mm;max-width:160mm">${esc(s)}</p>`).join('')}
    <div class="grid g2 sec">
      <div class="card mv"><h3>${esc(about.missionHeading)}</h3><p>${esc(about.mission)}</p></div>
      <div class="card mv"><h3>${esc(about.visionHeading)}</h3><p>${esc(about.vision)}</p></div>
    </div>
    <div class="sec"><div class="eyebrow">${esc(about.valuesHeading)}</div>
      <div class="grid g4">${about.values.map((v, i) => `<div class="card"><div class="ic">${n2(i)}</div><h3>${esc(v.title)}</h3><p style="font-size:9pt;color:var(--muted)">${esc(v.text)}</p></div>`).join('')}</div>
    </div>
    <div class="quote"><p>“${esc(home.principle)}”</p><span>${esc(home.principleBy)}</span></div>
    <div class="founder"><div class="av">${esc(site.founder.split(' ').map((w) => w[0]).filter((c) => /[A-Z]/.test(c)).slice(0, 1).join('') + site.founder.split(' ').slice(-1)[0][0])}</div>
      <div><h3>${esc(site.founder)}</h3><p style="color:var(--muted)">${esc(about.founderText)}</p></div></div>
  </div>
  ${foot(2)}
</section>

<section class="page">
  <div class="body">
    <div class="eyebrow">${esc(nav.services)}</div>
    <h2>${esc(home.problemsHeading)}</h2>
    <p class="lead" style="margin-bottom:5mm">${esc(home.problemsLead)}</p>
    ${home.problems.map((p, i) => `<div class="prob"><span class="n">${n2(i)}</span><div><h3>${esc(p.title)}</h3><p style="color:var(--muted)">${esc(p.text)}</p></div></div>`).join('')}
    <div class="sec">
      <h2 style="font-size:22pt">${esc(home.servicesHeading)}</h2>
      <div class="grid g3">${services.items.map((s, i) => `<div class="card svc"><div class="ic">${n2(i)}</div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join('')}</div>
    </div>
  </div>
  ${foot(3)}
</section>

<section class="page">
  <div class="body">
    <h2 style="font-size:22pt">${esc(services.processHeading)}</h2>
    <div class="grid g4">${services.process.map((s, i) => `<div class="card step"><div class="num">${n2(i)}</div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join('')}</div>
    <div class="edu sec">
      <div class="eyebrow" style="color:#a1a1aa">${esc(nav.sengetiedu)}</div>
      <h3>${esc(edu.heading)} <span class="acc" style="color:#ff6b63">${esc(edu.headingAccent)}</span></h3>
      <p>${esc(edu.lead)}</p>
      <div class="eds"><span>Sengeti Campus</span><span>Sengeti Senior</span><span>Sengeti Junior</span></div>
    </div>
    <div class="sec"><div class="eyebrow">${esc(home.whyHeading)}</div>
      <div class="grid g4 why">${home.why.map((w) => `<div><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></div>`).join('')}</div>
    </div>
    <div class="cta sec">
      <h3>${esc(home.ctaHeading)}</h3>
      <p>${esc(home.ctaText)}</p>
      <div class="row">${contact.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
    </div>
  </div>
  ${foot(4)}
</section>
</body></html>`;

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const tab = await browser.newPage();
await tab.setContent(html, { waitUntil: 'load' });
await tab.evaluate(() => document.fonts.ready);
const over = await tab.evaluate(() =>
  [...document.querySelectorAll('.body')].map((b) => b.scrollHeight - b.clientHeight).filter((d) => d > 1),
);
if (over.length) console.warn(`content too tall by ${over.join(', ')}px`);
const file = path.join(root, 'public', 'sengeti-technologies-company-profile.pdf');
await tab.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true });
if (process.env.PROFILE_PREVIEW) {
  await tab.setViewportSize({ width: 794, height: 1123 });
  await tab.screenshot({ path: process.env.PROFILE_PREVIEW, fullPage: true });
}
console.log('wrote', path.relative(root, file));
await browser.close();
