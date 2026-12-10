# Rapid UI Prototyping

Claude Code skills for designers: one sentence in, three working prototypes out, then a film and a page to share it.

<p align="center"><img src="examples/menu-bar-todo/demo.gif" width="720" alt="All five commands in one Claude Code session, on a menu bar to-do"></p>

## The commands

| Command | What you get |
|---|---|
| `/prototype` | 3 working options from one sentence, no questions first |
| `/test` | Breaks the one you picked and fixes it |
| `/craft` | Where your taste comes in: how it moves, and whether it feels right |
| `/video` | A 30-second film |
| `/page` | A short page to share it |

## Example

One sentence: *"a to-do list in the Mac menu bar"*.

### 1. `/prototype`

Three options, built inside the Mac's own design rules. The Popover was picked.

<p align="center"><img src="examples/menu-bar-todo/1-prototype.gif" width="560" alt="Option 1 Menu, option 2 Popover, option 3 In the Bar"></p>

### 2. `/test`

Every control zoomed in, before and after: darker text, a focus ring, a drawn chevron.

<p align="center"><img src="examples/menu-bar-todo/2-test.png" width="640" alt="Before and after the test"></p>

### 3. `/craft`

The check fills, the row folds away, and Undo brings it back.

<p align="center"><img src="examples/menu-bar-todo/3-craft.gif" width="480" alt="Checking off a task, then Undo"></p>

### 4. `/video`

A 30-second film from the prototype's own clicks. [Watch the full film](examples/menu-bar-todo/film.mp4).

<p align="center"><img src="examples/menu-bar-todo/4-video.gif" width="720" alt="Part of the film"></p>

### 5. `/page`

Name, sentence, film, how it works, and the prototype to try.

<p align="center"><a href="examples/menu-bar-todo/5-page.png"><img src="examples/menu-bar-todo/5-page.png" width="420" alt="The page"></a></p>

## Try it

1. Install, once. In Claude Code:
   ```
   /plugin marketplace add ladanjohari/skills
   /plugin install rapid-prototyping@ladanjohari
   ```
   The commands are `/prototype`, `/test`, `/craft`, `/video` and `/page`. They stay apart from your own skills: if you already have one called `test`, type `/rapid-prototyping:test` for this one.
2. Open Claude Code in an empty folder.
3. Type `/prototype` and your idea. Each command works on its own, and asks when it's done whether to go on.

**Without plugins:** copy the skills into your own skills folder. This skips any name you already use, so none of your skills are overwritten:
```bash
git clone https://github.com/ladanjohari/skills.git
mkdir -p ~/.claude/skills
for s in prototype test craft video page; do
  if [ -e ~/.claude/skills/$s ]; then echo "Skipped $s: you already have a skill with that name"; else cp -R skills/skills/$s ~/.claude/skills/; fi
done
```

**Remove:** `/plugin uninstall rapid-prototyping@ladanjohari`, then `/plugin marketplace remove ladanjohari`. If you copied them instead, delete the folders you copied from `~/.claude/skills`.

Needs Python 3; `/video` also needs Node 18+ and ffmpeg.

[See it live](https://ladanjohari.com/projects/prototyping-skills) · MIT license
