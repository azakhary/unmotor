"""Compare front-view photo or render marks, measured in pixels from top left."""
import argparse
import json
import math
from pathlib import Path

NEEDED = {"outerL", "innerL", "innerR", "outerR", "cornerL", "seam", "cornerR"}


def normalize(points):
    if not isinstance(points, dict) or not NEEDED.issubset(points):
        raise ValueError(f"expected points including {sorted(NEEDED)}")
    for name, point in points.items():
        if not (isinstance(point, list) and len(point) == 2 and
                all(type(v) in (int, float) and math.isfinite(v) for v in point)):
            raise ValueError(f"{name} needs two finite numbers")
    # Midpoint of each eye aperture reduces sensitivity to gaze direction.
    def centre(side):
        return [(a+b)/2 for a,b in zip(points["outer"+side], points["inner"+side])]
    (lx, ly), (rx, ry) = centre("L"), centre("R")
    dx, dy = rx-lx, ry-ly
    if dx <= 0:
        raise ValueError("use image left for L, image right for R, with distinct eyes")
    scale = 180 / (dx*dx + dy*dy)
    def transform(x, y):
        u, v = x-(lx+rx)/2, y-(ly+ry)/2
        return (scale*(u*dx+v*dy), scale*(v*dx-u*dy))
    out = {name: transform(*point) for name, point in points.items()}
    names = ("outerL", "innerL", "innerR", "outerR")
    if not all(out[a][0] < out[b][0] for a,b in zip(names, names[1:])):
        raise ValueError("check eye corner order")
    return out


def measures(p):
    x, y = p["seam"]
    (lx, ly), (rx, ry) = p["cornerL"], p["cornerR"]
    if not lx < x < rx:
        raise ValueError("mouth seam must lie between its corners")
    result = {"mouth width": rx-lx, "mouth dip": y-ly-(x-lx)*(ry-ly)/(rx-lx)}
    for name, first, last in (
        ("nose to upper lip", "noseBase", "lipTop"),
        ("lip thickness", "lipTop", "lipBottom"),
        ("upper lip height", "lipTop", "seam"),
        ("lower lip height", "seam", "lipBottom"),
        ("mouth to chin", "seam", "chin"),
    ):
        if first in p and last in p:
            result[name] = p[last][1] - p[first][1]
    for region in ("nose", "jaw"):
        if region+"L" in p and region+"R" in p:
            result[region+" width"] = p[region+"R"][0] - p[region+"L"][0]
    for side, label in (("L", "left "), ("R", "right ")):
        inner, outer = p["inner"+side], p["outer"+side]
        width = abs(outer[0] - inner[0])
        result[label+"eye span"] = width
        result[label+"tilt (deg)"] = math.degrees(math.atan2(outer[1] - inner[1], width))
        top, bottom = p.get("lidTop"+side), p.get("lidBottom"+side)
        brow, pupil = p.get("brow"+side), p.get("pupil"+side)
        if top and bottom:
            result[label+"opening"] = bottom[1] - top[1]
            if pupil:
                result[label+"pupil dy"] = pupil[1] - (top[1] + bottom[1])/2
        if top and brow:
            result[label+"brow gap"] = top[1] - brow[1]
        if pupil:
            result[label+"pupil dx"] = pupil[0] - (inner[0] + outer[0])/2
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pair", type=Path)
    args = parser.parse_args()
    try:
        doc = json.loads(args.pair.read_text(encoding="utf-8"))
        ref, candidate = (normalize(doc[k]) for k in ("reference", "candidate"))
        if ref.keys() != candidate.keys():
            raise ValueError(f"different point sets: {sorted(ref.keys() ^ candidate.keys())}")
        a, b = measures(ref), measures(candidate)
    except (ValueError, OSError, TypeError, KeyError) as error:
        parser.error(str(error))
    print("Eye centres 180 units apart. Positive offsets point right and down.")
    print("Positive tilt means the outer corner sits lower than the inner corner.")
    print(f"{'measure':20} {'ref':>8} {'result':>8} {'delta':>8}")
    for name, value in a.items():
        print(f"{name:20} {value:8.2f} {b[name]:8.2f} {b[name]-value:+8.2f}")
    errors = [(candidate[k][0]-x, candidate[k][1]-y, k) for k,(x,y) in ref.items()]
    errors.sort(key=lambda row: -math.hypot(*row[:2]))
    print(f"{'point':20} {'dx':>8} {'dy':>8} {'length':>8}")
    for dx, dy, name in errors:
        print(f"{name:20} {dx:+8.2f} {dy:+8.2f} {math.hypot(dx,dy):8.2f}")


if __name__ == "__main__":
    main()
