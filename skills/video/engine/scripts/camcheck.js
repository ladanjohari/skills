#!/usr/bin/env node
// Camera smoothness check for every cut: node camcheck.js <project>
//   maxV     fastest frame-to-frame camera speed (px per frame)
//   maxJump  largest change in speed between two frames; a spike means a kink
//   seamSame loop cuts only: camera at the last frame equals the first
const path = require('path');
const { loadPuppeteer, sceneUrl, requireScene, newPage } = require('./lib');
const dir = path.resolve(process.argv[2] || '.');
requireScene(dir);
const puppeteer = loadPuppeteer(dir);

(async () => {
  const b = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] }), p = await newPage(b);
  await p.setViewport({ width: 1920, height: 1920 });
  const open = async cut => { await p.goto(sceneUrl(dir, cut ? '?cut=' + encodeURIComponent(cut) : '')); await p.evaluate(() => window.ready); };
  await open();
  const names = await p.evaluate(() => window.CUT_NAMES || (typeof CUTS !== 'undefined' ? Object.keys(CUTS) : [null]));
  let bad = false;
  for (const cut of names) {
    await open(cut);
    const r = await p.evaluate(() => {
      const fps = window.FPS || 60; let prev = null, pv = 0, maxJ = 0, maxV = 0;
      for (let f = 0; f <= DURATION * fps; f++) {
        const c = camAt(f / fps);
        const v = prev ? Math.hypot((c.l - prev.l) * c.s, (c.u - prev.u) * c.s) + Math.abs(Math.log(c.s / prev.s)) * 1000 : 0;
        // a camera jump hidden inside a dip (fade to white and back) is a cut, not a kink: skip it
        const hidden = ((window.CUT && window.CUT.dips) || []).some(([d, h]) => Math.abs(f / fps - d) < h * .5 + 2 / fps);
        if (hidden) { pv = 0; prev = c; continue; }
        maxV = Math.max(maxV, v); if (prev) maxJ = Math.max(maxJ, Math.abs(v - pv)); pv = v; prev = c;
      }
      const a = camAt(0), z = camAt(DURATION);
      const same = Math.abs(a.l - z.l) < .01 && Math.abs(a.u - z.u) < .01 && Math.abs(a.s - z.s) < 1e-4;
      return { maxV: +maxV.toFixed(1), maxJump: +maxJ.toFixed(2), seamSame: same };
    });
    const loop = /loop/i.test(cut || '');
    const ok = r.maxJump < 5 && (!loop || r.seamSame);
    if (!ok) bad = true;
    console.log(`${ok ? 'ok  ' : 'FIX '} ${cut || 'main'}`, loop ? r : { maxV: r.maxV, maxJump: r.maxJump });
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
