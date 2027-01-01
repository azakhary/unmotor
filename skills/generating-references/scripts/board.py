"""Extract a short local reference video into numbered stills and a portable index."""
import argparse
import csv
import json
from pathlib import Path
import subprocess
import math
import sys


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    parser.add_argument("folder", type=Path, help="New destination only")
    parser.add_argument("--max-frames", type=int, default=360, help="Refuse longer clips")
    opts = parser.parse_args()
    if not opts.clip.is_file() or opts.max_frames <= 0:
        parser.error("Provide a local clip and positive frame limit")
    source = str(opts.clip.resolve())
    dest = opts.folder.resolve()
    if dest.exists():
        parser.error("Choose a new folder")
    command = ["ffprobe", "-v", "error", "-select_streams", "v:0", "-read_intervals",
               f"%+#{opts.max_frames + 1}", "-show_entries", "frame=best_effort_timestamp_time",
               "-of", "json", source]
    frames = json.loads(subprocess.check_output(command))["frames"]
    if not frames or len(frames) > opts.max_frames:
        parser.error("No frames or clip exceeds limit. Use a short, local study clip")
    raw = [float(f["best_effort_timestamp_time"]) for f in frames]
    times = [t - raw[0] for t in raw]
    if any(not math.isfinite(t) for t in times) or any(x >= y for x, y in zip(times, times[1:])):
        parser.error("Need strictly increasing presentation timestamps")
    dest.mkdir(parents=True)
    subprocess.run(["ffmpeg", "-nostdin", "-n", "-v", "error", "-i", source, "-map", "0:v:0",
                    "-an", "-sn", "-dn", "-fps_mode", "passthrough", "-frames:v",
                    str(opts.max_frames + 1), "-start_number", "0", "-q:v", "2", "%05d.jpg"],
                   check=True, cwd=dest)
    files = [f"{i:05d}.jpg" for i in range(len(times))]
    if sorted(f.name for f in dest.glob("*.jpg")) != files:
        raise ValueError("Incomplete board. Inspect decoded count, clip length and timestamps")
    with (dest / "frames.csv").open("x", newline="", encoding="utf8") as out:
        rows = csv.writer(out)
        rows.writerow(["frame", "seconds", "file"])
        rows.writerows((i, f"{times[i]:.6f}", f) for i, f in enumerate(files))
    with (dest / "index.html").open("x", encoding="utf8") as out:
        out.write("""<!doctype html><meta charset="utf-8"><title>Reference frames</title>
<style>body{background:#171921;color:#eee;font:14px monospace}main{display:grid;
grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:12px}
img{display:block;width:100%}a{color:inherit;text-decoration:none}</style>
<h1>Reference frames</h1><p>Zero-based frames · seconds since first picture · open for full size</p><main>""")
        for i, file in enumerate(files):
            out.write(f'<a href="{file}"><img loading="lazy" alt="Frame {i}" src="{file}">'
                      f'#{i} · {times[i]:.4f} s</a>\n')
        out.write("</main>")
    print(f"{len(files)} frames. Open index.html in the destination folder.")


if __name__ == "__main__":
    try:
        run()
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        sys.exit(f"Board failed. Do not rely on partial output. {error}")
