# Known bugs

Check each one before delivery. Add new ones at the end.

1. **Fonts.** Await `document.fonts.ready` before frame 0, and again after it (web fonts load only once text uses them). A font the browser can't find falls back silently: check that every product font actually loaded.
2. **Images.** Await every image the scene uses.
3. **Viewport.** The stage has a fixed pixel size. Nothing may depend on the browser window size.
4. **Counters and clocks.** Derive from `t` and round, or digits jitter between frames.
5. **backdrop-filter** blurs only what is inside the stage behind it. Over a transparent page it blurs nothing.
6. **Cursor.** Headless browsers capture no OS pointer. Draw the cursor in the scene.
7. **Crop.** Never crop a 16:9 render to 9:16. Make a vertical cut with its own camera.
8. **Black strips.** A zoomed camera outside the world shows the page behind it. Clamp camera keys as view rectangles (see camera.md).
9. **See-through dimming.** Opacity on a window shows what is behind it. Dim with a layer above it.
10. **Parallel renders.** Two cuts rendering at once need separate frame folders. The renderer uses `render/frames-<cut>/`.
11. **Loop seam.** A period that does not divide the loop length makes the loop jump. Check first and last frames.
12. **Frame 0** shows nothing useful. Feeds use it as the thumbnail: it needs the starting state and the name caption.
13. **innerHTML every frame** is slow. Write only when the content changes.
14. **Long renders time out.** A 30 s video at 60 fps is 1800 frames. Run it in the background.
15. **Windows paths.** Build file URLs with `pathToFileURL`, not `'file://' + path`.
16. **UI that hides when idle** (video player controls, toolbars) disappears in a filmed prototype too. Keep it with `hover` actions while it matters.
17. **Finished animations flicker.** An animation that ends with `forwards` or `both` stays in `getAnimations()`; the film clock used to restart it every frame. Fixed in `film-clock.js` (finished animations are skipped). *(test run, 8 Dec 2026)*
