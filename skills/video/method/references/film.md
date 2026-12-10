# The film

The default video: one cut, 15 to 30 s, that shows what was built from the idea and how it works. Make the other cuts in [cuts.md](cuts.md) only when the user asks for them.

## Shape
- **The prototype's own shape.** The stage has the prototype's aspect ratio (a 1440x900 desktop films at 1920x1200). No letterbox, no crop.
- **15 to 30 s.** Long enough for the main move and up to three follow-ups. Plain explainer cards push a film past 40 s and lose the viewer.
- **No title card at the start or the end.** The name is in the first caption.

## Beats
| Beat | What is on screen | Caption |
|---|---|---|
| 1. Name it (0 s) | The product, open, at its starting state. The problem is named in the caption, not staged in the background. | "<Name>, in <platform>, for <the problem>." e.g. "Magpie, for a Desktop full of screenshots" |
| 2. The way in (by 1 s) | The camera moves to where the product starts: the menu bar icon, the button, the search box. Something moves within the first second. | none, or the setup ("A meeting in five minutes? Say what it is about") |
| 3. The main move | The one moment from the brief, close enough that every word in the UI reads. | The action and its result in one line: "One click. Each screenshot gets a real name." |
| 4. Follow-ups (0 to 3) | The same move with another input, or the next feature, each its own shot. | One line each: "Then they sort into groups." "Or name the groups you want." |
| 5. After | The result held still, or everything going back to normal. | "After the call, everything goes back." |

Show only the product. Don't build a "today" scene, extra windows or tools opening in the background: it distracts and confuses. *(Ladan, 4 Dec 2026)*

## Captions
- **A soft band:** white text in the system font (weight 500) on black at 60%, nearly square corners, centered near the bottom (above a Dock or a player bar). Never under 55%: over white UI, 45% gives only 3.4:1, and the HIG's contrast guidance (WCAG AA) asks 4.5:1 for text up to 17 pt. *(Ladan, 5 Dec 2026: a generic look; HIG Accessibility)*
- **Size, by where it's watched:** text 4% of the frame height for a film watched on a laptop (the project page), 5.6% for a `social` cut watched in a phone feed, 3.4% in a vertical cut. The engine sets this from the cut's name and size; a cut can override it with `capSize`. The caption stays smaller than the product it explains. *(Ladan, 6 Dec 2026: size by viewing)* At 3.5% the text is about 8.5 pt in a phone feed, under the iOS minimum of 11 pt; at 5.6% it is about 14 pt. *(HIG Typography)*
- **Width:** one line, at most 68% of the frame width (90% in a vertical cut), about 45 characters. Longer: rewrite it shorter; two lines at most. *(broadcast and streaming subtitle guidelines)*
- **Place:** inside the central 90% of the height (75% in a vertical cut). Never over the thing being shown: move the camera so the thing sits above the band. *(broadcast subtitle guidelines)*
- Sentence case, no hype, the product's own words where it has them.
- On screen at least 1.5 s plus 0.3 s per word.

## Readable
- When a caption names a piece of UI, that UI fills at least a third of the frame. Its text is at least 20 px high in the final video.
- A wide shot is for context: where the product lives. Hold it no longer than 2 s.

## Real and pretend
A prototype fakes some things (a search that only knows a few topics, scripted windows). Film only inputs the prototype really handles. Write what is faked in `deliver/NOTES.md`, not in the film.
