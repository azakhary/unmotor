#!/usr/bin/env python3
"""Pack untrimmed UI sprites into bounded PixiJS pages and preserve slice metadata."""
import argparse
import json
import math
from pathlib import Path
import re
import sys
import tempfile

from PIL import Image

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "extract"))
from ninepatch import insets, read_guides


def read_item(item, root, limit):
    alias = item["alias"]
    if not isinstance(alias, str) or not re.fullmatch(r"[A-Za-z0-9_-]+(?:[./:][A-Za-z0-9_-]+)*", alias) or alias in {
        "__proto__", "constructor", "prototype", "toString", "hasOwnProperty"
    }:
        raise ValueError(f"invalid frame alias: {alias!r}")
    path = root / item["path"]
    kind = item["kind"]
    density = item["pixelsPerUnit"]
    if type(density) not in (float, int) or not math.isfinite(density) or density <= 0:
        raise ValueError(f"{alias}: pixelsPerUnit must be finite and positive")
    if kind not in ("panel", "band", "fixed"):
        raise ValueError(f"{alias}: kind must be panel, band or fixed")
    with Image.open(path) as opened:
        if opened.format != "PNG":
            raise ValueError(f"{alias}: expected PNG")
        if max(opened.size) > limit + 2:
            raise ValueError(f"{alias}: frame exceeds page limit")
        image = opened.convert("RGBA")
    details = dict(kind=kind, pixelsPerUnit=density)
    borders = item.get("insets")
    if path.name.endswith(".9.png"):
        if kind == "fixed":
            raise ValueError(f"{alias}: guided textures require panel or band")
        image, guides = read_guides(image)
        if borders is not None and borders != guides["fixedInsets"]:
            raise ValueError(f"{alias}: declared insets disagree with guide pixels")
        borders = guides["fixedInsets"]
        if "contentInsets" in guides:
            details["contentInsets"] = guides["contentInsets"]
    if kind == "fixed" and borders is not None:
        raise ValueError(f"{alias}: fixed sprites do not take insets")
    if kind != "fixed":
        details["insets"] = insets(borders, *image.size)
    if max(image.size) + 4 > limit:
        raise ValueError(f"{alias}: frame and 2px gutter per side exceed page limit")
    details["size"] = image.size
    return alias, image, details


def extrude(sprite):
    """Duplicate the edge and corner pixels once without blending transparency."""
    w, h = sprite.size
    tile = Image.new("RGBA", (w + 2, h + 2))
    tile.paste(sprite, (1, 1))
    tile.paste(sprite.crop((0, 0, 1, h)), (0, 1))
    tile.paste(sprite.crop((w - 1, 0, w, h)), (w + 1, 1))
    tile.paste(tile.crop((0, 1, w + 2, 2)), (0, 0))
    tile.paste(tile.crop((0, h, w + 2, h + 1)), (0, h + 1))
    return tile


def save_page(page_number, placements, out):
    width = max(x + sprite.width + 4 for _, sprite, x, y in placements)
    height = max(y + sprite.height + 4 for _, sprite, x, y in placements)
    page = Image.new("RGBA", (width, height))
    frames = {}
    for alias, sprite, x, y in placements:
        page.paste(extrude(sprite), (x + 1, y + 1))
        frames[alias] = dict(frame=dict(x=x+2, y=y+2, w=sprite.width, h=sprite.height),
                             rotated=False, trimmed=False, sourceSize=dict(w=sprite.width, h=sprite.height))
    stem = f"ui-{page_number:02d}"
    page.save(out / f"{stem}.png")
    sheet = dict(frames=frames, meta=dict(image=f"{stem}.png", scale="1", size=dict(w=width, h=height)))
    (out / f"{stem}.json").write_text(json.dumps(sheet, indent=2) + "\n")
    return f"{stem}.json"


def pack(manifest, out, limit):
    if out.exists() or not 5 <= limit <= 8192:
        raise ValueError("use a new output directory and --max-page between 5 and 8192")
    entries = json.loads(manifest.read_text())["assets"]
    if not isinstance(entries, list) or not entries:
        raise ValueError("assets must be a nonempty list")
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        stage = Path(tmp) / "out"
        stage.mkdir()
        pages, records, placements = [], {}, []
        x = y = shelf_height = 0
        for item in sorted(entries, key=lambda entry: entry["alias"]):
            alias, sprite, details = read_item(item, manifest.parent, limit)
            if alias in records:
                raise ValueError(f"{alias}: duplicate alias")
            cell_width, cell_height = sprite.width + 4, sprite.height + 4
            if x + cell_width > limit:
                x, y, shelf_height = 0, y + shelf_height, 0
            if y + cell_height > limit:
                pages.append(save_page(len(pages), placements, stage))
                placements = []
                x = y = shelf_height = 0
            records[alias] = dict(page=len(pages), **details)
            placements.append((alias, sprite, x, y))
            x += cell_width
            shelf_height = max(shelf_height, cell_height)
        pages.append(save_page(len(pages), placements, stage))
        (stage / "kit.json").write_text(json.dumps(dict(pages=pages, assets=records), indent=2) + "\n")
        stage.rename(out)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("manifest", type=Path)
    cli.add_argument("out", type=Path)
    cli.add_argument("--max-page", type=int, default=2048, help="maximum physical pixels per side")
    args = cli.parse_args()
    try:
        pack(args.manifest, args.out, args.max_page)
    except (ValueError, OSError, KeyError, TypeError) as error:
        cli.exit(2, f"atlas packing failed: {error}\n")
