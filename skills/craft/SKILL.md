---
name: craft
description: Third step of the rapid UI prototyping set. Makes the prototype you picked feel right - the key moment shown as a change you can follow step by step, feedback on every press and hover, timing and easing, the named platform's own motion, and Reduce Motion respected - then shows the motion as a strip of frames and asks if it feels right. Use when the user types /craft, says "make it feel better", "more felt", "add motion", "polish the interaction", or after /test. Works on its own; when it's done it asks whether to go on.
---

# /craft (v0.4, 8 Dec 2026, review 29 Jan 2027)

How the picked option moves and responds, so the key moment is felt and not only seen. *(Ladan, 6 Dec 2026: "i want the menu and done interaction be more felt, like transition of circle to check"; 7 Dec 2026: "can i add a layer of how it feels or motion")*

Where each rule comes from: *(Ladan)* her words, dated. *(test run)* something that broke in a run. *(Claude, approved by Ladan)* written by Claude, approved by Ladan on 8 Dec 2026. Apple HIG rules are cited by page.

## Before you start
Read `proto/<project>/BRIEF.md` (the picked option and its one moment), `PLATFORM.md` if it exists (its motion row), and `proto/TASTE.md`. No questions. *(Claude, approved by Ladan)*

## 1. The key moment, felt
The one action the idea is about (check off, send, approve) shows the change itself, in steps the eye can follow: what was there, what happens, where it goes. *(Ladan, 6 Dec 2026)*
- For example, approving a request: the button fills, a check draws itself, the card moves into Approved, and the count goes down.
- Let the result be seen before it moves away: about half a second before a finished item leaves. *(test run, 6 Dec 2026)*
- Undo puts it back the same way it left. *(Claude, approved by Ladan)*

## 2. Feedback on every action
Every control answers the moment it is touched: hover where there is a pointer, a pressed state, a visible focus, and a result (a count, a toast, a new row). Nothing changes without a sign that it did. *(Apple HIG: Feedback)*

## 3. Motion that explains, never decorates
- Move only to show what changed or where something went. *(Apple HIG: Motion, "Don't add motion for the sake of adding motion.")*
- Brief and precise: about 150 to 300 ms for small changes, up to about 450 ms for something leaving a list. *(Apple HIG: Motion, "Aim for brevity and precision in feedback animations.")*
- Ease-out for everything, arriving and leaving: fast at the start, so it answers right away. One curve for the whole prototype. *(Ladan, 8 Dec 2026, chose this over an earlier "ease-in for what leaves")*
- Things people do many times a day get little motion: no bounce, no delay, the shortest version that still shows the change. Reserve the full steps for the key moment, and keep even that to little or no overshoot. *(Apple HIG: Motion, "In apps, generally avoid adding motion to UI interactions that occur frequently.")*
- Never block input while something moves; a second click interrupts or queues, it never breaks. *(Apple HIG: Motion, "Let people cancel motion.")*
- A named platform moves the way the platform does: macOS menus appear at once, popovers grow from their arrow, iOS sheets slide. Use `PLATFORM.md`. *(test run, 6 Dec 2026)*

## 4. Reduce Motion
With Reduce Motion on, movement becomes a short fade (about 150 ms, opacity only): no sliding, scaling, bounce or folding, and nothing is lost, the same result in the same order. Not an instant change: a fade still shows that something happened. *(Apple HIG: Accessibility, "Replacing transitions in x-, y-, and z-axes with fades" and "Tightening animation springs to reduce bounce effects")*

## 5. Check it moving
A screenshot can't show motion, and a headless browser freezes CSS animations. So:
- Pause every animation at a few points (`document.getAnimations()`, set `currentTime`) and show the key moment as a strip of about 5 frames. *(test run, 6 Dec 2026)*
- Click it yourself in a real browser at full speed, and check it again with Reduce Motion on.

## Show and ask
Run `open proto/<project>/index.html` yourself, once, and show the strip of frames. Ask once, with one AskUserQuestion: does it feel right, or what should change. Under it: "Say why in a few words if you like; that's how your taste is saved." Save any reason in `proto/TASTE.md`, in the user's words only. *(prototype steps 6 and 7)*

## Done when
- The key moment shows the change in steps, and undo reverses it.
- Every control has hover (with a pointer), pressed and focus states, and every action shows a result.
- Every animation has a reason, fits the timing above, eases out, and has a Reduce Motion fade.
- The strip of frames was shown and the user answered.
*(Claude, gathered from this file's own rules; approved by Ladan, 8 Dec 2026)*

## End, every time
`Done: the craft.` Then ask once, with one AskUserQuestion, what's next: "Film it" (`/video`: a 30 s film), "Make a page" (`/page`), and "Stop here" (what is made so far is complete). Start a next command only when the user picks it or types it; a vague reply like "go ahead" or "ok" is not a pick, so ask again. Each command works on its own: someone may only need this step. *(Ladan, 9 Dec 2026: "maybe someone just need a prototype and doesnt need the rest")*
