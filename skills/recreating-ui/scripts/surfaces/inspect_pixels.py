"""Inspect a source preview with a coordinate grid, nearest zoom or scanline color runs."""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.dont_write_bytecode = True
from measure import bands, hexc, print_bands


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image", type=Path)
    commands = parser.add_subparsers(dest="command", required=True)
    for name in ("grid", "zoom"):
        view = commands.add_parser(name)
        view.add_argument("--out", type=Path, required=True)
        view.add_argument("--box", nargs=4, type=int, metavar=("X0", "Y0", "X1", "Y1"))
        view.add_argument("--scale", type=int, default=1 if name == "grid" else 4)
        if name == "grid":
            view.add_argument("--step", type=int, default=50)
    scan = commands.add_parser("scan")
    scan.add_argument("axis", choices=("h", "v"))
    scan.add_argument("fixed", type=int)
    scan.add_argument("start", type=int)
    scan.add_argument("end", type=int)
    scan.add_argument("--tolerance", type=float, default=9)
    scan.add_argument("--pixels", action="store_true", help="print each RGB triplet instead of runs")
    args = parser.parse_args()
    try:
        with Image.open(args.image) as source:
            img = source.convert("RGB")
        if args.command == "scan":
            length, cross = img.size if args.axis == "h" else img.size[::-1]
            if not (0 <= args.fixed < cross and 0 <= args.start < args.end <= length and args.tolerance >= 0):
                raise ValueError("invalid scan bounds or tolerance")
            pixels = np.asarray(img)
            if args.pixels:
                for n in range(args.start, args.end):
                    color = pixels[args.fixed, n] if args.axis == "h" else pixels[n, args.fixed]
                    print(n, *color, hexc(color))
            else:
                print_bands(bands(pixels, args.axis, args.fixed, args.start, args.end, args.tolerance))
            return
        x0, y0, x1, y1 = args.box or (0, 0, *img.size)
        if not (0 <= x0 < x1 <= img.width and 0 <= y0 < y1 <= img.height and args.scale >= 1):
            raise ValueError("invalid box or scale")
        view = img.crop((x0, y0, x1, y1)).resize(((x1-x0)*args.scale, (y1-y0)*args.scale), Image.Resampling.NEAREST)
        if args.command == "grid":
            if args.step < 1:
                raise ValueError("grid step must be positive")
            draw = ImageDraw.Draw(view)
            for x in range(x0 + (-x0 % args.step), x1, args.step):
                px = (x - x0) * args.scale
                draw.line((px, 0, px, view.height), fill="#00ffff")
                draw.text((px + 1, 0), str(x), fill="#ffff00", stroke_width=1, stroke_fill="#303030")
            for y in range(y0 + (-y0 % args.step), y1, args.step):
                py = (y - y0) * args.scale
                draw.line((0, py, view.width, py), fill="#ff00ff")
                draw.text((0, py + 1), str(y), fill="#ffff00", stroke_width=1, stroke_fill="#303030")
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with args.out.open("xb") as handle:
            view.save(handle, format="PNG")
    except (OSError, ValueError) as error:
        parser.exit(2, f"{parser.prog}: {error}\n")


if __name__ == "__main__":
    main()
