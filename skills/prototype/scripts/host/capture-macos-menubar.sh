#!/bin/bash
# Captures the real macOS menu bar on this Mac: a retina screenshot plus every item's frame, read from macOS itself.
# Usage: capture-macos-menubar.sh <out-folder>
# Needs: Screen Recording and Accessibility for the terminal (System Settings > Privacy & Security). Without them
# the screenshot shows only the wallpaper and the frames come back empty: say so and stop.
set -e
out=${1:?usage: capture-macos-menubar.sh <out-folder>}; mkdir -p "$out"
read -r W H < <(osascript -e 'tell application "Finder" to get bounds of window of desktop' | awk -F', ' '{print $3, $4}')
bar=$(osascript -e 'tell application "System Events" to tell (first process whose frontmost is true) to get size of menu bar 1' | tr -d ' ')
BH=${bar#*,}
screencapture -x -R0,0,$W,$((BH + 6)) "$out/real.png"
osascript -l JavaScript > "$out/frames.json" <<'JS'
const se = Application('System Events');
const front = se.processes.whose({ frontmost: true })[0];
const frame = (it, side) => { try { const p = it.position(), s = it.size(); return { name: String(it.name() || it.description() || ''), side, x: p[0], y: p[1], w: s[0], h: s[1] }; } catch (e) { return null; } };
const bar = front.menuBars[0];
let items = bar.menuBarItems().map(i => frame(i, 'left'));
// status items live in other processes' menu bars and sit inside the bar (y > 0); other apps' hidden menus sit at y 0
for (const p of se.processes()) { try { const mbs = p.menuBars(); for (const mb of mbs) { if (mb === bar) continue; for (const i of mb.menuBarItems()) { const f = frame(i, 'right'); if (f && f.w > 0 && f.y > 0 && f.y < 50 && f.x > 0) items.push(f); } } } catch (e) {} }
const seen = new Set(); items = items.filter(f => f && f.w > 0 && !seen.has(f.x + ':' + f.w) && seen.add(f.x + ':' + f.w));
JSON.stringify({ host: 'macOS menu bar', captured: new Date().toISOString().slice(0, 10), screen: { w: Number(front.menuBars[0].size()[0]) }, bar: { w: bar.size()[0], h: bar.size()[1] }, scale: 2, items: items.sort((a, b) => a.x - b.x) }, null, 1);
JS
# the notch: a screenshot can't see it, macOS reports the space on each side of it
if command -v swift >/dev/null; then
  notch=$(swift - 2>/dev/null <<'SW'
import AppKit
let s = NSScreen.main!
if let l = s.auxiliaryTopLeftArea, let r = s.auxiliaryTopRightArea { print(Int(s.frame.width - l.width - r.width), Int(l.height), Int(l.width)) } else { print("0 0 0") }
SW
)
  read -r NW NH NX <<< "$notch"
  python3 - "$out/frames.json" "$NW" "$NH" "$NX" <<'PY'
import json, sys
p, w, h, x = sys.argv[1], *map(int, sys.argv[2:])
d = json.load(open(p)); d["notch"] = {"w": w, "h": h, "x": x}; json.dump(d, open(p, "w"), indent=1)
PY
fi
echo "ok  $out/real.png and $out/frames.json ($W x $H pt screen, bar $bar pt, notch ${NW:-?} x ${NH:-?} pt)"
