"""Convert an opaque magenta-backed sheet to RGBA before extracting individual cells."""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_propagation


def unmix(source):
    if source.getchannel("A").getextrema()[0] != 255:
        raise ValueError("expected an opaque sheet")
    rgba = np.array(source)
    excess = np.minimum(rgba[..., 0], rgba[..., 2]).astype(np.int16) - rgba[..., 1]
    seed = excess > 185
    if not seed.any():
        raise ValueError("no clear magenta pixels")
    # Start inside enclosed handle holes too. A dark contour isolates purple paint.
    mask = binary_propagation(seed, mask=excess >= 26)
    if mask.all():
        raise ValueError("entire sheet classified as background")
    # Work in strips so a 4K source does not need several whole float copies.
    for start in range(0, source.height, 128):
        block = slice(start, start + 128)
        a = np.clip(1 - (excess[block].astype(np.float32) - 8) / 228, 0, 1)
        a[~mask[block]] = 1
        a[a < .06] = 0
        rgba[block, :, 3] = np.rint(255 * a)
        for k, key in enumerate((255, 0, 255)):
            mixed = rgba[block, :, k]
            clean = (mixed - (1-a)*key) / np.maximum(a, .06)
            mixed[:] = np.where(a > 0, np.rint(np.clip(clean, 0, 255)), 0)
    return Image.fromarray(rgba)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path)
    cli.add_argument("out", type=Path, help="new PNG name")
    args = cli.parse_args()
    if args.out.suffix.lower() != ".png":
        cli.error("output must be a PNG")
    try:
        with Image.open(args.source) as original:
            cut = unmix(original.convert("RGBA"))
        with args.out.open("xb") as dest:
            cut.save(dest, "PNG")
    except (OSError, ValueError) as error:
        cli.error(str(error))
