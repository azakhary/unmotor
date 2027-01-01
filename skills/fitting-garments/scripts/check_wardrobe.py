"""Trace item IDs or approved garment=dye pairs through the local wardrobe and player pack."""
import argparse
import json
from pathlib import Path
import re


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def component(value):
    if not isinstance(value, str) or not re.fullmatch(r"[a-zA-Z0-9_-]+", value):
        raise ValueError(f"invalid file component {value!r}")
    return value


def slot_of(item):
    # src/adventure/catalog.ts gives weapons and armour a default game slot.
    kind = item["kind"]
    if kind in ("armor", "weapon"):
        return item.get("slot") or ("chest" if kind == "armor" else "main")
    return "trinket" if kind == "trinket" else None


def check_piece(root, index, body, part):
    name = ("man-" if body == "man" else "") + component(part["garment"])
    dye = component(part["colour"])
    cut = index["cuts"].get(name)
    if cut is None:
        raise ValueError(f"no cut for {name} on {body}")
    key = "pieces/" + name
    version = component(index["versions"][key])
    folder = root / key / version
    facts = read(folder / "piece.json")
    if facts["id"] != name or facts["on"] != body or facts["slot"] != cut["slot"]:
        raise ValueError(f"{name} disagrees with the packed ID, body or slot")
    if dye not in facts["dyes"]:
        raise ValueError(f"{name} has no dye {dye}")
    files = ["piece.glb"]
    if dye != facts["dye"]:
        files.append(f"dye-{dye}.glb")
    for file in files:
        path = folder / file
        if not path.is_file() or not path.stat().st_size:
            raise ValueError(f"missing or empty {path}")
    print(f"  {name} ({cut['slot']}) in {dye}  {version}  {' + '.join(files)}")


def request(text):
    if text.isdecimal():
        return int(text)
    name, _, dye = text.partition("=")
    if not name or not dye:
        raise argparse.ArgumentTypeError("expected a numeric item ID or garment=dye")
    return component(name), component(dye)


def check(args):
    village = args.root / "data/village"
    wardrobe = read(village / "wardrobe.json")["items"]
    items = {row["id"]: row for row in read(village / "built/catalog.json")["items"]}
    people = args.root / "public/people"
    index = read(people / "index.json")
    # Start from the approved cuts too. An omitted family has no item ID to test.
    by_cut = {}
    for number, look in wardrobe.items():
        for part in [look, *look.get("also", [])]:
            if part.get("garment"):
                key = part["garment"], part["colour"]
                by_cut.setdefault(key, []).append(int(number))
    failed = False
    selected = []
    for wanted in args.items:
        if isinstance(wanted, int):
            selected.append(wanted)
        elif wanted in by_cut:
            selected.extend(by_cut[wanted])
        else:
            print(f"{wanted[0]}={wanted[1]}  no wardrobe mapping")
            failed = True
    for number in dict.fromkeys(selected):
        item, look = items.get(number), wardrobe.get(str(number))
        if not item or not look or not look.get("garment"):
            print(f"{number}  missing catalogue entry or garment mapping")
            failed = True
            continue
        print(f"{number}  {item['name']} ({look['slot']})")
        if slot_of(item) != look["slot"]:
            print(f"  catalogue slot {slot_of(item)} differs from wardrobe")
            failed = True
        for part in [look, *look.get("also", [])]:
            try:
                check_piece(people, index, args.body, part)
            except (KeyError, ValueError, OSError, TypeError) as error:
                print(f"  unavailable  {error}")
                failed = True
    return int(failed)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("body", choices=("woman", "man"))
    parser.add_argument("items", nargs="+", type=request,
                        help="item IDs or garment=dye pairs without the body prefix. Checks every matching item.")
    parser.add_argument("--root", type=Path, default=Path.cwd(), help="game checkout")
    try:
        raise SystemExit(check(parser.parse_args()))
    except (KeyError, ValueError, OSError, TypeError, AttributeError) as error:
        parser.error(str(error))
