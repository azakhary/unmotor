"""Report NPC per-garment dye pairs, base layers and fabric tiles from local manifests."""
import argparse
import json
from pathlib import Path
import re
import sys

BASE = {"linen-wrap", "linen-briefs", "man-linen-shorts"}


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def automatic(worn, sex):
    # characters/npc/person.ts:cut and characters/clothes/base.ts:withBase.
    chest = hips = False
    for piece in worn:
        name = piece["id"]
        slot = "bottom" if "leggings" in name else piece["slot"]
        if name in BASE:
            raise ValueError("provide chosen outer pieces only, remove explicit base IDs")
        chest |= slot in {"top", "dress", "chest"}
        wraps = re.search("trousers|shorts|overalls|joggers|leggings", name)
        if sex == "woman":
            hips |= slot == "swimwear" or (slot == "bottom" and bool(wraps))
        else:
            hips |= slot == "bottom"
    if sex == "woman" and not chest:
        yield "linen-wrap"
    if not hips:
        yield "linen-briefs" if sex == "woman" else "man-linen-shorts"


def fabrics(table, piece):
    if not table or piece["slot"] in {"hair", "beard"}:
        return []
    forced = {id_: name for name, ids in table["garments"].items() for id_ in ids.split()}
    override = forced.get(piece["id"].removeprefix("man-"))
    cloth = {c["part"]: c["cloth"] for c in piece.get("cloth", [])}
    found = []
    for part in piece["parts"]:
        material = cloth.get(part["name"])
        tile = table["cloths"].get(material)
        if tile and material != "leather" and override:
            tile = override
        found.append(tile or "none")
    return sorted(set(found))


def report(args):
    recipe = read(args.recipe)
    sex = recipe["sex"]
    if sex not in ("woman", "man"):
        raise ValueError("expected sex man or woman")
    folder = args.root / "output/character-lab/npc/pieces"
    table = args.root / "data/characters/fabrics.json"
    table = read(table) if table.is_file() else None

    def load(name):
        if not re.fullmatch(r"[a-zA-Z0-9_-]+", name):
            raise ValueError("invalid piece id")
        piece = read(folder / name / "piece.json")
        if piece["id"] != name or piece["on"] != sex:
            raise ValueError(f"{name} mismatched id or fit, expected {sex}")
        return piece

    chosen = [load(w["id"]) for w in recipe["clothes"]]
    bases = list(automatic(chosen, sex))
    pieces = chosen + [load(name) for name in bases]
    style = recipe["hair"]["style"]
    if style and not args.external_hair:
        pieces.append(load(("man-" if sex == "man" else "") + style))
    if recipe.get("beard"):
        pieces.append(load(recipe["beard"]["style"]))
    if len({p["id"] for p in pieces}) != len(pieces):
        raise ValueError("duplicate garment in outfit")
    total = faces = 0
    for piece in sorted(pieces, key=lambda p: p["layer"]):
        keys = list(dict.fromkeys((p["dye"], p.get("second") or "") for p in piece["parts"]))
        if not keys:
            raise ValueError(f"{piece['id']} has no dye pairs")
        total += len(keys)
        faces += piece["triangles"]
        names = " ".join(a + "/" + b for a, b in keys)
        tiles = ",".join(fabrics(table, piece)) or "-"
        mark = " [base]" if piece["id"] in bases else ""
        print(f"{piece['id']}{mark}  {piece['triangles']} tris  {len(keys)} pairs  {names}  tiles={tiles}")
    print(f"{total}/{args.limit} dye pairs, {args.limit - total} free, {faces} summed piece triangles before hiding")
    if args.external_hair:
        print("External hair excluded. Use only for a style loaded outside the garment kit.")
    return int(total > args.limit)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("recipe", type=Path)
    p.add_argument("--root", type=Path, default=Path.cwd(), help="game checkout, defaults to current directory")
    p.add_argument("--limit", type=int, default=24)
    p.add_argument("--external-hair", action="store_true", help="exclude a confirmed non-kit hairstyle")
    a = p.parse_args()
    if a.limit < 1:
        p.error("expected a positive limit")
    try:
        return report(a)
    except (OSError, KeyError, ValueError, TypeError, AttributeError) as error:
        p.error(str(error))


if __name__ == "__main__":
    sys.exit(main())
