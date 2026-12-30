#!/usr/bin/env python3
"""Bake the foreground blur into copies of the sprites (needs ffmpeg).

A CSS blur on a moving image leaves trails and seams in some browsers, so the
soft foreground plane uses these files instead. The 3% padding matches the
.pill[data-depth="near"] rule in styles.css.
"""
import json, re, subprocess
from pathlib import Path

root = Path(__file__).resolve().parent.parent
pills = root / "assets" / "pills"
near = sorted(set(re.findall(r'\["([a-z]+-\d+)",[^\]]*"near"\]', (root / "script.js").read_text())))
sizes = {Path(i["src"]).stem: (i["width"], i["height"]) for i in json.loads((pills / "manifest.json").read_text())}
(pills / "blur").mkdir(exist_ok=True)
for name in near:
    width, height = sizes[name]
    pad = round(width * 0.03)
    graph = (f"format=rgba,pad={width + 2 * pad}:{height + 2 * pad}:{pad}:{pad}:black@0,"
             "premultiply=inplace=1,gblur=sigma=3:planes=15,unpremultiply=inplace=1")
    png = pills / "blur" / f"{name}.png"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(pills / f"{name}.webp"), "-vf", graph, str(png)], check=True)
    subprocess.run(["cwebp", "-quiet", "-q", "86", str(png), "-o", str(png.with_suffix(".webp"))], check=True)
    png.unlink()
print(len(near), "blurred sprites:", ", ".join(near))
