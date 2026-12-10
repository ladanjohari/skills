#!/usr/bin/env node
// Renders a project's scene.html frame by frame via window.setTime(t), then ffmpeg makes the MP4.
//   node render.js <project> --stills 1.5,6,9 [--cut=social]   -> storyboard/<cut>/tNN.N.png + sheet.png
//   node render.js <project> --video [--fps=60] [--scale=1] [--supersample] [--cut=social | --all]
//        -> render/<project>-<cut>.mp4 + render/<project>-<cut>-sheet.png (one frame per second, for checking)
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path');
const { loadPuppeteer, sceneUrl, requireScene, opt, newPage } = require('./lib');

const args = process.argv.slice(2);
const dir = path.resolve(args[0] || '.');
const mode = args.includes('--stills') ? 'stills' : args.includes('--video') ? 'video' : null;
if (!mode) { console.error('usage: node render.js <project> --stills 1,4.5,9 | --video [--fps=60] [--scale=1] [--cut=name | --all]'); process.exit(1); }
requireScene(dir);
const puppeteer = loadPuppeteer(dir);
// files carry the product's name: proto/<project>/video names them after <project>
const filmName = d => path.basename(d) === 'video' ? path.basename(path.dirname(d)) : path.basename(d);
const ff = cmd => execSync(`ffmpeg -y -loglevel error ${cmd}`);
try { execSync('ffmpeg -version', { stdio: 'ignore' }); } catch { console.error('ffmpeg not found. Run setup.js for install hints.'); process.exit(1); }

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await newPage(browser);
  page.on('pageerror', e => console.log('pageerror:', e.message));
  page.on('console', m => { if (m.type() === 'error' && /^film:/.test(m.text())) console.log(m.text()); });
  const scale = +(opt(args, 'scale') || 1), fps = +(opt(args, 'fps') || 60);
  // --supersample draws every frame at 2x and scales it down, so text doesn't shimmer during a zoom
  const ss = args.includes('--supersample') ? 2 : 1;
  const load = async cut => {
    await page.setViewport({ width: 1920, height: 1920, deviceScaleFactor: scale * ss });
    await page.goto(sceneUrl(dir, cut ? '?cut=' + encodeURIComponent(cut) : ''));
    await page.evaluate(() => window.ready);
    return page.evaluate(() => ({
      name: (window.CUT && window.CUT.name) || new URLSearchParams(location.search).get('cut') || 'main',
      names: window.CUT_NAMES || (typeof CUTS !== 'undefined' ? Object.keys(CUTS) : []),
      dur: window.DURATION, fonts: window.FONT_WARNINGS || [] }));
  };
  const first = await load(opt(args, 'cut'));
  first.fonts.forEach(f => console.log(`WARNING font "${f}" is not available, the render uses a fallback. Load it with @font-face or a <link> in scene.html.`));
  const cuts = args.includes('--all') && first.names.length ? first.names : [first.name];

  for (const cut of cuts) {
    const info = cuts.length === 1 ? first : await load(cut);
    const stage = await page.$('#stage');
    if (mode === 'stills') {
      const out = path.join(dir, 'storyboard', info.name); fs.mkdirSync(out, { recursive: true });
      const times = (args[args.indexOf('--stills') + 1] || '0').split(',').map(Number);
      const name = s => `t${s.toFixed(Math.round(s * 10) === s * 10 ? 1 : 2).padStart(4, '0')}.png`;
      for (const s of times) {
        await page.evaluate(t => setTime(t), s);
        await stage.screenshot({ path: path.join(out, name(s)) });
      }
      // one image the agent can look at to judge the whole storyboard: every still in the folder, in time order
      const all = fs.readdirSync(out).filter(f => /^t[\d.]+\.png$/.test(f)).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)));
      const tmp = fs.mkdtempSync(path.join(out, '.sheet-'));
      all.forEach((f, k) => fs.copyFileSync(path.join(out, f), path.join(tmp, `${String(k).padStart(3, '0')}.png`)));
      const cols = Math.min(all.length, 4), rows = Math.ceil(all.length / cols);
      ff(`-i "${path.join(tmp, '%03d.png')}" -vf "scale=640:-1,tile=${cols}x${rows}:padding=8:color=black" -frames:v 1 "${path.join(out, 'sheet.png')}"`);
      fs.rmSync(tmp, { recursive: true, force: true });
      console.log(`${info.name}: ${times.length} stills, sheet.png shows all ${all.length} -> ${out}`);
    } else {
      const frames = path.join(dir, 'render', 'frames-' + info.name);
      fs.rmSync(frames, { recursive: true, force: true }); fs.mkdirSync(frames, { recursive: true });
      const n = Math.round(info.dur * fps), t0 = Date.now();
      for (let f = 0; f < n; f++) {
        await page.evaluate(t => setTime(t), f / fps);
        await stage.screenshot({ path: path.join(frames, `${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92, optimizeForSpeed: true });
        if (f && f % (fps * 2) === 0) console.log(`${info.name}: frame ${f}/${n}, about ${Math.ceil((Date.now() - t0) / f * (n - f) / 1000)} s left`);
      }
      const base = path.join(dir, 'render', `${filmName(dir)}-${info.name}`);
      ff(`-framerate ${fps} -i "${path.join(frames, '%05d.jpg')}" -vf scale=iw/${ss}:ih/${ss}:flags=lanczos:in_range=pc:out_range=tv -c:v libx264 -crf 18 -pix_fmt yuv420p -color_range tv -movflags +faststart "${base}.mp4"`);
      const cols = 6, rows = Math.ceil(info.dur / cols);
      ff(`-i "${base}.mp4" -vf "fps=1,scale=480:-1,tile=${cols}x${rows}:padding=6:color=black" -frames:v 1 "${base}-sheet.png"`);
      fs.rmSync(frames, { recursive: true, force: true });
      console.log(`${base}.mp4\n${base}-sheet.png (one frame per second)`);
    }
  }
  await browser.close();
})();
