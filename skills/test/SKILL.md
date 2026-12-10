---
name: test
description: Second step of the rapid UI prototyping set. Tests the prototype you picked, hard, and fixes what it finds - hard cases (200% text, narrow windows, odd content), every control in every state zoomed in at 2x (rest, hover, pressed, focus, disabled), keyboard, dark mode, text size, the narrowest window, and the named platform's own rules - then reports what was found, fixed and left. Use when the user types /test, says "test it", "break it", "check the details", or after a keep in /prototype. Works on its own; when it's done it asks whether to go on.
---

# /test (v0.4, 7 Dec 2026, review 29 Jan 2027)

Test the picked option hard, fix what fails, and say what was found. *(Ladan, 7 Dec 2026: "the test and fixing it could be a separate command")*

Where each rule comes from: *(Ladan)* her words, dated. *(test run)* something that broke in a run. *(Claude, approved by Ladan)* written by Claude, approved by Ladan on 8 Dec 2026.

/prototype already runs a quick break check before it shows the three options, so nothing shown is broken. /test goes deeper, on the one that was picked: it looks for what works but looks off, not only for what breaks. *(Ladan, 6 Dec 2026: "details like this are important to not happen in the prototype", about a delete button whose x sat off center)*

## Before you start
Read `proto/<project>/BRIEF.md` (the picked option), `PLATFORM.md` if it exists, and `proto/TASTE.md`. No questions. *(Claude, approved by Ladan)*

## 1. Hard cases, through the prototype's own switches
Run every one through the data the prototype already uses (`?data=`, `?dark`, `?text=`); add a switch if one is missing. *(Ladan, 3 Dec 2026: "challenge the ideas and check what could go wrong")*
- Text size: 200% (WCAG 1.4.4 Resize Text).
- Narrow window: 320 px wide with nothing cut off or scrolling sideways (WCAG 1.4.10 Reflow), and the widest window too. Dark mode if the platform has it.
- Other languages: non-Latin text, and right to left if the product ships there (Apple HIG: Right to left).
- Content at its smallest, its largest and its strangest: nothing, one, too many, too long, missing (a name, an image, a number).
- Time: the moment before and after every action (an empty field submitted, undo with nothing to undo, two clicks in a row).

## 2. Every control, every state, zoomed in
For each control in the picked option (buttons, fields, rows, icons, menus), screenshot it at 2x in each state it has: rest, hover, pressed, focus, disabled, selected. Look at the crop, not the whole screen. *(Ladan, 6 Dec 2026, the off-center x)*
- **Centered:** a glyph or icon sits in the middle of its shape. Draw symbols (an x, a check, an arrow) as SVG, not as text characters, which every font places differently. *(test run, 6 Dec 2026)*
- **Lined up:** edges, baselines and icons share the same lines; spacing repeats.
- **Whole:** nothing clipped, nothing overlapping, no seams where two shapes meet (a popover's arrow). *(test run, 6 Dec 2026)*
- **Readable:** text contrast at least 4.5:1 (WCAG AA), truncation with an ellipsis and the full text reachable.

## 3. Keyboard and focus
Tab reaches every control in reading order, focus is always visible, Return does the main action, Esc closes, the platform's undo shortcut undoes. *(Apple HIG: Keyboards; Accessibility)*

## 4. The platform's own rules
If `PLATFORM.md` exists, check the picked option against every row: sizes, colors, where things sit, what would look wrong there. *(Claude, approved by Ladan)*

## 5. Fix, then check again
- Fix every failure in the picked option, then rerun the checks that failed.
- **Only fixes.** No new features and no new look. A finding that is a design choice (move a control, change a flow) is not fixed: list it and ask. *(Claude, approved by Ladan)*
- What can't be fixed in a prototype goes to BRIEF.md under "Known limits".

## Show
Run `open proto/<project>/index.html` yourself, once. Then show one picture of before and after for the fixes that matter, and a short list in three groups: **Found and fixed**, **Your call** (design choices, one line each), **Left** (known limits). *(Ladan, 6 Dec 2026: "where can i see it?")*

If the user corrects something with a reason, add one line to `proto/TASTE.md` in their words. *(prototype step 7)*

## Done when
- Every hard case, every control state at 2x, the keyboard and the platform rows were checked in a real browser.
- Every failure is fixed, listed as the user's call, or written in BRIEF.md as a known limit.
- Nothing new was added.
*(Claude, gathered from this file's own rules; approved by Ladan, 8 Dec 2026)*

## End, every time
`Done: the test.` Then ask once, with one AskUserQuestion, what's next: "Make it feel right" (`/craft`: how it moves and responds), "Film it" (`/video`), and "Stop here" (what is made so far is complete). Start a next command only when the user picks it or types it; a vague reply like "go ahead" or "ok" is not a pick, so ask again. Each command works on its own: someone may only need this step. *(Ladan, 9 Dec 2026: "maybe someone just need a prototype and doesnt need the rest")*
