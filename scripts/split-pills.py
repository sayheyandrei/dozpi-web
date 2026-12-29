"""Trim the three supplied RGBA sheets into independent transparent web sprites.
Usage: python scripts/split-pills.py "image 25.png" "image 26.png" "image 27.png"
Requires Pillow, numpy, scipy. Source sheets are kept outside the repo.
"""
import json
from pathlib import Path
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/pills"
OUT.mkdir(parents=True, exist_ok=True)
manifest = []
for name, path in zip(("capsule", "tablet", "softgel"), sys.argv[1:], strict=True):
    src = np.asarray(Image.open(path).convert("RGBA"))
    alpha = src[..., 3]
    labels, _ = ndi.label(alpha > 160)
    counts = np.bincount(labels.ravel())
    ids = np.where(counts[1:] > 15000)[0] + 1
    assert len(ids) == 10, f"Expected ten pills, got {len(ids)} in {path}"
    boxes = ndi.find_objects(labels)
    for i, label in enumerate(sorted(ids, key=lambda x: (boxes[x-1][0].start, boxes[x-1][1].start)), 1):
        # The supplied PNGs contain a faint scattered alpha fringe. Keep the
        # original RGBA pixels within 4px of each connected solid silhouette.
        bounds = boxes[label-1]
        y0, y1 = max(0,bounds[0].start-5), min(src.shape[0],bounds[0].stop+5)
        x0, x1 = max(0,bounds[1].start-5), min(src.shape[1],bounds[1].stop+5)
        sprite = src[y0:y1,x0:x1].copy()
        solid = ndi.binary_fill_holes(labels[y0:y1,x0:x1] == label)
        keep = ndi.binary_dilation(solid, iterations=4)
        sprite[...,3] = np.where(keep, sprite[...,3], 0)
        img = Image.fromarray(sprite)
        img.thumbnail((440,440), Image.Resampling.LANCZOS)
        filename = f"{name}-{i:02}.webp"
        img.save(OUT / filename, "WEBP", quality=92, method=6, exact=True)
        manifest.append({"src": f"assets/pills/{filename}", "width": img.width, "height": img.height, "type": name})
(OUT / "manifest.json").write_text(json.dumps(manifest, indent=2)+"\n")
print(f"Extracted {len(manifest)} pills")
