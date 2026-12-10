// Prototype Video stage: time helpers, camera, cursor, captions and cuts for a deterministic scene.
// Every pixel is decided by t. The renderer calls window.setTime(t) once per frame.
(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  // progress of t through [a, b], 0..1
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  // big moves (camera, large slides): symmetric, starts and lands at rest
  const inOut = p => { p = clamp(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  // UI: ease-out, and a critically damped spring with no bounce
  const easeOut = p => 1 - Math.pow(1 - clamp(p), 3);
  const smooth = p => { p = clamp(p); const w = 8; return (1 - (1 + w * p) * Math.exp(-w * p)) / (1 - 9 * Math.exp(-8)); };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(p)))).join(',')})`; };
  // seeded noise: same t, same value, every render
  const noise = (seed, t) => { const x = Math.sin(seed * 127.1 + Math.floor(t) * 311.7) * 43758.5453; return x - Math.floor(x); };
  // step through keys [[t, ...values]] with an easing; returns the values at t
  function track(keys, t, ease = inOut) {
    if (t <= keys[0][0]) return keys[0].slice(1);
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], p = ease(seg(t, a[0], b[0]));
    return a.slice(1).map((v, k) => lerp(v, b[k + 1], p));
  }

  /* Camera: keys [t, focusX, focusY, scale] in world pixels. Each key becomes a view rectangle
     clamped inside the world; rectangles interpolate (left/top linear, width geometric), so every
     in-between frame is inside the world too. */
  function camera(keys, world, stage) {
    const rect = ([t, fx, fy, s]) => {
      const w = stage.w / s, h = stage.h / s;
      const l = w >= world.w ? (world.w - w) / 2 : clamp(fx - w / 2, 0, world.w - w);
      const u = h >= world.h ? (world.h - h) / 2 : clamp(fy - h / 2, 0, world.h - h);
      return { t, l, u, w };
    };
    const R = keys.map(rect);
    const at = t => {
      let i = 0; while (i < R.length - 2 && t > R[i + 1].t) i++;
      const a = R[i], b = R[i + 1] || a, p = inOut(seg(t, a.t, b.t));
      const w = Math.exp(lerp(Math.log(a.w), Math.log(b.w), p));
      return { l: lerp(a.l, b.l, p), u: lerp(a.u, b.u, p), s: stage.w / w };
    };
    const apply = (el, t) => { const c = at(t); el.style.transform = `translate(${-c.l * c.s}px, ${-c.u * c.s}px) scale(${c.s})`; return c; };
    return { at, apply };
  }

  /* Cursor drawn in the scene (headless browsers capture no pointer).
     keys [t, x, y] in world pixels; presses: times of clicks; out: [fadeStart, fadeEnd], or a list of them.
     After a fade the cursor comes back at the next key. */
  function cursor(el, keys, { presses = [], out = null } = {}) {
    return t => {
      if (!keys.length || t < keys[0][0]) { el.style.opacity = 0; return; }
      const [x, y] = track(keys, t);
      const press = presses.some(c => t >= c && t < c + .14) ? .86 : 1;
      const outs = !out ? [] : Array.isArray(out[0]) ? out : [out];
      const gone = outs.filter(([a]) => a <= t).pop(), back = gone && keys.find(k => k[0] > gone[1]);
      const fade = !gone ? 1 : back && t >= back[0] ? seg(t, back[0], back[0] + .3) : 1 - seg(t, gone[0], gone[1]);
      const o = Math.min(seg(t, keys[0][0], keys[0][0] + .3), fade);
      el.style.opacity = o;
      el.style.transform = `translate(${x - 2}px, ${y - 2}px) scale(${press})`;
    };
  }
  const pressed = (presses, t) => presses.some(c => t >= c && t < c + .14);

  /* Dips: list [time, half]. The stage fades to the overlay's color and back, peaking at `time`;
     jump the camera at that time (two keys a millisecond apart) so the move happens unseen. */
  const dip = (el, list = []) => t => { el.style.opacity = Math.max(0, ...list.map(([c, h]) => 1 - Math.abs(t - c) / h)); };

  /* Captions: list [start, end, text]. A caption starting at 0 is fully visible on frame 0. */
  function captions(container, list) {
    const els = list.map(([, , text]) => { const e = document.createElement('div'); e.className = 'cap'; e.textContent = text; container.appendChild(e); return e; });
    // one line is the rule: a caption that wraps is too long for its width, so say so in the render log
    document.fonts.ready.then(() => els.forEach(e => {
      if (e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).fontSize) * 2.2)
        console.error(`film: caption wraps to two lines, rewrite it shorter: "${e.textContent}"`);
    }));
    return t => list.forEach(([a, b], i) => {
      const fi = a === 0 ? 1 : easeOut(seg(t, a, a + .35)), o = Math.min(fi, 1 - seg(t, b - .25, b));
      els[i].style.opacity = o;
      els[i].style.transform = `translateY(${a === 0 ? 0 : lerp(14, 0, easeOut(seg(t, a, a + .5)))}px)`;
    });
  }

  /* Enter from 95% + fade, on a spring. */
  function reveal(el, t, at, dur = .6, dy = 18) {
    const p = smooth(seg(t, at, at + dur));
    el.style.opacity = p;
    el.style.transform = `translateY(${lerp(dy, 0, p)}px) scale(${lerp(.95, 1, p)})`;
    return p;
  }

  /* start({ cuts, measure, frame }):
     cuts: { name: { duration, size: [w, h], camera: P => keys, ... } }, first one is the default.
     measure(): returns positions P (world pixels) of things the camera and cursor aim at.
     frame(t, cut, P): draws everything that is not the camera. */
  /* Filming a prototype that already exists: it plays in an iframe inside #world, on a clock the scene drives.
     film: { src: 'prototype.html', size: [1440, 900] }; each cut lists actions:
     [{ at: 1.2, click: '#icon' }, { at: 3, type: ['#q', 'a half-remembered idea'], cps: 12 }, { at: 6, key: 'Enter' }, { at: 8, run: "location.hash = '#B'" }].
     The renderer installs film-clock.js in the iframe; open such a scene through render.js, not a plain browser. */
  let filmFrame = null, filmActions = [], filmId = 0;
  const ask = msg => new Promise((res, rej) => {
    const id = ++filmId, to = setTimeout(() => rej(new Error('film: the prototype did not answer. Render with render.js, which installs film-clock.js.')), 15000);
    addEventListener('message', function h(e) { if (e.data && e.data.filmReply === id) { removeEventListener('message', h); clearTimeout(to); res(e.data); } });
    filmFrame.contentWindow.postMessage({ ...msg, id }, '*');
  });
  let filmSrc = null, filmFonts = [];
  // A real reload every time: a src with a #hash (index.html?bare#prototype) only scrolls when set again,
  // so a rewind would keep the later state. Going through about:blank forces a new document (and works on file://).
  const loadFilm = () => new Promise(res => {
    if (!filmFrame.dataset.loaded) { filmFrame.dataset.loaded = '1'; filmFrame.onload = res; filmFrame.src = filmSrc; return; }
    filmFrame.onload = () => { filmFrame.onload = res; filmFrame.src = filmSrc; };
    filmFrame.src = 'about:blank';
  }).then(() => ask({ film: 'init', actions: filmActions })).then(r => { filmFonts = r.fonts || []; });
  const seekFilm = async t => { if (!(await ask({ film: 'seek', t })).ok) { await loadFilm(); await ask({ film: 'seek', t }); } };
  /* an element's box inside the prototype, in world pixels. Pass t for things that appear later (a menu, a
     result): the prototype plays to t, with the cut's actions, and the box is measured there. */
  const rect = async (sel, t) => {
    if (t !== undefined) await seekFilm(t);
    const { rect: r } = await ask({ film: 'rect', selector: sel });
    if (!r || !r.width || !r.height) throw new Error(`film: "${sel}" has no size${t !== undefined ? ` at t=${t}` : ''}. Measure it at a time when it is on screen: LM.rect(sel, t).`);
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height };
  };

  function start({ cuts, measure = () => ({}), frame, film = null }) {
    const names = Object.keys(cuts);
    const name = new URLSearchParams(location.search).get('cut') || names[0];
    const cut = cuts[name];
    if (!cut) throw new Error(`unknown cut "${name}", have: ${names.join(', ')}`);
    cut.name = name;
    const [sw, sh] = cut.size || [1920, 1080];
    const stage = document.getElementById('stage'), world = document.getElementById('world');
    stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
    // caption text size, by where the cut is watched: a feed on a phone (social) 5.6% of the height,
    // vertical 3.4%, anything watched on a laptop (the project page film) 4%; a cut can set capSize itself
    const capSize = cut.capSize || (sh > sw ? .034 : name === 'social' ? .056 : .04);
    stage.style.setProperty('--cap', Math.round(sh * capSize) + 'px');
    document.body.dataset.cut = name;
    window.CUT_NAMES = names; window.CUT = cut;
    window.DURATION = cut.duration; window.FPS = cut.fps || 60; window.STAGE = { w: sw, h: sh };
    let cam, P;
    window.setTime = film
      ? async t => { await seekFilm(t); cam.apply(world, t); frame(t, cut, P); }
      : t => { cam.apply(world, t); frame(t, cut, P); };
    window.camAt = t => cam.at(t);
    window.ready = (async () => {
      await document.fonts.ready;
      await Promise.all([...stage.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      world.style.transform = 'none';
      if (film) {
        const [fw, fh] = film.size || [1440, 900];
        world.style.width = fw + 'px'; world.style.height = fh + 'px';
        filmFrame = document.createElement('iframe');
        filmFrame.style.cssText = `position:absolute;left:0;top:0;width:${fw}px;height:${fh}px;border:0;display:block`;
        world.prepend(filmFrame);
        filmActions = cut.actions || []; filmSrc = film.src;
        await loadFilm();
      }
      P = (await measure(cut)) || {};
      const W = { w: world.offsetWidth, h: world.offsetHeight };
      cam = camera(cut.camera ? cut.camera(P) : [[0, W.w / 2, W.h / 2, sw / W.w], [cut.duration, W.w / 2, W.h / 2, sw / W.w]], W, { w: sw, h: sh });
      if (cut.setup) cut.setup(P);
      await setTime(0);
      // web fonts start loading only once text uses them, so wait again after the first frame
      await document.fonts.ready;
      window.FONT_WARNINGS = [...new Set([...missingFonts(stage), ...filmFonts])];
      await setTime(0);
      return true;
    })();
  }

  /* Fonts named first in any font-family stack that the browser can't find (it silently falls back).
     Test: text in "Font, monospace" and "Font, serif" measures the same as the bare fallbacks. */
  const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-\w+|-apple-system|BlinkMacSystemFont|emoji|math)$/i;
  function missingFonts(root) {
    const fams = new Set();
    [root, ...root.querySelectorAll('*')].forEach(e => { const f = getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, ''); if (f && !GENERIC.test(f)) fams.add(f); });
    const c = document.createElement('canvas').getContext('2d'), s = 'mmmmmmmmmmlli 0123 Wg';
    const w = font => { c.font = `72px ${font}`; return c.measureText(s).width; };
    return [...fams].filter(f => w(`"${f}", monospace`) === w('monospace') && w(`"${f}", serif`) === w('serif'));
  }

  // center of an element in world pixels (call inside measure, while the world is untransformed)
  const center = (el, world = document.getElementById('world')) => {
    const W = world.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - W.left + r.width / 2, y: r.top - W.top + r.height / 2, w: r.width, h: r.height };
  };

  window.LM = { clamp, lerp, seg, inOut, easeOut, smooth, mix, noise, track, camera, cursor, pressed, dip, captions, reveal, start, center, rect };
})();
