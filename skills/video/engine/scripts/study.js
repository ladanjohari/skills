#!/usr/bin/env node
// Style study from a public URL (evidence level B) or a local prototype file (level A): node study.js <url | file> <project>
// Writes <project>/study/: desktop, mobile and full-page screenshots (light and dark),
// tokens.json (raw) and tokens.md (ranked, ready to copy into STYLE.md).
const fs = require('fs'), path = require('path');
const { loadPuppeteer } = require('./lib');

const { pathToFileURL } = require('url');
const [src, proj] = process.argv.slice(2);
if (!src || !proj) { console.error('usage: node study.js <https://url | local file> <project>'); process.exit(1); }
const url = /^(https?|file):\/\//.test(src) ? src : fs.existsSync(src) ? pathToFileURL(path.resolve(src)).href : null;
if (!url) { console.error(`not a URL or an existing file: ${src}`); process.exit(1); }
const out = path.join(path.resolve(proj), 'study'); fs.mkdirSync(out, { recursive: true });
const puppeteer = loadPuppeteer(proj);

// runs in the page: ranks what the site actually uses
function extract() {
  const split = v => v.split(/,(?![^(]*\))/).map(x => x.trim());
  const count = (m, k, n = 1) => { if (k) m[k] = (m[k] || 0) + n; };
  const top = (m, n) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n).map(([v, c]) => ({ v, c }));
  const colors = {}, bgs = {}, borders = {}, fonts = {}, sizes = {}, radii = {}, shadows = {}, durations = {}, easings = {};
  const els = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  for (const e of els) {
    const s = getComputedStyle(e), area = Math.min(e.offsetWidth * e.offsetHeight, 200000) / 1000;
    const hasText = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (hasText) { count(colors, s.color); count(fonts, s.fontFamily); count(sizes, s.fontSize + ' / ' + s.fontWeight); }
    if (!/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor)) count(bgs, s.backgroundColor, area);
    if (parseFloat(s.borderTopWidth) > 0) count(borders, s.borderTopColor);
    if (parseFloat(s.borderTopLeftRadius) > 0) count(radii, s.borderTopLeftRadius);
    if (s.boxShadow !== 'none') count(shadows, s.boxShadow);
    split(s.transitionDuration).concat(split(s.animationDuration)).filter(d => d !== '0s').forEach(d => count(durations, d));
    split(s.transitionTimingFunction).forEach(d => s.transitionDuration !== '0s' && count(easings, d));
  }
  const vars = {};
  for (const sheet of document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch { continue; }
    for (const r of rules || []) if (r.selectorText && /(^|,)\s*(:root|html)\b/.test(r.selectorText)) for (const p of r.style) if (p.startsWith('--')) vars[p] = r.style.getPropertyValue(p).trim(); }
  const loaded = [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family.replace(/"/g, '')} ${f.weight}`);
  const meta = n => (document.querySelector(`meta[name="${n}"],meta[property="${n}"]`) || {}).content || '';
  return {
    title: document.title, description: meta('description') || meta('og:description'), themeColor: meta('theme-color'), ogImage: meta('og:image'),
    headlines: [...document.querySelectorAll('h1,h2')].map(h => h.innerText.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 8),
    canvas: getComputedStyle(document.body).backgroundColor,
    colors: top(colors, 10), backgrounds: top(bgs, 8), borders: top(borders, 5), fonts: top(fonts, 5), fontsLoaded: [...new Set(loaded)].slice(0, 12),
    sizes: top(sizes, 8), radii: top(radii, 6), shadows: top(shadows, 4), durations: top(durations, 6), easings: top(easings, 5), cssVars: vars,
  };
}

(async () => {
  const b = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] }), p = await b.newPage();
  const data = {};
  for (const scheme of ['light', 'dark']) {
    await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: 'no-preference' }]);
    await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    try { await p.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }); } catch (e) { console.log(`load warning (${scheme}): ${e.message}`); }
    await new Promise(r => setTimeout(r, 1500));
    await p.screenshot({ path: path.join(out, `site-${scheme}.png`) });
    if (scheme === 'light') await p.screenshot({ path: path.join(out, 'site-full.png'), fullPage: true, captureBeyondViewport: true }).catch(() => {});
    data[scheme] = await p.evaluate(extract);
  }
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }).catch(() => {});
  await p.screenshot({ path: path.join(out, 'site-mobile.png') });
  await b.close();

  const L = data.light, D = data.dark, same = L.canvas === D.canvas && (L.colors[0] || {}).v === (D.colors[0] || {}).v;
  const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const level = url.startsWith('file:') ? 'Evidence level **A** (computed styles of the prototype file' : 'Evidence level **B** (computed styles of the live site';
  fs.writeFileSync(path.join(out, 'tokens.json'), JSON.stringify({ url, date: today, ...data }, null, 2));
  const list = a => a.map(x => `\`${x.v}\` (${Math.round(x.c)})`).join(', ') || 'none found';
  const md = `# Tokens read from ${url}

${level}, ${today}). Counts in brackets: how often each value is used. Screenshots: site-light.png, site-dark.png, site-mobile.png, site-full.png.
Not a design system: the most used value is usually the base, rare values are often the accent. Confirm the accent by looking at the buttons in the screenshots.

- **Title / description:** ${L.title} / ${L.description || 'none'}
- **Headlines (voice):** ${L.headlines.map(h => `"${h}"`).join(' · ') || 'none'}
- **Canvas:** \`${L.canvas}\`${L.themeColor ? `, theme-color \`${L.themeColor}\`` : ''}
- **Dark mode:** ${same ? 'no change detected with prefers-color-scheme: dark' : `yes, canvas \`${D.canvas}\``}
- **Text colors:** ${list(L.colors)}
- **Backgrounds (by area):** ${list(L.backgrounds)}
- **Borders:** ${list(L.borders)}
- **Font stacks:** ${list(L.fonts)}
- **Fonts actually loaded:** ${L.fontsLoaded.join(', ') || 'none (system fonts)'}
- **Sizes / weights:** ${list(L.sizes)}
- **Radii:** ${list(L.radii)}
- **Shadows:** ${list(L.shadows)}
- **Motion, durations:** ${list(L.durations)}
- **Motion, easings:** ${list(L.easings)}
- **CSS variables on :root:** ${Object.keys(L.cssVars).length} (see tokens.json)

What this can't see: animations triggered by hover, scroll or clicks inside the product, and anything behind a login. Record a screen video of the product for those, or mark them C.
`;
  fs.writeFileSync(path.join(out, 'tokens.md'), md);
  console.log(`${out}/tokens.md\n${out}/tokens.json\nscreenshots: site-light.png site-dark.png site-mobile.png site-full.png`);
})();
