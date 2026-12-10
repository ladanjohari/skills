// Runs inside a filmed prototype (an iframe in scene.html), before any of its own scripts.
// The renderer installs it in every child frame. It replaces the prototype's clock, so its timers,
// requestAnimationFrame, CSS transitions and animations move only when the scene says so.
// The scene talks to it with postMessage: init (actions), seek (t), rect (selector).
(function () {
  if (window === window.top || window.__filmClock) return;
  window.__filmClock = true;
  const realRaf = window.requestAnimationFrame.bind(window), realTimeout = window.setTimeout.bind(window);
  const tick = () => new Promise(r => realTimeout(r, 0)); // lets the page's own async events (hashchange, promises) run
  const epoch = Date.UTC(2026, 10, 24, 9, 41); // a fixed wall clock, so the prototype shows the same time every render
  let now = 0, seq = 0, timers = [], rafs = [], actions = [], seen = new Map();

  const ms = () => now * 1000;
  window.setTimeout = (fn, d = 0, ...a) => { const id = ++seq; timers.push({ id, due: now + Math.max(0, +d || 0) / 1000, fn, a }); return id; };
  window.setInterval = (fn, d = 0, ...a) => { const id = ++seq, every = Math.max(1, +d || 0) / 1000; timers.push({ id, due: now + every, every, fn, a }); return id; };
  window.clearTimeout = window.clearInterval = id => { timers = timers.filter(x => x.id !== id); };
  window.requestAnimationFrame = fn => { const id = ++seq; rafs.push({ id, fn }); return id; };
  window.cancelAnimationFrame = id => { rafs = rafs.filter(x => x.id !== id); };
  performance.now = ms;
  const RealDate = Date;
  window.Date = class extends RealDate { constructor(...a) { a.length ? super(...a) : super(epoch + ms()); } static now() { return epoch + ms(); } };

  const run = (fn, a = []) => { try { typeof fn === 'function' ? fn(...a) : (0, eval)(fn); } catch (e) { console.error('film: ' + e.message); } };

  // Pointer and keyboard events at an element's center, so the prototype's own handlers react as to a person.
  function click(sel) {
    const el = document.querySelector(sel);
    if (!el) return console.error(`film: no element "${sel}"`);
    const r = el.getBoundingClientRect(), o = { bubbles: true, cancelable: true, composed: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, view: window };
    el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new MouseEvent('mousedown', o));
    if (el.focus) el.focus();
    el.dispatchEvent(new PointerEvent('pointerup', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o));
  }
  /* Synthetic events never turn on CSS :hover, so every :hover rule gets a twin on .film-hover,
     set on the hovered element and its ancestors. { hover: null } clears it. */
  let hoverRules = false;
  function mirrorHover() {
    hoverRules = true;
    const walk = (list, sheet) => { for (const r of [...list]) {
      if (r.cssRules && !r.selectorText) walk(r.cssRules, r);
      else if (r.selectorText && r.selectorText.includes(':hover')) try { sheet.insertRule(r.cssText.replace(/:hover/g, '.film-hover'), sheet.cssRules.length); } catch {}
    } };
    for (const s of document.styleSheets) { try { walk(s.cssRules, s); } catch {} }
  }
  function hover(sel) {
    if (!hoverRules) mirrorHover();
    document.querySelectorAll('.film-hover').forEach(e => e.classList.remove('film-hover'));
    if (!sel) return;
    const el = document.querySelector(sel);
    if (!el) return console.error(`film: no element "${sel}"`);
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) e.classList.add('film-hover');
    const r = el.getBoundingClientRect(), o = { bubbles: true, composed: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, view: window };
    for (const t of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter', 'pointermove', 'mousemove']) el.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, { ...o, bubbles: !/enter/.test(t) }));
  }
  function typeChar(sel, ch) {
    const el = sel ? document.querySelector(sel) : document.activeElement;
    if (!el) return console.error(`film: no element "${sel}"`);
    const k = { key: ch, bubbles: true, cancelable: true };
    el.dispatchEvent(new KeyboardEvent('keydown', k));
    if ('value' in el) { el.value += ch; el.dispatchEvent(new InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' })); }
    el.dispatchEvent(new KeyboardEvent('keyup', k));
  }
  function key(sel, name) {
    const el = (sel && document.querySelector(sel)) || document.activeElement || document.body, k = { key: name, bubbles: true, cancelable: true };
    el.dispatchEvent(new KeyboardEvent('keydown', k)); el.dispatchEvent(new KeyboardEvent('keyup', k));
  }
  // {at, click} {at, hover} {at, type: [selector, text], cps} {at, key} {at, run: "js"}; typing becomes one event per character
  function expand(list) {
    const out = [];
    for (const a of list) {
      if (a.type) { const [sel, text] = a.type, step = 1 / (a.cps || 12); [...text].forEach((ch, i) => out.push({ at: a.at + i * step, fn: () => typeChar(i ? null : sel, ch), pre: i ? null : () => { const el = document.querySelector(sel); if (el) el.focus(); } })); }
      else if (a.click) out.push({ at: a.at, fn: () => click(a.click) });
      else if ('hover' in a) out.push({ at: a.at, fn: () => hover(a.hover) });
      else if (a.key) out.push({ at: a.at, fn: () => key(a.target, a.key) });
      else if (a.run) out.push({ at: a.at, fn: () => run(a.run) });
    }
    return out.sort((x, y) => x.at - y.at);
  }

  // Pause every animation the browser runs and set its time from the virtual clock.
  // finished animations that keep a fill (forwards/both) stay in getAnimations(); remember them so they never replay
  const finished = new WeakSet();
  function syncAnimations() {
    for (const an of document.getAnimations()) {
      if (finished.has(an)) continue;
      if (!seen.has(an)) { seen.set(an, now); an.pause(); }
      const el = (now - seen.get(an)) * 1000, end = an.effect ? an.effect.getComputedTiming().endTime : 0;
      if (Number.isFinite(end) && el >= end) { an.finish(); seen.delete(an); finished.add(an); } else an.currentTime = el;
    }
  }

  async function step(to) {
    for (;;) {
      const a = actions[0], t = timers.reduce((m, x) => (!m || x.due < m.due ? x : m), null);
      const next = [a && a.at <= to ? a.at : Infinity, t && t.due <= to ? t.due : Infinity];
      if (next[0] === Infinity && next[1] === Infinity) break;
      if (next[0] <= next[1]) { actions.shift(); now = Math.max(now, a.at); if (a.pre) a.pre(); run(a.fn); await tick(); }
      else { now = Math.max(now, t.due); if (t.every) t.due += t.every; else timers = timers.filter(x => x !== t); run(t.fn, t.a); }
      syncAnimations();
    }
    now = to;
    const due = rafs; rafs = [];
    due.forEach(r => run(r.fn, [ms()]));
    syncAnimations();
  }

  // Advance in 1/60 s steps so timers, frames and animations run in the same order as in real time.
  async function seek(t) {
    if (t < now - 1e-9) return false;
    while (now < t - 1e-9) await step(Math.min(t, now + 1 / 60));
    await step(t);
    return true;
  }

  // fonts the prototype names first that the browser can't find (it silently falls back)
  const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-\w+|-apple-system|BlinkMacSystemFont|emoji|math)$/i;
  function missingFonts() {
    const fams = new Set();
    document.querySelectorAll('body, body *').forEach(e => { const f = getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, ''); if (f && !GENERIC.test(f)) fams.add(f); });
    const c = document.createElement('canvas').getContext('2d'), s = 'mmmmmmmmmmlli 0123 Wg';
    const w = font => { c.font = `72px ${font}`; return c.measureText(s).width; };
    return [...fams].filter(f => w(`"${f}", monospace`) === w('monospace') && w(`"${f}", serif`) === w('serif'));
  }

  addEventListener('message', async e => {
    const m = e.data || {};
    if (!m.film) return;
    let reply = {};
    if (m.film === 'init') { actions = expand(m.actions || []); await document.fonts.ready; await seek(0); await document.fonts.ready; reply.fonts = missingFonts(); }
    if (m.film === 'seek') reply.ok = await seek(m.t);
    if (m.film === 'rect') { const el = document.querySelector(m.selector); reply.rect = el && el.getBoundingClientRect().toJSON(); if (!el) console.error(`film: no element "${m.selector}"`); }
    await new Promise(r => realRaf(() => realRaf(r)));
    e.source.postMessage({ filmReply: m.id, ...reply }, '*');
  });
})();
