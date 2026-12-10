# Prototype Video

A short video that clearly shows what was built from the idea and how the prototype works, made the same way every time. This file is the method, used by `/video`. It works with any renderer that draws each frame as a function of time: the [engine](../engine/ENGINE.md) next to it, or Remotion, or another.

## Two layers
1. **Method** (this file): steps, the film's shape, motion and camera rules, known bugs. It contains no colors, fonts or easings of any product.
2. **Product style** (`STYLE.md` in the project folder): studied from the product, never invented. When the two disagree, the product wins.

## Project folder
One folder per product, for example `video/<product>/`. Every step ends in a file there:
```
BRIEF.md  STYLE.md  STORYBOARD.md  study/  scene  storyboard/  render/  deliver/
```

## Steps
Do not start a step before the previous step's file exists.

1. **Brief** -> `BRIEF.md` from [templates/BRIEF.md](templates/BRIEF.md). If the video is for a prototype made with /prototype, read `proto/<project>/BRIEF.md` first (the sentence, personas, scenario, decisions, must-haves) and fill the brief from it. Ask the user only what is still missing, in one message. Anything they don't know: write your best guess and mark it `GUESS`.
2. **Style study** -> `STYLE.md` from [templates/STYLE.md](templates/STYLE.md), screenshots in `study/`. Follow [references/intake.md](references/intake.md). Every value gets an evidence level (A, B or C). Contradictions and C values become questions. Do not resolve them yourself. A prototype is level A for its own UI; the platform it lives in (macOS, iOS, a named web product) gives the rest.
3. **Storyboard** -> `STORYBOARD.md` from [templates/STORYBOARD.md](templates/STORYBOARD.md), plus about 8 stills for the film, rendered from the real scene (not drawn). Build the scene only as far as the stills need. Look at the stills yourself and fix what's wrong before building on. Don't stop to ask: the user typed the command to get a video. *(Ladan, 9 Dec 2026: "if they type the command it should give them the video")*
4. **Build** the scene. If a working prototype exists, film it as it is: don't rebuild it (engine: `film-scene.html`). Build only what the prototype can't show. The film's shape and beats: [references/film.md](references/film.md). Rules: [references/motion.md](references/motion.md), [references/camera.md](references/camera.md), [references/realism.md](references/realism.md). Other cuts only when asked: [references/cuts.md](references/cuts.md).
5. **Render** stills first, then a draft video at 15 fps and half size. The draft is your own check, not a question: look at it, fix what's wrong, then render the final at 60 fps without asking. *(Ladan, 9 Dec 2026)* Renders take minutes: run them in the background, not in a command that can time out.
6. **Check.** You can't watch a video, so check what you can see: a contact sheet of one frame per second, stills on both sides of every scene change, the first and last frame of a loop. Go through [references/known-bugs.md](references/known-bugs.md) and `STYLE.md`. Motion problems only show in playback, so when the final opens, say in one line what to watch for; any change comes through the question at the end.
7. **Finish** -> `deliver/` per [references/deliver.md](references/deliver.md). The job is done when the video clearly shows what was built from the idea and how it works. Where it goes (social media, a person, a website, only the user) is the user's call.

## Rounds
One storyboard round, one revision round. A third round is a new job. Before each round, write down who sees it and when.

## Products you don't own
Never commit someone else's copyrighted assets (fonts, wallpapers, photos) to a public repo. See [references/deliver.md](references/deliver.md).
