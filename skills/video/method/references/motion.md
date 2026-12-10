# Motion grammar

Style-neutral defaults. The product's `STYLE.md` overrides any of them.

- **Every pixel from `t`.** No CSS animations, transitions, timers or `Date.now()`. Randomness only from a seeded function of `t`.
- **Two kinds of curves.** UI elements (buttons, popovers, cards) use ease-out or a critically damped spring. Big moves (camera, large slides) use symmetric ease-in-out so they start and land at rest.
- **Nothing appears from nothing.** Enter from about 95% scale plus fade. Exit faster than enter.
- **Groups stagger** 30 to 80 ms per item.
- **Video is watched, not clicked.** In a scene you build, UI timings under 300 ms may be stretched to about 0.6 s so they read on video; keep the ratio between fast and slow moves. A filmed prototype keeps its own timings.
- **One thing moves at a time.** The camera settles before the cursor acts; the cursor arrives before the UI responds. Overlapping moves are what makes a video feel "off".
- **Bounce only if the product bounces.** Check their real UI first.
- **Captions:** see [film.md](film.md).
