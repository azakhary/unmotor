"""Match source frames to game time. Both clocks are in seconds, indices start at zero."""
import argparse
from bisect import bisect_left
import csv
import json
import math
from pathlib import Path
import sys


def finite(number):
    return type(number) in (int, float) and math.isfinite(number) and number >= 0


def increasing(series):
    return all(finite(v) for v in series) and all(a < b for a, b in zip(series, series[1:]))


def load_map(path):
    obj = json.loads(path.read_text(encoding="utf8"))
    pairs = obj["map"]
    if len(pairs) < 2 or not all(isinstance(pair, list) and len(pair) == 2 for pair in pairs):
        raise ValueError("Need two or more [source second, game second] pairs")
    source, game = zip(*pairs)
    if not increasing(source) or not increasing(game):
        raise ValueError("Each clock must be nonnegative and strictly increasing")
    if (not finite(obj["length"]) or not finite(obj["contact"]) or game[0] != 0
            or game[-1] != obj["length"] or obj["contact"] not in game):
        raise ValueError("Game anchors must include zero, exact contact and end at length")
    return source, game, obj["contact"]


def nearest(times, t):
    i = bisect_left(times, t)
    if i == 0 or i < len(times) and times[i] - t <= t - times[i - 1]:
        return i
    return i - 1


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("anchors", type=Path)
    parser.add_argument("times", help="Comma-separated game seconds, 'anchors', or 'playback' for 60 Hz")
    clock = parser.add_mutually_exclusive_group(required=True)
    clock.add_argument("--fps", type=float, help="Source rate for constant frame rate only")
    clock.add_argument("--frames", type=Path, help="frames.csv from the reference board")
    parser.add_argument("--sheet", action="store_true", help="Print lab --times at the first 60 Hz step on or after each instant")
    opts = parser.parse_args()
    try:
        source, game, contact = load_map(opts.anchors)
        if opts.times == "playback":
            times = [i / 60 for i in range(math.ceil(game[-1] * 60))]
        else:
            times = game if opts.times == "anchors" else [float(x) for x in opts.times.split(",")]
        if not times or not increasing(times) or times[-1] > game[-1]:
            raise ValueError("Choose increasing times in the game interval")
        if opts.frames:
            with opts.frames.open(encoding="utf8", newline="") as file:
                rows = list(csv.DictReader(file))
            pts = [float(row["seconds"]) for row in rows]
            if not pts or not increasing(pts) or [int(r["frame"]) for r in rows] != list(range(len(rows))):
                raise ValueError("Expected consecutive frame indices and increasing timestamps")
            # Sample anchors often round to the nearest millisecond.
            if source[-1] > pts[-1] + .001:
                raise ValueError("Clip ends before the last source anchor")
        elif not finite(opts.fps) or not opts.fps:
            raise ValueError("Expected positive source fps")
        if opts.sheet:
            # cast.ts advances in whole ticks. Asking for .36 returns .35, one step before contact.
            ticks = dict.fromkeys(math.ceil(t * 60 - 1e-9) for t in times)
            print(",".join(f"{tick/60:.9g}" for tick in ticks))
            return
        out = csv.writer(sys.stdout, lineterminator="\n")
        out.writerow(["game_s", "after_contact_s", "source_s", "frame", "sample_s"])
        for t in times:
            i = max(1, bisect_left(game, t))
            fraction = (t - game[i - 1]) / (game[i] - game[i - 1])
            s = source[i - 1] + fraction * (source[i] - source[i - 1])
            if opts.frames:
                frame = nearest(pts, s)
                sample = pts[frame]
            else:
                frame = math.floor(s * opts.fps + .5)
                sample = frame / opts.fps
            out.writerow([f"{t:.6f}", f"{t-contact:.6f}", f"{s:.6f}", frame, f"{sample:.6f}"])
    except (OSError, KeyError, TypeError, ValueError, OverflowError, csv.Error) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
