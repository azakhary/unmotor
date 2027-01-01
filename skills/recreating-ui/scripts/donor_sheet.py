"""Make a numbered image-input sheet and a slot map from selected shipping assets."""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path, help="JSON array of alias, slot and file (relative to manifest)")
    parser.add_argument("out", type=Path, help="New PNG path. A sibling .json records each slot.")
    parser.add_argument("--cell-width", type=int, default=192, help="increase for wide button or panel specimens")
    parser.add_argument("--art-height", type=int, default=132, help="height available for art above each label")
    args = parser.parse_args()
    if not 32 <= args.cell_width <= 2048 or not 16 <= args.art_height <= 2048:
        parser.error("choose a cell width of 32–2048 and art height of 16–2048 pixels")
    if args.out.suffix.lower() != ".png":
        parser.error("output must be a .png")
    receipt = args.out.with_suffix(".json")
    if args.out.exists() or receipt.exists():
        parser.error("choose a new output name for this version")
    items = json.loads(args.manifest.read_text())
    if not isinstance(items, list) or not items:
        parser.error("provide at least one asset")
    columns = min(4, len(items))
    width, height = args.cell_width, args.art_height + 42
    sheet = Image.new("RGB", (columns * width, (len(items) + columns - 1) // columns * height), "#e3e4e6")
    pen = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=15)
    records = []
    for number, entry in enumerate(items, 1):
        if not isinstance(entry, dict) or not all(isinstance(entry.get(k), str) and entry[k].strip() for k in ("alias", "slot", "file")):
            parser.error(f"item {number} requires nonempty alias, slot and file")
        path = args.manifest.parent / entry["file"]
        with Image.open(path) as image:
            art = image.convert("RGBA")
        source_size = art.size
        art.thumbnail((width - 16, height - 42), Image.Resampling.LANCZOS)
        x, y = (number - 1) % columns * width, (number - 1) // columns * height
        sheet.paste(art, (x + (width - art.width) // 2, y + (height - 34 - art.height) // 2), art)
        label = f'{number}. {entry["slot"]}'
        if pen.textlength(label, font=font) > width - 8:
            label = str(number)
        pen.text((x + width / 2, y + height - 18), label, font=font, fill="#152031", anchor="mm")
        records.append({**entry, "number": number, "source_size": source_size,
                        "sha256": hashlib.sha256(path.read_bytes()).hexdigest()})
    args.out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(args.out)
    receipt.write_text(json.dumps(records, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
