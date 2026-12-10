# Camera

The scene has a fixed **stage** (the video frame) and a larger **world** (the desktop, phone or page). The camera is a transform on the world.

## Rules
1. **Keys, not frames.** Write camera keys `[t, focusX, focusY, scale]` in world pixels. Turn each key into a view rectangle clamped inside the world, then interpolate the rectangles (left and top linear, width geometric). Every in-between frame is inside the world, so no frame needs clamping and there are no kinks.
2. **Ease-in-out, 2.2 to 2.6 s** for a normal camera move. Shorter looks like a jump cut done badly; longer drags.
3. **Hold between moves, at least 1.5 s.** A move ends, the shot holds, then something else happens. *(Ladan, 4 Dec 2026: "the zoom in and zoom outs are not smooth")*
4. **Few moves.** At most 3 camera moves in a 30 s film: in to the product, and out at the end. Every other change of place is a fade or a dissolve, not a zoom across the screen. *(Apple, app previews: straightforward transitions such as dissolves and fades; HIG Motion: "Don't add motion for the sake of adding motion.")*
5. **Far apart: fade, don't travel.** Between two close shots far apart, dissolve from one to the other instead of zooming out and back in.
6. **Zoom limits.** Wide shot: the whole world fits. Close shot: the UI at no more than 1.5x its real size; closer shows soft, shimmering text. Apple's advice is to show the UI at its native resolution rather than zooming in. *(Apple, app previews)*
7. **Everything that moves runs on the film's clock, every frame.** A scroll or a reveal inside the prototype is set per frame from the time, never as a few steps on a timer (11 steps over 0.5 s plays at 20 fps and stutters). *(run A, 4 Dec 2026)*
8. **Render the final with `--supersample`.**
9. **Reframe, never crop.** A vertical cut gets its own camera keys on a 1080x1920 stage. Cropping a 16:9 render cuts off the subject.

## Check
Measure the camera every frame (the engine's `camcheck.js`). Per cut:
- `maxV`: the fastest frame-to-frame camera speed.
- `maxJump`: the largest change in speed between two frames. Under about 5 is smooth; a spike means a kink.
- `seamSame` (loop cuts): the camera at the last frame equals the first.
