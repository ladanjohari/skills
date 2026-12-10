# Style study with little information

Most of the time you won't have the product's code or design files. Work from the best evidence you can get, and say how good it is.

## Evidence levels
| Level | Source | What you can take from it |
|---|---|---|
| **A** | Source code, design files, a brand guide from the owner, a working prototype of the product | Exact values |
| **B** | The live product: website, web app, App Store / Play listing, the running app | Values read from CSS (devtools, computed styles), measured screenshots, timings measured by stepping a screen recording |
| **C** | Images or video only: press kit, launch posts, someone else's screenshots | Colors sampled from pixels, the nearest font by eye, timings guessed |

Write the level next to every value in `STYLE.md`. A value with no level is a C.

## Fastest start
With the engine (`../../engine`): `node <engine>/scripts/study.js <url> video/<product>`. It saves screenshots (light, dark, mobile, full page) and `study/tokens.md`: ranked colors, fonts actually loaded, sizes, radii, shadows and motion timings, all level B. Then look at the screenshots to pick the accent and check what the numbers mean.

## Where to look, in order
1. Anything the owner gave you, or the prototype itself (level A). For a prototype, the platform it lives in (macOS, iOS, a named web product) is the style: study the platform, not a website it doesn't have yet.
2. The product's website: open it, read `:root` CSS variables, computed colors, font families, border radius, transition durations. Screenshot hero, a core screen, and a button in its hover and pressed states.
3. The product itself, if you can use it: record a 30 s screen video of the core action and step it frame by frame for timings.
4. Store listings and the press kit: screenshots and icon.
5. Their own past videos and launch posts: how they already talk and move.
6. The platform's current design guidelines (see [realism.md](realism.md)): these fill the gaps the product leaves.

## What to record
- Tokens: canvas, text, accent, state colors (success, warning, error), type, radius, material (flat, shadow, glass), spacing feel.
- Motion character: three words from what the UI already does (for example "calm, quick, springy"). Read it from their real transitions, not from adjectives on their website.
- Voice: from their own headlines. Sentence or title case, how long, how much hype.
- The one moment: the single action that shows why the product exists.

## When you have almost nothing
Use neutral fallbacks and say so:
- Type: the platform's system font.
- Color: their logo's main color as the accent, everything else neutral gray.
- Motion: ease-out 200 to 300 ms for UI, no bounce.
- Mark all of these C and list them as questions. The storyboard can still be made: guesses are visible and cheap to change before the lock.

## Client questions
End `STYLE.md` with a short numbered list: contradictions you found (two sources disagree) and the C-level values that matter most. Don't stop to ask them: pick the safer value, mark it `GUESS`, and name it in one line when the video is done.
