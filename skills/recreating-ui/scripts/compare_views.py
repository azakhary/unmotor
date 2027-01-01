"""Make a side-by-side review board with an overlay and amplified difference."""
import argparse
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", type=Path)
    parser.add_argument("actual", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--target-label", default="Selected target", help="e.g. Before repair")
    parser.add_argument("--actual-label", default="Runtime", help="e.g. After repair")
    args = parser.parse_args()
    if args.out.exists():
        parser.error("choose a new comparison filename")
    with Image.open(args.target) as image:
        target = image.convert("RGB")
    with Image.open(args.actual) as image:
        actual = image.convert("RGB")
    if abs(actual.height * target.width / actual.width - target.height) > 2:
        parser.error("different aspect ratios: capture the same viewport or crop both to corresponding landmarks")
    actual = actual.resize(target.size, Image.Resampling.LANCZOS)
    overlay = Image.blend(target, actual, 0.5)
    diff = ImageChops.difference(target, actual).point(lambda value: min(255, value * 3))
    board = Image.new("RGB", (target.width * 2, (target.height + 24) * 2), "#24272e")
    draw = ImageDraw.Draw(board)
    for index, (label, tile) in enumerate(((args.target_label, target), (args.actual_label, actual),
                                          ("50% overlay", overlay), ("Absolute difference x3", diff))):
        x, y = index % 2 * target.width, index // 2 * (target.height + 24)
        draw.text((x + 4, y + 4), label, fill="white")
        board.paste(tile, (x, y + 24))
    args.out.parent.mkdir(parents=True, exist_ok=True)
    board.save(args.out)


if __name__ == "__main__":
    main()
