#!/usr/bin/env python3
"""Measure a host's chrome from a screenshot, and match a prototype's drawing against the real one.

A folder holds one capture: real.png (or ours.png) at 2x, and frames.json: {bar: {w, h}, scale, items: [{name, x, y, w, h}]}
in points, the way macOS reports them (capture-macos-menubar.sh) or the way the prototype's DOM reports them (render-ours.js).

  hostmatch.py measure <folder>               -> adds ink measurements to frames.json, prints a table
  hostmatch.py match <real-folder> <ours-folder> [--out match.png] [--tol 1] [--skip "Wi-Fi;Siri"]
                                              -> compares item by item, prints PASS or the misses, draws match.png

Measured per item, in points: where the ink (text or icon) starts and ends inside the item's frame (padding),
its height and top, and its color. Text color is compared by lightness only, because macOS picks black or white
from the wallpaper behind a see-through bar.
"""
import json, sys, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def load(folder):
    f = pathlib.Path(folder)
    img = next((f / n for n in ("real.png", "ours.png") if (f / n).exists()), None)
    if img is None:
        sys.exit(f"no real.png or ours.png in {f}")
    return f, Image.open(img).convert("RGB"), json.loads((f / "frames.json").read_text())


def ink(arr, s, it):
    """Ink box of one item: pixels that differ from the item's own background (its median)."""
    # 2 pt in from the top and bottom: a window's edge right under the bar must not count as ink
    x0, y0, x1, y1 = (round(v * s) for v in (it["x"], it["y"] + 2, it["x"] + it["w"], it["y"] + it["h"] - 2))
    crop = arr[y0:y1, x0:x1].astype(int)
    if crop.size == 0:
        return None
    bg = np.median(crop.reshape(-1, 3), axis=0)
    diff = np.abs(crop - bg).max(axis=2)
    mask = diff > 48
    if mask.sum() < 4:
        return None
    ys, xs = np.nonzero(mask)
    strong = crop[mask]
    lum = (strong @ np.array([0.299, 0.587, 0.114])).mean()
    r = lambda v: round(v / s, 1)
    return {"pad_l": r(xs.min()), "pad_r": r(crop.shape[1] - 1 - xs.max()), "ink_w": r(xs.max() - xs.min() + 1),
            "ink_h": r(ys.max() - ys.min() + 1), "ink_top": round(it["y"] + 2 + ys.min() / s, 1),
            "ink_lum": int(lum), "bg": [int(v) for v in bg]}


def measure(folder):
    f, im, fr = load(folder)
    arr, s = np.asarray(im), fr.get("scale", 2)
    for it in fr["items"]:
        it["ink"] = ink(arr, s, it)
    # a see-through bar shows the same color as the wallpaper just below it
    h = fr["bar"]["h"]
    if arr.shape[0] > (h + 3) * s:
        band = np.median(arr[int(4 * s):int((h - 4) * s), ::7].reshape(-1, 3), axis=0)
        below = np.median(arr[int((h + 2) * s):int((h + 3) * s), ::7].reshape(-1, 3), axis=0)
        fr["bar"]["see_through"] = bool(np.abs(band - below).max() < 18)
    (f / "frames.json").write_text(json.dumps(fr, indent=1))
    print(f"{fr.get('host', 'host')}: bar {fr['bar']['w']} x {h} pt" + (", see-through" if fr["bar"].get("see_through") else ""))
    print(f"{'item':<14}{'x':>6}{'w':>5}{'y':>4}{'h':>4}{'pad_l':>7}{'ink_w':>7}{'ink_h':>7}{'ink_top':>8}{'lum':>5}")
    for it in fr["items"]:
        k = it["ink"] or {}
        print(f"{it['name'][:13]:<14}{it['x']:>6}{it['w']:>5}{it['y']:>4}{it['h']:>4}{k.get('pad_l', '-'):>7}{k.get('ink_w', '-'):>7}{k.get('ink_h', '-'):>7}{k.get('ink_top', '-'):>8}{k.get('ink_lum', '-'):>5}")
    return fr


def key(n):
    return n.lower().replace("‑", "-").split(",")[0].strip()


