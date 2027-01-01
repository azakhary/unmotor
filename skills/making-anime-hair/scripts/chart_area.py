"""Measure area loss to self-overlap in each unmirrored UV chart. No export."""
import argparse
import importlib
import math
from pathlib import Path
import sys


def area_report(points, faces, rows):
    """Union area by horizontal cuts, summed area by cross products."""
    low = min(p[1] for p in points)
    dy = (max(p[1] for p in points) - low) / rows
    if dy <= 0:
        raise ValueError("flat or empty chart")
    strips = [[] for _ in range(rows)]
    area = negative = 0
    for i, j, k in faces:
        a, b, c = points[i], points[j], points[k]
        twice = (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
        area += abs(twice) / 2
        negative += max(-twice, 0) / 2
        if not twice:
            continue
        a, b, c = sorted([a, b, c], key=lambda p: p[1])
        # Half-open edges prevent double hits at a vertex on the scanline.
        first = max(0, math.ceil((a[1] - low) / dy - .5))
        stop = min(rows, math.ceil((c[1] - low) / dy - .5))
        for row in range(first, stop):
            y = low + (row + .5) * dy
            u, v = (a, b) if y < b[1] else (b, c)
            if v[1] == u[1]:
                continue
            x0 = a[0] + (y - a[1]) * (c[0] - a[0]) / (c[1] - a[1])
            x1 = u[0] + (y - u[1]) * (v[0] - u[0]) / (v[1] - u[1])
            strips[row].append((min(x0, x1), max(x0, x1)))
    covered = 0
    for spans in strips:
        end = -math.inf
        for left, right in sorted(spans):
            covered += max(0, right - max(left, end)) * dy
            end = max(end, right)
    if not covered:
        raise ValueError("no measurable area")
    return area / covered, negative / area


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("plan", nargs="?", help="trusted Python module in tools/characters/hair/plans")
    p.add_argument("--root", type=Path, default=Path.cwd())
    p.add_argument("--rows", type=int, default=2048)
    p.add_argument("--demo", action="store_true", help="use two synthetic charts without dependencies")
    args = p.parse_args()
    if args.rows < 2 or args.demo == bool(args.plan):
        p.error("provide either --demo or one plan, and at least two rows")
    if args.demo:
        square = [(0, 0), (1, 0), (1, 1), (0, 1)]
        pair = [(0, 1, 2), (0, 2, 3)]
        charts = [("square", square, pair), ("overlap", square, pair + [(0, 2, 1)])]
    else:
        path = args.root.resolve() / "tools/characters/hair"
        if not args.plan.isidentifier() or not (path / "plans" / (args.plan + ".py")).is_file():
            p.error("plan module missing")
        sys.path[:0] = [str(path), str(path / "plans")]
        import build
        hair = build.Hair(importlib.import_module(args.plan))
        charts = [(name, chart.U.tolist(), chart.F.tolist()) for name, chart in hair.charts.items()]
    for name, vertices, faces in charts:
        ratio, flipped = area_report(vertices, faces, args.rows)
        print(f"{name}: sum/union={ratio:.5f} reversed area={flipped:.3%}")


if __name__ == "__main__":
    main()
