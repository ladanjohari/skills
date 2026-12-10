---
name: prototype
description: First step of the rapid UI prototyping set. From one prompt to 3 different high-fidelity, interactive web prototypes behind a picker, with no questions up front. Simple and generic in look unless the prompt names a platform (macOS, an iPhone app, a web product by name); then it researches that platform's design rules itself and builds inside it. Captures the designer's taste at each pick, in their words. Use when the user types /prototype, says "prototype this", "make a prototype of", "show me options for", or starts a new UI idea. Works on its own; when it's done it asks whether to go on to /test, /craft, /video or /page.
---

# /prototype (v0.4, 7 Dec 2026, review 29 Jan 2027)

One prompt in, three working hi-fi alternatives out, fast. The designer reacts to real things, not to questions. *(Ladan, 4 Dec 2026: "in a short amount of time i had 3 full hi-fi interactive alternatives", after the A/B test)*

Where each rule comes from: *(Ladan)* her words, dated. *(test run)* something that broke in a run. *(Claude, approved by Ladan)* written by Claude, approved by Ladan on 6 Dec 2026.

## The set
```
/prototype  ->  pick one, mix, or more like one  ->  /test  ->  /craft  ->  (when you'd show it)  /video  ->  /page
```
Everything lives in `proto/<project>/` in the user's working directory. Taste lives one level up, in `proto/TASTE.md`, so it carries to the next project.

## 1. Start, without questions
- **No questions before the first build.** Read the prompt and `proto/TASTE.md` if it exists, then write your assumptions in `proto/<project>/BRIEF.md` and as four lines in the chat: what it is, who uses it, which device, platform or generic. Then build at once. The user corrects an assumption only if it's wrong. *(Ladan, 4 Dec 2026: 13 questions, all answered with the default)*
- **Taste from the start.** If the prompt or TASTE.md says something about the look or feel, follow it from the first build. *(Ladan, 4 Dec 2026: "give the taste from the beginning or in the steps needed")*
- **One device** unless the prompt names more. More than one device: one shared state, and the hand-off really works. *(Claude, approved by Ladan)*

## 2. Look: generic unless a platform is named
- **No platform in the prompt: a simple, generic look**, focused on what was asked. System font, white and light greys, one accent for the main action, hairline borders, the content doing the work. No gradients, emoji, glow, decorative cards or invented brand. *(Ladan, 4 Dec 2026: "it went with a generic look ... it looks simpler and focused on what was being asked")*
- **Never pick a platform the prompt didn't name.** "A helpdesk" stays a generic helpdesk; don't make it a particular brand's product. *(Ladan, 4 Dec 2026, after a run chose a helpdesk product she didn't know)*
- **A platform is named** (macOS, an iPhone app, a web product by name): research it yourself, silently, and build inside it. Never ask the user for screenshots. *(Ladan, 4 Dec 2026: "it asked me for screenshot reference that i had no idea of")*
  - Sources, in order: the user's own files if they gave any, the official guidelines (Apple HIG, Material, the product's public design system), the official design kit, public screenshots of the live product. Nothing from memory.
  - Write `proto/<project>/PLATFORM.md`: color, type, layout, components to reuse, motion, icons, and what would look wrong there. Every value with its source link. *(Ladan, 3 Dec 2026: "figure out the native of the product and find the rules")*
  - Show it in one line in the chat ("Built inside <platform>, from <its guidelines or design system>, 9 sources"). No sign-off needed.