def match(real_dir, ours_dir, out=None, tol=1.0, skip=()):
    rf, rim, real = load(real_dir)
    of, oim, ours = load(ours_dir)
    for fr, folder in ((real, real_dir), (ours, ours_dir)):
        if not fr["items"] or "ink" not in fr["items"][0]:
            measure(folder)
    real, ours = json.loads((rf / "frames.json").read_text()), json.loads((of / "frames.json").read_text())
    rows, misses, notes = [], 0, []
    def cmp(label, a, b, t=tol):
        nonlocal misses
        if a is None or b is None:
            return
        ok = abs(a - b) <= t
        misses += not ok
        rows.append((label, a, b, round(b - a, 1), "ok" if ok else "MISS"))
    cmp("bar height", real["bar"]["h"], ours["bar"]["h"])
    if "see_through" in real["bar"] and "see_through" in ours["bar"] and real["bar"]["see_through"] != ours["bar"]["see_through"]:
        misses += 1
        rows.append(("bar see-through", real["bar"]["see_through"], ours["bar"]["see_through"], "", "MISS"))
    by = {key(i["name"]): i for i in ours["items"]}
    # the menus on the left differ by app (Claude, Finder): match those by position when the name differs
    rl = [i for i in real["items"] if i.get("side") == "left"]
    ol = [i for i in ours["items"] if i.get("side") == "left"]
    # What is compared: sizes and spacing that the host fixes. Not compared: where an item lands (it depends on which
    # apps and extras are open) and the width of text that differs (the front app's name, the clock's time).
    free = ("clock",)
    skip = tuple(key(k) for k in skip)   # parts that really differ on the capturing Mac (a hotspot icon where we draw Wi-Fi)
    rr = [i for i in real["items"] if i.get("side") != "left"]
    for r in real["items"]:
        o = by.get(key(r["name"]))
        by_pos = False
        if not o and r in rl and rl.index(r) < len(ol):
            o, by_pos = ol[rl.index(r)], True
        if not o or key(r["name"]) in skip:
            continue
        n = r["name"][:12]
        same_text = not by_pos and key(r["name"]) not in free
        if r is (rl[0] if rl else None):
            cmp(f"{n} x", r["x"], o["x"])
        if rr and r is rr[-1]:
            cmp(f"{n} right margin", real["screen"]["w"] - r["x"] - r["w"], ours["screen"]["w"] - o["x"] - o["w"])
        for a in (("w",) if same_text else ()) + ("y", "h"):
            cmp(f"{n} {a}", r[a], o[a])
        ri, oi = r.get("ink") or {}, o.get("ink") or {}
        for a in ("pad_l",) + (("ink_w",) if same_text else ()) + ("ink_h", "ink_top"):
            cmp(f"{n} {a}", ri.get(a), oi.get(a))
        if ri and oi and (ri["ink_lum"] > 128) != (oi["ink_lum"] > 128):
            notes.append(f"{n}: real text is {'light' if ri['ink_lum'] > 128 else 'dark'}, ours {'light' if oi['ink_lum'] > 128 else 'dark'} (macOS picks this from the wallpaper; check it only on the same wallpaper)")
    # gaps between neighbours that both sides have, in the status area
    names = lambda L: [key(i["name"]) for i in L if i.get("side") != "left"]
    rn, on = names(real["items"]), names(ours["items"])
    common = [k for k in on if k in rn]
    for a, b in zip(common, common[1:]):
        if rn.index(b) == rn.index(a) + 1:
            ra, rb = (next(i for i in real["items"] if key(i["name"]) == k) for k in (a, b))
            oa, ob = (next(i for i in ours["items"] if key(i["name"]) == k) for k in (a, b))
            cmp(f"gap {a[:8]} > {b[:8]}", rb["x"] - ra["x"] - ra["w"], ob["x"] - oa["x"] - oa["w"])
    print(f"{'check':<24}{'real':>8}{'ours':>8}{'diff':>7}")
    for row in rows:
        print(f"{row[0]:<24}{str(row[1]):>8}{str(row[2]):>8}{str(row[3]):>7}  {row[4]}")
    for n in notes:
        print("note: " + n)
    print(f"\n{'PASS' if misses == 0 else f'{misses} MISS'} (tolerance {tol} pt), {len(rows)} checks, items matched: {len([r for r in real['items'] if key(r['name']) in by or (r in rl and rl.index(r) < len(ol))])}")
    if out:
        draw_match(rim, oim, real, ours, out)
    return misses


def draw_match(rim, oim, real, ours, out):
    """Real on top, ours below, then both ink masks laid over each other: red = real only, blue = ours only, white = both."""
    s = real.get("scale", 2)
    h = int(real["bar"]["h"] * s)
    w = min(rim.width, oim.width)
    a, b = np.asarray(rim)[:h, :w].astype(int), np.asarray(oim.resize((oim.width, oim.height)))[:h, :w].astype(int)
    def m(x):
        # background per column, so a wallpaper that fades from one side to the other doesn't count as ink
        bg = np.median(x[int(4 * s):int(h - 4 * s)], axis=0)
        return np.abs(x - bg[None]).max(axis=2) > 48
    ma, mb = m(a), m(b)
    over = np.zeros((h, w, 3), np.uint8)
    over[ma & ~mb] = (235, 60, 60); over[mb & ~ma] = (60, 140, 255); over[ma & mb] = (255, 255, 255)
    pieces = [Image.fromarray(a.astype(np.uint8)), Image.fromarray(b.astype(np.uint8)), Image.fromarray(over)]
    # two crops: the left menus and the right status area, where the product's extra lives
    crops = [(0, int(620 * s)), (w - int(520 * s), w)]
    rows = []
    for x0, x1 in crops:
        for p in pieces:
            rows.append(p.crop((x0, 0, x1, h)))
    cw = max(r.width for r in rows)
    lab = 34
    sheet = Image.new("RGB", (cw * 2 + 20, (h + lab) * 3), (18, 18, 20))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", 22)
    except Exception:
        font = ImageFont.load_default()
    names = ["Real (screenshot)", "Ours (prototype)", "Overlay: red real only, blue ours only, white both"]
    for c in range(2):
        for i in range(3):
            y = i * (h + lab)
            d.text((c * (cw + 20) + 8, y + 6), names[i], fill=(220, 220, 225), font=font)
            sheet.paste(rows[c * 3 + i], (c * (cw + 20), y + lab))
    sheet.save(out)
    print(f"match picture: {out}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("measure", "match"):
        sys.exit(__doc__)
    if a[0] == "measure":
        measure(a[1])
    else:
        out = a[a.index("--out") + 1] if "--out" in a else None
        tol = float(a[a.index("--tol") + 1]) if "--tol" in a else 1.0
        skip = a[a.index("--skip") + 1].split(";") if "--skip" in a else ()
        sys.exit(1 if match(a[1], a[2], out, tol, skip) else 0)
