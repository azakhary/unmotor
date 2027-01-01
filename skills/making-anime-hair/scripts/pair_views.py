"""Check a traced front/back and side path before using FS or BS in a hair plan."""
import argparse
import json
import math
from pathlib import Path
import sys

WIDTH_MM = {"head": 360, "bust": 560, "long": 900}


def numbers(row, length):
    if not isinstance(row, list) or len(row) != length or not all(
        type(x) in (float, int) and math.isfinite(x) for x in row
    ):
        raise ValueError(f"expected {length} finite numbers per observation")
    return row


def project(x_offset, depth_offset, turn):
    angle = math.radians(turn)
    return 512 + x_offset * math.cos(angle) + depth_offset * math.sin(angle)


def trace(data, limit, emit_path=True):
    frame, pair, even, points = (data[k] for k in ("frame", "pair", "even", "points"))
    if frame not in WIDTH_MM or pair not in ("FS", "BS") or type(even) is not bool:
        raise ValueError("use head/bust/long, FS/BS and a boolean even")
    if not isinstance(points, list) or len(points) < 2:
        raise ValueError("supply at least two observations")
    scale = WIDTH_MM[frame] / 1024
    print(f"{pair}  {frame}  {scale:.4f} mm/px  tolerance {limit:g} mm")
    path, failed = [], False
    for i, point in enumerate(points):
        a, y = numbers(point["primary"], 2)
        s, v = numbers(point["side"], 2)
        # In even BS the back is traced on its left, as a reflected copy.
        x = (a - 512) * (1 if pair == "FS" else -1)
        if even:
            x = -abs(x)
        z = s - 512
        turn = 45 if even else -90
        error = abs(y - v)
        info = f"row difference {error * scale:.2f} mm"
        if "check" in point:
            turn, cx, cy = numbers(point["check"], 3)
            expected = project(x, z, turn)
            residual = math.hypot(cx - expected, cy - y)
            info += f", check error {residual * scale:.2f} mm"
            error = max(error, residual)
        info += f", expected at {turn:g}° ({project(x, z, turn):.1f}, {y:g})"
        bad = error * scale > limit or (even and a > 512)
        if even and a > 512:
            info += ", primary right of centre on a mirrored plan"
        if path and path[-1] == (a, s, y):
            bad = True
            info += ", duplicate path point"
        print("RETRACE" if bad else "     ok", point.get("label", i), info)
        failed |= bad
        path.append((a, s, y))
    if emit_path and not failed:
        print("way =", repr((pair, path)))
    return int(failed)


def compare(target, candidate, limit):
    """Keep registration fixed. Report corrections in the two plan views, never a global alignment."""
    for key in ("frame", "pair", "even"):
        if candidate[key] != target[key]:
            raise ValueError(f"mismatched {key}")
    scale = WIDTH_MM[target["frame"]] / 1024
    labels = [p["label"] for p in target["points"]]
    if len(set(labels)) != len(labels) or labels != [p["label"] for p in candidate["points"]]:
        raise ValueError("supply the same unique labels in path order")
    failed = False
    for want, got in zip(target["points"], candidate["points"]):
        deltas = []
        for view in ("primary", "side"):
            x, y = numbers(want[view], 2)
            a, b = numbers(got[view], 2)
            deltas.append(((x-a)*scale, (y-b)*scale))
        bad = max(math.hypot(*d) for d in deltas) > limit
        failed |= bad
        print("ADJUST" if bad else "  hold", want["label"], want.get("control", ""),
              *(f"{v} ({x:+.2f}, {y:+.2f}) mm" for v, (x, y) in zip(("primary", "side"), deltas)))
    return int(failed)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("trace", type=Path)
    p.add_argument("--mm", type=float, default=3, help="diagnostic tolerance in millimetres")
    p.add_argument("--against", type=Path, help="matched candidate trace, signed moves toward the target")
    a = p.parse_args()
    if not math.isfinite(a.mm) or a.mm < 0:
        p.error("--mm needs a nonnegative finite value")
    try:
        target = json.loads(a.trace.read_text(encoding="utf-8"))
        if not a.against:
            return trace(target, a.mm)
        candidate = json.loads(a.against.read_text(encoding="utf-8"))
        for label, data in (("Target", target), ("Candidate", candidate)):
            print(label)
            if trace(data, a.mm, emit_path=False):
                return 1
        print("Target minus candidate, positive right and down in each sheet")
        return compare(target, candidate, a.mm)
    except (ValueError, OSError, TypeError, KeyError, OverflowError) as error:
        p.error(str(error))


if __name__ == "__main__":
    sys.exit(main())
