---
name: page
description: Last step of the rapid UI prototyping set. Builds one short, plain web page that introduces the idea, in one of three shapes picked from the brief (Feature, Product, Proposal): the name and one sentence, the 30-second video and the working prototype, plus how it works or the options when the shape needs them, made from proto/<project>/. Use when the user types /page, says "make a project page", "a page to share this idea", or "introduce this to the team". Not for portfolio case studies.
---

# /page (v0.4, 8 Dec 2026, review 29 Jan 2027)

A web page, the project page, that introduces the idea to people. *(brief)*

Sources: *(brief)* Ladan's brief, 30 Nov 2026. *(prototype)* the tested `prototype` skill v0.3 (removed 2 Dec 2026; its rules live in these commands). *(Claude, approved by Ladan)* written by Claude, approved by Ladan on 6 Dec 2026.

## Before you start
Read everything in `proto/<project>/`. Ask one AskUserQuestion: **who reads this page and where** (their team, a stakeholder, a company the idea is pitched to, public), because that decides the shape below. That is the only question, and it comes first, before anything is built, every time: also when the page was started by a reply like "go ahead" rather than by typing `/page`. *(Claude; Ladan's working rule: ask who sees it before a round; fresh-install test, 8 Dec 2026: a "go ahead" after /video built the page without asking)*

## Pick the shape, no second question
One format doesn't fit every project. Pick one of three shapes from the brief and the answer above, say which in one line ("Shape: Feature, a feature inside an app people already use"), and build. The user can say "make it a Proposal". *(Ladan, 6 Dec 2026: "i am not sure a single format is an answer here ... every project has a different nature")*

| Shape | When | Parts, in order |
|---|---|---|
| **Feature** (default) | A feature inside an existing app or platform | name and sentence · video · try it |
| **Product** | A new product or a whole flow people don't know yet | name and sentence · video · how it works · try it |
| **Proposal** | The reader is a team or stakeholder who has to decide | problem · video · the options · picked, and the decision · try it |

Not sure: Feature. *(Claude, approved by Ladan)*

## Build: `proto/<project>/page/index.html`
Short, simple and to the point: only the parts of the chosen shape, in its order. *(Ladan, 4 Dec 2026: "keep it short, simple and right to the point")*
- **Name and the one sentence**, from BRIEF.md. No name there: use the prototype's own heading, and say in the chat that it's a working name. The sentence already says the problem; no separate problem section.
- **The video**, playing muted inline (`video/deliver/`). No video yet: the prototype's key-moment screenshot, and suggest `/video`.
- **Try it**: the prototype embedded and clickable on the picked option (`?bare&v=<pick>`), with one line on how to try it. Draw it at the size it was built for and scale it to the column, so nothing is cut off.
- **How it works** (Product only): three moments from the video's storyboard, one line each, from its own captions (no video yet: three steps of the prototype, one line each, from BRIEF.md). Crop each to the part that changes, not the full window; full windows look alike.
- **Problem** (Proposal only): the brief's sentence turned into what is hard today, in one line, from the brief's words.
- **The options** (Proposal only): each option large, at column width, cropped to its key moment (drop sidebars and chrome that are the same in all three), with its name, one line on what it is (from BRIEF.md), and one line on its trade-off. Trade-offs come from the user's words; if you write them, mark them on the page as Claude's reading, to confirm, and ask the user before it is shared. Then what was picked and the one decision the reader is asked to make. *(Ladan, 6 Dec 2026: small images with a name "don't say much")*
- Feature and Product show no "what was tried": the options stay in the prototype file.

**Only what's real and what the reader needs.** Every word comes from the user's files or the user's own words. Never write: plans, phases, must-haves, metrics or "what's next" the user didn't give; narration about the designer ("she kept option 1, gave no reason"); quotes of the designer's feedback; claims about what the product "will" do. A part with nothing real in it is left out. Anything more is added only when the user asks. *(Ladan, 4 Dec 2026: "extra details and AI-slop looking is not good ... adding things like that adds rounds of iterations")*

- **The folder stands on its own.** Copy the video, its poster, the prototype and anything else the page shows into `page/`, and link them by file name only. A page that points to `../` breaks the moment someone opens it on its own or receives the folder. *(test run 30 Nov: Ladan saw empty boxes)*
- **One width for everything.** Text, video, prototype and images share one column with the same left and right edges (about 960 px at most). Nothing breaks out wider than the text. *(Ladan, 4 Dec 2026: "the size of the video is bigger than the width of the page, it looks messy")*
- **No tooltips.** Label the video, the prototype frame and images with `aria-label` or `alt`, never `title`, which pops up on hover. *(test run, 4 Dec 2026)*
- **Look:** the prototype's `:root` tokens. Readable on a phone. *(Claude, approved by Ladan)*
- **Reads right without its CSS.** Some viewers (file previews, mail, chat apps) drop the styles. Words that sit side by side get a real separator in the text (" · ", a comma or a line break), never only a CSS gap or margin. Check by opening it in a real browser (`open <file>`), not only in a preview pane. *(Ladan, 4 Dec 2026: "this is a bug that shouldnt happen ever again, it happens with me and it can happen with whoever uses it")*

## Clean, by the HIG's design principles
The page gets the same checks as the prototype, so it needs fewer rounds. Fix what fails before showing. *(Ladan, 4 Dec 2026: "apply HIG for the project page so the design of the page also looks good and needs less iterations"; Apple HIG, Design principles, June 2026)*
1. **One message, seen first**: the name, the one sentence and the video fill the first screen.
2. **Only what the reader needs.** The parts of the chosen shape and nothing invented (see "Only what's real").
3. **A clear reading order**, at most 3 levels of type (title, section heading, body), all in one column of one width.
4. **Calm and consistent**: the prototype's own tokens, one accent, generous space between sections, the same spacing everywhere.
5. **Familiar patterns**: a plain page that scrolls, real buttons and links, a video that plays where it is.
6. **5-second test**: from a screenshot of the first screen, could someone say what the idea is and for whom?

## Check before showing
Localhost in a real browser (not a preview pane), desktop and phone width, the page with its styles turned off (it still reads in order, with separators), every link and the embedded prototype clicked, the video plays. Screenshot after it settles. *(prototype)*

## Show
A screenshot and a private link or local preview. Nothing is published, posted or sent until the user says so. A private link is fine; public is the user's call. *(prototype: "local only")*

## Done when
- `page/` opens on its own: no `../` links, and every file is copied in.
- The chosen shape's parts are in order, every edge lines up in one column, nothing is invented, the video plays, and the embedded prototype is clickable with no device cut off.
- It was checked at desktop and phone width.
- It reads right without its CSS: no words run together. *(Ladan, 4 Dec 2026)*
- Nothing was published, posted or sent.
*(Claude, gathered from this file's own rules; approved by Ladan, 6 Dec 2026)*

## End, every time
Run `open proto/<project>/page/index.html` yourself, once, so it appears in the user's browser. Then show a screenshot and say "Opened in your browser" with the path. *(Ladan, 6 Dec 2026: "where can i see it?", asked 4 times in round 2)* Then always finish with exactly this, so nobody is left wondering what to do:
`Done: the project page.` Then say where the page folder is, that it works on its own (open it in a browser with `open page/index.html`, or send the folder; a file preview pane may drop the styles), and that nothing was published. This is the last command: start nothing else after it. *(Ladan, 9 Dec 2026)*
