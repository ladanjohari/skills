#!/usr/bin/env node
// Renders the prototype's drawing of a host at the real host's size, so hostmatch.py can compare them point for point.
// Usage: node render-ours.js <page url or file> <real-folder> <out-folder> [--device '#mac'] [--eval "go(0)"]
//   The device element is zoomed so its width equals the real screen width from <real-folder>/frames.json.
//   Inside it, mark each host part with data-host="<name as the real host reports it>" (Apple, File, Battery, Clock)
//   and the bar itself with data-host-bar. The product's own parts carry no data-host: they are not compared.
// Needs puppeteer: run the video engine's setup once in proto/<project>/video, or have puppeteer installed nearby.
const fs = require('fs'), path = require('path'), { createRequire } = require('module'), { pathToFileURL } = require('url');
const [src, realDir, outDir] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const opt = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
if (!src || !realDir || !outDir) { console.error('usage: node render-ours.js <page> <real-folder> <out-folder> [--device sel] [--eval js]'); process.exit(1); }
let puppeteer;
for (const from of [process.cwd(), path.dirname(path.resolve(src)), path.join(path.dirname(path.resolve(src)), 'video')]) {
  try { puppeteer = createRequire(path.join(from, 'noop.js'))('puppeteer'); break; } catch {}
}
if (!puppeteer) { console.error('puppeteer not found. Run once: node <video skill>/engine/scripts/setup.js proto/<project>/video'); process.exit(1); }
const real = JSON.parse(fs.readFileSync(path.join(realDir, 'frames.json'), 'utf8'));
const W = real.screen.w, H = Math.round(real.bar.h + 6), S = real.scale || 2, device = opt('device') || '#mac';
const url = /^https?:|^file:/.test(src) ? src : pathToFileURL(path.resolve(src.split('#')[0])).href + (src.includes('#') ? '#' + src.split('#')[1] : '');
(async () => {
  const b = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: W + 400, height: 1400, deviceScaleFactor: S });
  await p.goto(url, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 400));
  if (opt('eval')) await p.evaluate(opt('eval'));
  const r = await p.evaluate((device, W) => {
    const d = document.querySelector(device);
    if (!d) return { error: `no ${device}` };
    // undo any fit-to-window scaling on the way up, then size the device to the real screen
    for (let e = d.parentElement; e; e = e.parentElement) { e.style.zoom = 1; e.style.transform = 'none'; }
    d.style.zoom = 1; d.style.marginLeft = '0px';
    const z = W / d.getBoundingClientRect().width; d.style.zoom = z;
    window.scrollTo(0, 0);
    const D = d.getBoundingClientRect();
    // with CSS zoom, rects come back in zoomed pixels: after sizing the device to W, they are the real host's points
    const box = el => { const q = el.getBoundingClientRect(); return { x: q.left - D.left, y: q.top - D.top, w: q.width, h: q.height }; };
    const pt = q => ({ x: Math.round(q.x), y: Math.round(q.y), w: Math.round(q.w), h: Math.round(q.h) });
    const bar = d.querySelector('[data-host-bar]');
    const items = [...d.querySelectorAll('[data-host]')].map(e => ({ name: e.dataset.host, side: e.closest('[data-host-side]')?.dataset.hostSide || '', ...pt(box(e)) }));
    return { D: { x: D.left + scrollX, y: D.top + scrollY }, bar: bar ? pt(box(bar)) : null, items };
  }, device, W);
  if (r.error) { console.error(r.error); process.exit(1); }
  fs.mkdirSync(outDir, { recursive: true });
  await p.screenshot({ path: path.join(outDir, 'ours.png'), clip: { x: r.D.x, y: r.D.y, width: W, height: H } });
  const frames = { host: real.host + ' (ours)', captured: new Date().toISOString().slice(0, 10), screen: { w: W }, bar: { w: r.bar ? r.bar.w : W, h: r.bar ? r.bar.h : 0 }, scale: S, items: r.items.sort((a, c) => a.x - c.x) };
  fs.writeFileSync(path.join(outDir, 'frames.json'), JSON.stringify(frames, null, 1));
  console.log(`ok  ${outDir}/ours.png and frames.json: bar ${frames.bar.w} x ${frames.bar.h} pt, ${frames.items.length} host items`);
  await b.close();
})();