## 3. Build: 3 alternatives in one file
`proto/<project>/index.html`, self-contained, opens anywhere.
- **3 options that differ in structure or in how the key moment works.** If two would look the same in a screenshot, replace one. Each has a short name. *(Claude, approved by Ladan)*
- **One floating switcher, apart from the design.** A small dark pill fixed at the bottom center, holding only the three option names (keys 1, 2, 3, and `?v=1` in the URL). It looks the same in every project and never takes the design's colors or fonts, so it reads as the tool, not the product. After a pick, it stays and still shows all three, with the picked one marked "picked". *(Ladan, 2 Dec 2026: "have the toggle for the 3 options"; test run, 4 Dec 2026: the options were hidden in a top bar)*
- **No step buttons on screen.** The flow is walked by using the product itself. For /video, steps stay reachable by arrow keys and one `go(step)`, never shown. `?bare` hides the switcher. *(Ladan, 4 Dec 2026: "complicated and busy looking")*
- **Hi-fi and working.** Looks and works like the real product: real-looking names, numbers and content (made-up email addresses and sites use `example.com`, never a real company's domain); everything a person would try works (type, edit, delete, undo, click away to close). *(Ladan, 2 Dec 2026: "i cannot add new stuff, and i cannot edit or remove")*
- **Open where the idea is.** The first load shows the key moment, not an empty state. *(Ladan, 2 Dec 2026)*
- **Fits any window.** Scales to the width it gets; nothing the user needs sits off screen. *(Ladan, 2 Dec 2026)*
- **Tokens in `:root`** (color, type, radius, motion), so /video and /page reuse them. *(Ladan, 2 Dec 2026)*
- **Test switches in the URL:** `?data=` loads other mock data (`empty`, `one`, `long`, `many`, `intl` for non-Latin text), `?dark` turns on dark mode if the platform has it, `?text=2` doubles the text size. The break check below and `/test` use them. *(test run, 7 Dec 2026)*
- **Reads right without its CSS.** Words side by side get a real separator in the text (" · ", a comma, a line break), never only a CSS gap. *(Ladan, 4 Dec 2026: "this is a bug that shouldnt happen ever again")*
- **Motion only where it explains something** (what changed, where it went), short, eased out, and a short fade with Reduce Motion; `/craft` goes deeper. *(Claude, approved by Ladan)*

## 4. Clean, by the HIG's design principles
The look stays generic or the named platform's; these decide the structure. Check each alternative before showing it, and fix what fails. *(Ladan, 4 Dec 2026: "follow HIG in terms of being clean ... not the style"; Apple HIG, Design principles, June 2026: Simplicity, Purpose, Familiarity, Agency, Responsibility)*
1. **One main action**, seen first; everything else visibly quieter.
2. **Only what the decision needs.** Every element earns its place or goes: no extra panels, headline numbers or metadata the prompt didn't ask for.
3. **A clear reading order**, top to bottom, at most 3 levels of emphasis.
4. **Familiar controls**: standard buttons, fields and lists, used the same way everywhere.
5. **Undo** for every action that matters.
6. **Honest about what it does.** When the product acts with money, data or on its own (an AI agent), show what will happen and why before it happens.
7. **5-second test**: from a screenshot, could someone name what it does and the main action?

## 5. A quick break check, before showing
Quick, on all three, so nothing shown is broken. The deep test of the one that is picked is `/test`. *(Ladan, 7 Dec 2026: "the test and fixing it could be a separate command")*

Run the hard cases through the test switches: text at 200% (WCAG 1.4.4 Resize Text), a 320 px wide window (WCAG 1.4.10 Reflow), dark mode if the platform has it, and the content at its smallest, its largest and its strangest: nothing, one, too many, too long, missing. Fix what breaks. List what you left in BRIEF.md as known limits. *(Ladan, 3 Dec 2026: "challenge the ideas and check what could go wrong")*

Then open it in a real browser (`open` it, or headless Chrome), not a preview pane, click every step of every alternative, and screenshot after it settles. Never show a state you haven't clicked. *(test run 4 Dec 2026: a preview pane dropped the styles)*

## 6. Show and pick, with taste
- **Open it for the user:** run `open proto/<project>/index.html` yourself, once, so it appears in their browser. Then show one image with the three side by side, and say "Opened in your browser" with the path, in case they close it. Do the same after every fix or new round. *(Ladan, 6 Dec 2026: "where can i see it?", asked 4 times in round 2)*
- Ask once, with one AskUserQuestion: pick 1, 2 or 3, mix ("the header of 1 with the list of 3"), or more like one ("more like 2"). Under it, one line: "Say why in a few words if you like; that's how your taste is saved." *(Ladan, 4 Dec 2026: taste in the steps, not after everything is built)*
- **Pick:** that option becomes the prototype (`?v=` defaults to it). The other two stay in the file under "Tried", for /page.
- **Mix:** build the one they describe from the parts they name, and click through it like any option. If the parts clash (the options differ in structure, so some won't fit), say where in one line and offer the closer of the two. It then counts as the pick. *(Ladan, 9 Dec 2026)*
- **More like one:** three new options around it. At most three rounds, then the user picks. *(Ladan's working rule, 13 Nov 2026)*
- **Any other reply is a correction:** fix it, check it again (steps 4 and 5), show it again.

## After a pick
- **`/test`:** every control in every state at 2x, hard cases, keyboard, the platform's rules; fixes what fails. *(Apple HIG: Craft, Flexibility)*
- **`/craft`:** how it moves and responds; the key moment felt. *(Apple HIG: Motion, Feedback, Delight)*
- **More devices**, only when asked. *(Apple HIG: Flexibility)*

## Pixel match, only when asked
Off by default, so the first build stays fast. Run it only when the user asks ("pixel match it", "match the real menu bar"), and only on the option they picked. *(Ladan, 4 Dec 2026: "it should check if it was asked, doesn't need to build it by default")*
On a Mac or iPhone: capture the real host on this machine with `scripts/host/capture-macos-menubar.sh <folder>` (or `xcrun simctl io booted screenshot`), measure it with `scripts/host/hostmatch.py measure`, build at real size, then `node scripts/host/render-ours.js` and `hostmatch.py match` until it passes within 1 pt. Show the overlay picture. `scripts/mac-kit.sh` copies the real Dock icons and a wallpaper, local only. Needs Screen Recording and Accessibility for the terminal; without them, say so and stop. *(Ladan, 3 Dec 2026: "do a pixel perfect job")*

## 7. Save the taste, in their words only
After every pick or correction that carries a reason, add one line to `proto/TASTE.md`: the rule, the user's own words in quotes, the project, the date. No reason given: write the pick to BRIEF.md and nothing to TASTE.md. Never write a reason the user didn't say. *(A/B test, 4 Dec 2026: an inferred "why" got saved as her taste)*

## Done when
- BRIEF.md holds the four assumptions and the pick; PLATFORM.md exists only if the prompt named a platform, every value sourced.
- `index.html` has 3 working alternatives behind the floating switcher, no step buttons on screen, and reads right without CSS.
- Each alternative passes the 7 clean checks.
- The hard-case pass is done, and every step of every alternative was clicked in a real browser.
- The user picked one, and any reason they gave is in TASTE.md in their words.
*(Claude, gathered from this file's own rules; approved by Ladan, 6 Dec 2026)*

## End, every time
Only after the user has picked one, never while the pick is still open: `Done: the prototype.` Then ask once, with one AskUserQuestion, what's next: "Test it" (`/test`: test it hard and fix it), "Make it feel right" (`/craft`), and "Stop here" (what is made so far is complete). Start a next command only when the user picks it or types it; a vague reply like "go ahead" or "ok" is not a pick, so ask again. Each command works on its own: someone may only need this step. *(Ladan, 9 Dec 2026: "maybe someone just need a prototype and doesnt need the rest")*
