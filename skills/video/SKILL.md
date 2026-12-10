---
name: video
description: Demo video step of the rapid UI prototyping set. Use when the user wants a 30-second demo video, prototype video or pitch video of a UI prototype - it names the problem in the first caption, then demonstrates the prototype, filmed from the picked alternative in proto/<project>/index.html by running the video method in this folder with the brief already filled in. Triggers - /video, "make the demo video", "30 second video of the prototype", "film the prototype". Needs Node 18 and ffmpeg to render.
---

# /video (v0.4, 5 Dec 2026, review 29 Jan 2027)

A 30 s video that names the problem and demonstrates the prototype. *(brief; changed by Ladan, 4 Dec 2026)*

Sources: *(brief)* Ladan's brief, 30 Nov 2026. *(Claude, approved by Ladan)* written by Claude, approved by Ladan on 6 Dec 2026.

## The method and the renderer live in this folder
- `method/METHOD.md`: the steps, the film's shape, motion and camera rules. Read it and follow it step by step; its `references/` and `templates/` sit next to it.
- `engine/ENGINE.md`: the renderer (headless Chrome and ffmpeg). In its commands, `<engine>` is this folder's `engine/`, for example `~/.claude/skills/video/engine`.
They were two separate skills, `prototype-video` and `prototype-video-engine`, until 2 Dec 2026. *(Ladan, 2 Dec 2026: install exactly the commands you see)*

## What this command adds
- **Folder:** `proto/<project>/video/` (instead of `video/<product>/`), so everything for the project stays together. *(Claude, approved by Ladan)*
- **Brief already filled:** build the method's `BRIEF.md` from `proto/<project>/BRIEF.md` (the assumptions and the pick). Don't ask; mark anything missing `GUESS`. *(Claude, approved by Ladan)*
- **Length and shape:** 30 s, only the product in use. The first caption names the problem in words; nothing is staged around or behind the prototype (no windows or tools opening in the background, no "today" montage). Then the prototype solves it in the main scenario. *(Ladan, 4 Dec 2026: "whatever is going on in the background it shouldn't be shown for videos, it is distracting and confusing"; replaces the 30 Nov brief's "shown, not told" opening)*
- **Style:** the prototype itself (level A: its `:root` tokens) and `PLATFORM.md` if it exists. Skip the method's style study; it only finds the same values. *(Claude; test run 3 Dec 2026)*
- **Cross-platform:** if the brief has a hand-off between devices, the film shows that moment: the task starts on one device and continues on the next. *(brief)*
- **The beats are the prototype's steps.** Film `index.html?bare&v=<pick>` and drive it with its own `go(step)` and real clicks (`run` and `click` actions), so the hand-off in the film is the one the prototype really does. *(test run 30 Nov)*
- **One folder.** `proto/<project>/video/` is both the setup folder (`node <engine>/scripts/setup.js proto/<project>/video`) and the film folder: copy the prototype in as `prototype.html` and film `prototype.html?bare&v=<pick>`. *(test run 3 Dec 2026)*
- **No stops.** Once `/video` is typed, run straight through to the final film: no approval of stills, storyboard or draft. Those are your own checks. The only question is the one at the end. *(Ladan, 9 Dec 2026: "if they type the command it should give them the video")*
- **Stills before the render, always.** Even when the user asks for the full render straight away, render about 8 stills and look at the sheet first: it costs a minute and catches font fallbacks and bad framing. *(test run 30 Nov: caught a missing font)*
- **Smooth and calm.** Follow `method/references/camera.md`: at most 3 camera moves, holds of 1.5 s or more, close shots no more than 1.5x, fades instead of long zooms, everything on the film's clock, and the final rendered with `--supersample`. Check the draft yourself before the final. *(Ladan, 4 Dec 2026: "the zoom in and zoom outs are not smooth"; Apple, app previews and HIG Motion)*
- **One video, opened once.** The draft and the final share one file name in `render/`, so the final replaces the draft. When it's done, move the final to `deliver/`, delete everything else that ends in `.mp4`, and show or open only that one file, once. *(Ladan, 4 Dec 2026: "it opens 2 times with 2 sizes, it is annoying and misleading")*
- **Film it as it is:** the prototype is the footage; don't rebuild it. *(method step 4)*

## Done when
- About 8 stills were reviewed before the full render.
- The film is about 30 s, and the opening shows the problem before the prototype solves it.
- If the brief has a hand-off between devices, the film shows it.
- It was filmed from the prototype's own steps, not rebuilt.
*(Claude, gathered from this file's own rules; approved by Ladan, 6 Dec 2026)*

## End, every time
Run `open` on the one video in `deliver/` yourself, once, so it plays for the user. Then show `deliver/preview.png` and say "Opened" with the path. Never open a second file. *(Ladan, 6 Dec 2026: "where can i see it?", asked 4 times in round 2)* Then always finish with exactly this, so nobody is left wondering what to do:
`Done: the 30 s video.` Then ask once, with one AskUserQuestion, what's next: "Make a page" (`/page`: a short page to share it), and "Stop here" (what is made so far is complete). Start a next command only when the user picks it or types it; a vague reply like "go ahead" or "ok" is not a pick, so ask again. Each command works on its own: someone may only need this step. *(Ladan, 9 Dec 2026: "maybe someone just need a prototype and doesnt need the rest")*
