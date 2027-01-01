#!/usr/bin/env python3
"""Extract generated sheet cells, bake a mirrored-cap patch, or validate and strip patch guides."""
import argparse
import hashlib
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path

from PIL import Image
sys.dont_write_bytecode = True
from ninepatch import clean_cap, read_guides


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def points(stops, pixels):
    if (not isinstance(stops, list) or len(stops) < 2 or
            any(type(n) not in (float, int) or not 0 <= n <= 1 for n in stops) or
            stops[0] != 0 or stops[-1] != 1):
        raise ValueError("stops must be fractions spanning 0 to 1")
    result = [int(n * pixels) for n in stops]
    if any(a >= b for a, b in zip(result, result[1:])):
        raise ValueError("gutters must increase and each cell must have area")
    return result


def integer(value, lo, hi, label):
    if type(value) is not int or not lo <= value <= hi:
        raise ValueError(f"{label} must be an integer in {lo}–{hi}")
    return value


def transparent(art, desc):
    if art.getchannel("A").getextrema()[0] != 0:
        raise ValueError(f"{desc} lacks a fully transparent background")
    if art.getchannel("A").getbbox() is None:
        raise ValueError(f"{desc} is empty")


def sheet(source, spec, base, dest):
    transparent(source, "sheet")
    xs, ys = points(spec["columnStops"], source.width), points(spec["rowStops"], source.height)
    cols, rows = len(xs) - 1, len(ys) - 1
    names, replacements = spec["cells"], spec.get("overrides", {})
    if not isinstance(names, list) or len(names) != cols * rows:
        raise ValueError("cell count must match the gutter grid; use null for unused cells")
    used = [n for n in names if n is not None]
    if not used or any(not isinstance(n, str) or not re.fullmatch(r"[A-Za-z0-9_-]+", n) for n in used):
        raise ValueError("each occupied cell needs a safe filename stem")
    if len(set(n.lower() for n in used)) != len(used) or not isinstance(replacements, dict) or not set(replacements) <= set(used):
        raise ValueError("cell names must be unique and all overrides must name a cell")
    canvas = integer(spec["canvas"], 1, 8192, "canvas")
    fit = integer(spec["fit"], 1, canvas, "fit")
    threshold = integer(spec.get("boundsAlpha", 64), 1, 254, "boundsAlpha")
    dust = integer(spec.get("clearBelow", 32), 0, threshold, "clearBelow")
    inset = integer(spec.get("edgeMargin", 2), 1, 8192, "edgeMargin")
    pad = integer(spec.get("cropPadding", 2), 0, 8192, "cropPadding")

    records = []
    for index, name in enumerate(names):
        if name is None:
            continue
        out = dest / f"{name}.png"
        col, row = index % cols, index // cols
        cellbox = (xs[col], ys[row], xs[col + 1], ys[row + 1])
        record = {"name": name, "cell": index, "cellBoundsXYXY": cellbox}
        if name in replacements:
            path = base / replacements[name]
            with Image.open(path) as replacement:
                if replacement.format != "PNG" or replacement.size != (canvas, canvas):
                    raise ValueError(f"{name}: override needs a canvas-sized PNG")
                transparent(replacement.convert("RGBA"), name)
            shutil.copyfile(path, out)
            record.update(override=replacements[name], overrideSha256=digest(path))
        else:
            cell = source.crop(cellbox)
            alpha = cell.getchannel("A")
            bbox = alpha.point(lambda a: 255 if a > threshold else 0).getbbox()
            if not bbox:
                raise ValueError(f"{name}: empty cell")
            l, t, r, b = bbox
            if min(l, t, cell.width - r, cell.height - b) < inset:
                raise ValueError(f"{name}: art touches a gutter; inspect the source and revise the stops")
            cutbox = (max(0, l-pad), max(0, t-pad), min(cell.width, r+pad), min(cell.height, b+pad))
            crop = cell.crop(cutbox)
            crop.putalpha(crop.getchannel("A").point(lambda a: 0 if a < dust else a))
            ratio = fit / max(crop.size)
            resized = crop.resize(tuple(max(1, round(n*ratio)) for n in crop.size), Image.Resampling.LANCZOS)
            normalized = Image.new("RGBA", (canvas, canvas))
            normalized.paste(resized, ((canvas-resized.width)//2, (canvas-resized.height)//2))
            normalized.save(out)
            record["cropXYXY"] = [cutbox[0]+cellbox[0], cutbox[1]+cellbox[1],
                                  cutbox[2]+cellbox[0], cutbox[3]+cellbox[1]]
        record["outputSha256"] = digest(out)
        records.append(record)
    return {"icons": records}


def execute(mode, src_path, spec_path, dest):
    if dest.exists():
        raise ValueError("output must be a new directory; choose a fresh name")
    spec = json.loads(spec_path.read_text()) if spec_path else {}
    if not isinstance(spec, dict):
        raise ValueError("spec must be a JSON object")
    with Image.open(src_path) as img:
        source = img.convert("RGBA")
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent, prefix=".extract-") as tmp:
        stage = Path(tmp) / "out"
        stage.mkdir()
        if mode == "sheet":
            result = sheet(source, spec, spec_path.parent, stage)
        else:
            frame = clean_cap(source, spec) if mode == "cap" else source
            inner, result = read_guides(frame)
            inner.save(stage / "texture.png")
            if mode == "cap":
                frame.save(stage / "surface.9.png")
        result.update(mode=mode, source=src_path.name, sourceSha256=digest(src_path), sourceSize=source.size)
        if spec_path:
            result.update(spec=spec, specSha256=digest(spec_path))
        (stage / "metadata.json").write_text(json.dumps(result, indent=2) + "\n")
        stage.rename(dest)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    modes = cli.add_subparsers(dest="mode", required=True)
    for name, helptext in (("sheet", "extract a transparent sheet"), ("cap", "bake one mirrored surface"),
                            ("strip", "validate a bordered patch, strip guides and emit insets")):
        cmd = modes.add_parser(name, help=helptext)
        cmd.add_argument("--source", type=Path, required=True)
        if name != "strip":
            cmd.add_argument("--spec", type=Path, required=True)
        cmd.add_argument("--out", type=Path, required=True, help="new destination directory")
    args = cli.parse_args()
    try:
        execute(args.mode, args.source, getattr(args, "spec", None), args.out)
    except (ValueError, OSError, KeyError, TypeError) as error:
        cli.exit(2, f"extraction failed: {error}\n")


if __name__ == "__main__":
    main()
