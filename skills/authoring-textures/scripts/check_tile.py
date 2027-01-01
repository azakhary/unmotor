"""Compare matching opaque 8-bit tile sources. Report diagnostics without modifying the masters."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image


def pixels(path, scalar=False):
    with Image.open(path) as image:
        if image.mode not in ("RGB", "RGBA", "L", "LA") or image.convert("RGBA").getchannel("A").getextrema()[0] < 255:
            raise ValueError(f"{path.name}: supply opaque 8-bit RGB or grayscale")
        data = np.asarray(image.convert("RGB"), dtype=np.float32)
    if scalar:
        if np.percentile(np.ptp(data, axis=2), 99) > 12:
            raise ValueError(f"{path.name}: expected near-grayscale values")
        return data.mean(axis=2)
    return data


def slopes(z, span, depth):
    h, w = z.shape
    dx = (np.roll(z, 1, 1)-np.roll(z, -1, 1)) * (w * depth / (2 * span[0]))
    dy = (np.roll(z, -1, 0)-np.roll(z, 1, 0)) * (h * depth / (2 * span[1]))
    vectors = np.stack((dx, dy, np.ones_like(z)), axis=-1)
    return vectors / np.linalg.norm(vectors, axis=-1, keepdims=True)


def encode(a):
    return Image.fromarray(np.rint(a.clip(0, 255)).astype(np.uint8))


def stats(a):
    result = {"p05_median_p95": np.percentile(a, [5, 50, 95]).tolist()}
    for axis, label in [(1, "left_right"), (0, "top_bottom")]:
        strip = np.moveaxis(a, axis, 0)
        result[label] = {
            "across_edge_mae": float(np.abs(strip[0] - strip[-1]).mean()),
            "interior_mae": float(np.abs(np.diff(strip, axis=0)).mean()),
        }
    return result


def edge(a):
    dx = np.roll(a, 1, 1) - np.roll(a, -1, 1)
    dy = np.roll(a, 1, 0) - np.roll(a, -1, 0)
    strength = np.hypot(dx, dy)
    return strength * (255 / max(1., float(np.percentile(strength, 98))))


def repeat(a, path):
    thumb = encode(a)
    thumb.thumbnail((512, 512), Image.Resampling.LANCZOS)
    tile = Image.new(thumb.mode, (thumb.width * 3, thumb.height * 3))
    for i in range(9):
        tile.paste(thumb, ((i % 3)*thumb.width, (i // 3)*thumb.height))
    tile.save(path)


def check(args):
    colour = pixels(args.colour)
    height = pixels(args.height, scalar=True)
    rough = pixels(args.rough, scalar=True)
    fields = {"colour": colour, "height": height, "rough": rough}
    if args.normal:
        fields["normal"] = pixels(args.normal)
    h, w = height.shape
    if min(h, w) < 4 or any(a.shape[:2] != (h, w) for a in fields.values()):
        raise ValueError("all registered maps must have the same dimensions and be at least 4x4")
    report = {k: stats(v) for k, v in fields.items()}
    report.update(size=[w, h], metres=args.span, depth_metres=args.depth)
    derived = slopes(height / 255., args.span, args.depth)
    if args.normal:
        vectors = fields["normal"] / 127.5 - 1.
        norm = np.linalg.norm(vectors, axis=-1)
        report["normal"]["length_p05_median_p95"] = np.percentile(norm, [5, 50, 95]).tolist()
        report["normal"]["back_facing_fraction"] = float((vectors[:, :, 2] < 0).mean())
        vectors /= norm[:, :, None]
        for sign, label in [(1, "as_is"), (-1, "invert_green")]:
            dot = np.sum(derived * vectors * [1, sign, 1], axis=-1)
            error = np.degrees(np.arccos(np.clip(dot, -1., 1.)))
            report["normal"][label + "_angle_median_p95"] = np.percentile(error, [50, 95]).tolist()
    args.out.mkdir(parents=True, exist_ok=False)
    # Red = paint edges. Cyan = edges of the scalar map. Shared edges become white.
    paint_edges = edge(colour @ np.array([.26, .62, .12], dtype=np.float32))
    for field, name in [(height, "registration.png"), (rough, "registration-rough.png")]:
        edges = edge(field)
        encode(np.stack((paint_edges, edges, edges), axis=2)).save(args.out / name)
    encode((derived + 1.) * 127.5).save(args.out / "normal-from-height.png")
    for name, field in fields.items():
        repeat(field, args.out / ("repeat.png" if name == "colour" else f"repeat-{name}.png"))
    (args.out / "tile.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    for name in ("colour", "height", "rough", "out"):
        cli.add_argument(name, type=Path)
    cli.add_argument("--normal", type=Path)
    cli.add_argument("--span", nargs=2, required=True, type=float, metavar=("WIDTH_M", "HEIGHT_M"))
    cli.add_argument("--depth", required=True, type=float, help="metres from black to white")
    options = cli.parse_args()
    if not all(np.isfinite(x) and x > 0 for x in [options.depth, *options.span]):
        cli.error("supply positive finite spans and depth")
    try:
        check(options)
    except (ValueError, OSError) as error:
        cli.error(str(error))
