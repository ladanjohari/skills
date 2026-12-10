# Video engine

The renderer for `/video`. Scripts in `scripts/`. Below, `<engine>` means this folder, `video/engine/` in the installed skill (for example `~/.claude/skills/video/engine`). Needs Node 18+ and ffmpeg.

## Setup, once per machine and folder
```bash
node <engine>/scripts/setup.js video
```
This installs a pinned puppeteer into `video/` (never into the skill folder), adds `node_modules/` and renders to `video/.gitignore`, and checks Node and ffmpeg. If it prints `FIX`, tell the user the exact fix it shows and stop.

## Commands
| Do | Command | Output |
|---|---|---|
| Study a product's site or a local prototype | `node <engine>/scripts/study.js <url or file> video/<product>` | `study/tokens.md`, light, dark, mobile and full-page screenshots |
| Start a scene | copy `scripts/scene.html` and `scripts/stage.js` into `video/<product>/` | a placeholder app with `social`, `loop` and `vertical` cuts |
| Film a prototype | copy the prototype, `scripts/film-scene.html` (as `scene.html`) and `scripts/stage.js` into `video/<product>/` | one `film` cut in the prototype's shape: the prototype plays unchanged under the camera, cursor and band captions |
| Stills | `node <engine>/scripts/render.js video/<product> --stills 0,3,6.5 --cut=film` | `storyboard/<cut>/t*.png` and `sheet.png` |
| Check the camera | `node <engine>/scripts/camcheck.js video/<product>` | `ok` or `FIX` per cut |
| Draft video | `node <engine>/scripts/render.js video/<product> --video --all --fps=15 --scale=0.5` | `render/*.mp4` and `*-sheet.png` |
| Final video | `node <engine>/scripts/render.js video/<product> --video --all --supersample` | the same, at 60 fps, drawn at 2x and scaled down so text stays steady while the camera zooms |

Rules for running them:
- **Video renders take minutes.** Run them in the background and wait to be notified. They print progress every 2 seconds of video.
- **Look at `sheet.png` and `*-sheet.png`** after every render. They are your eyes on the result.
- **A font warning means the video is wrong.** Load the font in `scene.html` (`@font-face` or a `<link>`), or use the closest free font and mark it C in `STYLE.md`.
- To look at one moment in a browser, open `scene.html?cut=social&t=6.5`.

## Building a scene with stage.js
Replace what's inside `#world` with the product and its surroundings: desktop, phone, browser window or terminal. Then edit `CUTS`. Each cut has `duration`, `size` (`[1920,1080]` or `[1080,1920]`), `camera: P => [[t, x, y, scale], ...]` and anything the `frame` function reads. `measure()` returns the positions the camera and cursor aim at. Helpers on `LM`:
- curves: `seg`, `inOut` (camera and big moves), `easeOut`, `smooth` (UI)
- `mix` for colors, `noise` for seeded randomness
- `track` to interpolate keys
- `cursor`, `pressed`, `captions`, `reveal` (enter from 95% plus a fade), `dip` (a cut's `dips: [[time, half]]` fades the stage to white and back; jump the camera at `time` with two keys 0.001 s apart, instead of zooming across the screen)
- `center` to measure an element

## Filming a prototype that already exists
The prototype plays in an iframe inside `#world`. `film-clock.js` takes over its clock (timers, `requestAnimationFrame`, `Date`, CSS transitions and animations), so every frame is exact. Set `FILM` (file name, and the size it was designed at), then per cut:
- `actions`: `{ at, click: '#sel' }`, `{ at, hover: '#sel' }` (turns on its CSS `:hover` too; `hover: null` clears it), `{ at, type: ['#sel', 'text'], cps: 12 }`, `{ at, key: 'Enter' }`, `{ at, run: "showState('B')" }`. These reach the prototype's own handlers, the way a person would.
- `await LM.rect('#sel')` in `measure` gives the camera and cursor positions inside the prototype. For something that appears later (a menu, a result), pass the time it is on screen: `await LM.rect('#row', 6.5)`. A box with no size stops the render with a message.
- `cursorOut` takes several fades, `[[6, 6.4], [11, 11.4]]`; the cursor comes back at its next key.
- Look at it with `render.js --stills`, not a plain browser: only the renderer installs the clock.
- Use the prototype's own states (its `go(step)`, its toggle, URL hash) through `run` when a click path is too long. Check the sheet after typing: a state change can reset a text field.

## Scene contract, for any other scene
`#stage` is screenshotted. `window.ready` is a promise. `window.setTime(t)` draws frame `t` with no real clock (it may return a promise). `window.DURATION` is the length. `window.CUT_NAMES` lists the cuts. `window.camAt(t)` returns `{l, u, s}` and is used by camcheck.
