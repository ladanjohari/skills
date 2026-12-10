# Cuts

The default is one cut, `film`, in the prototype's own shape: see [film.md](film.md). Make these only when the user asks for them.

One scene file, several cuts. Each cut is its own timeline over the same world, chosen with `?cut=<name>` in the browser and `--cut=<name>` in the renderer.

| Cut | Use | Size | Length | Rules |
|---|---|---|---|---|
| `loop` | Product page hero | 1920x1080 | 8 to 16 s | Silent, no captions, no title. Last frame equals frame 0. |
| `social` | Social feeds, landscape | 1920x1080 | 20 to 30 s | Captions burned in. The problem is visible in frame 0. Title at the end. |
| `vertical` | Vertical stories and short-video apps | 1080x1920 | 15 to 30 s | Same as social, own camera keys, captions inside the central 75% of the height, clear of the subject and the app's own buttons. |

## Story inside a social cut
A shape, not a law. Adjust timings to the product.
1. **Problem** (0 to about 25%): the pain, already on screen in frame 0.
2. **Turn** (to about 40%): the product appears.
3. **Demo** (to about 85%): the one moment from the brief, done once, clearly.
4. **Payoff**: the result held still, then name and one line.

## Why frame 0 matters
Feeds autoplay muted and many show frame 0 as the thumbnail. Never open on black, a logo or an empty screen.

## Loop seam
Everything periodic must divide the loop length: breathing dots, scrolling logs, spinners. A 16 s loop can use periods of 16/n seconds. Check that the first and last frames match by comparing them as stills.

## Platform specs
Check the platform's current upload specs before delivery; they change. As of late 2026, third-party guides list 16:9 and 9:16 for X; treat 1:1 as unconfirmed.
