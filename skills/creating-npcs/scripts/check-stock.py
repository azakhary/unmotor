"""Resolve explicit NPC recipe dependencies in the local kit. Run from game root."""
import argparse
import json
import re
import sys
from pathlib import Path

kit = Path("output/character-lab/npc")
source = Path("characters/npc")


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def identifier(value):
    if not isinstance(value, str) or not re.fullmatch(r"[a-z0-9_-]+", value):
        raise ValueError(f"invalid asset id {value!r}")
    return value


def check(recipe, baked):
    sex = recipe["sex"]
    if sex not in ("man", "woman"):
        raise ValueError("unknown sex")
    errors = []

    def need(path):
        if not path.is_file() or not path.stat().st_size:
            errors.append(f"missing or empty {path}")
            return False
        return True

    marks = load(source / "marks.json")[sex]
    for key, group in (("browKind", "brows"), ("eyeKind", "eyes"), ("mouthKind", "mouths")):
        if key in recipe and recipe[key] not in {x["id"] for x in marks[group]}:
            errors.append(f"unknown {key} {recipe[key]}")
    faces = {f["id"]: f for f in load(source / "faces.json")[sex]["faces"]}
    child = recipe["build"].get("child", 0) > 0
    if child:
        ignored = [key for key in ("eyeKind", "mouthKind") if key in recipe]
        if ignored:
            print("  child head ignores", ", ".join(ignored))
    looks = recipe.get("looks", {})
    if "head" not in looks:
        errors.append("a saved crowd recipe needs looks.head")
    for region, ident in looks.items():
        if region not in ("head", "eyes", "nose", "mouth", "jaw"):
            errors.append(f"unknown face region {region}")
        if ident not in faces:
            errors.append(f"unknown {sex} face {ident}")
        elif bool(faces[ident].get("child")) != child:
            expected = "a child" if child else "an adult"
            errors.append(f"looks.{region} uses {ident}, expected {expected} face")

    if baked:
        body = kit / "bodies" / sex
        for name in ("hero.glb", "marks.webp", "marks.json"):
            need(body / name)
        meta = kit / "faces" / f"{sex}.json"
        binary = meta.with_suffix(".bin")
        if need(meta) and need(binary):
            index = load(meta)
            count = sum(part[2] for part in index["parts"])
            expected = 2 * 3 * count * (2 + len(index["moves"])) * len(index["faces"])
            if binary.stat().st_size != expected:
                errors.append(f"{binary} expected {expected} bytes")
            for ident in set(looks.values()) - {x["id"] for x in index["faces"]}:
                errors.append(f"face {ident} absent from bake")

    chosen = set()

    def piece(ident, colours, slot=None, clear_keys=()):
        directory = kit / "pieces" / identifier(ident)
        if ident in chosen:
            errors.append(f"duplicate piece {ident}")
        chosen.add(ident)
        if not baked:
            print("  requested", ident)
            return
        need(directory / "piece.glb")
        meta = directory / "piece.json"
        if not need(meta):
            return
        facts = load(meta)
        if facts["id"] != ident:
            errors.append(f"{meta} names {facts['id']}, expected {ident}")
        dyes = {p[key] for p in facts["parts"] for key in ("dye", "second") if key in p}
        print(" ", ident, facts["slot"], facts["triangles"], "tri", sorted(dyes))
        if facts["on"] != sex:
            errors.append(f"{ident} fitted for {facts['on']}, expected {sex}")
        if slot and facts["slot"] != slot:
            errors.append(f"{ident} expected slot {slot}")
        for key in sorted((set(colours) | set(clear_keys)) - dyes):
            errors.append(f"{ident} has no dye named {key}")

    hair = recipe["hair"]["style"]
    if hair:
        light = ("man-" if sex == "man" else "") + identifier(hair)
        if baked and not (kit / "pieces" / light / "piece.json").is_file():
            need(kit / "bodies" / f"{sex}-{hair}" / "hero.glb")
            print("  checking alternate hair bake", hair)
        else:
            piece(light, {}, "hair")
    if recipe.get("beard"):
        piece(recipe["beard"]["style"], {}, "beard")
    for item in recipe["clothes"]:
        clear = item.get("clear", [])
        if clear is not True and not isinstance(clear, list):
            errors.append(f"{item['id']} clear must be true or a list of dyes")
            clear = []
        piece(item["id"], item.get("colours", {}), clear_keys=[] if clear is True else clear)
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("recipes", nargs="+", type=Path)
    parser.add_argument("--source-only", action="store_true", help="skip generated files and dye checks")
    args = parser.parse_args()
    failed = False
    for path in args.recipes:
        print(path, "(source only)" if args.source_only else "(local bakes)")
        try:
            issues = check(load(path), not args.source_only)
        except (OSError, ValueError, KeyError, TypeError, IndexError, AttributeError) as error:
            issues = [str(error)]
        for issue in issues:
            print(f"{path}: {issue}", file=sys.stderr)
            failed = True
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
