"""Inspect a single Rivetland sweatshirt without constructing a catalogue item."""
import argparse
from dataclasses import asdict, replace
import hashlib
import json
import os
from pathlib import Path
import re
import sys


def arguments():
    p = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    p.add_argument("--game", type=Path, required=True, help="trusted Rivetland checkout")
    p.add_argument("--scratch", type=Path, required=True, help="new directory outside both repositories")
    p.add_argument("--style", required=True, help="one existing STYLES key")
    layers = p.add_mutually_exclusive_group(required=True)
    layers.add_argument("--layer", action="append", help="bound underlayer ID, repeat inside out")
    layers.add_argument("--skin-only", action="store_true", help="deliberately omit all base layers")
    p.add_argument("--previous", type=Path, help="prior draft directory to compare")
    for name in ("length", "width", "sleeve", "depth"):
        p.add_argument("--" + name, type=float, help="replacement Style value in metres")
    p.add_argument("--full", type=float, help="relative sleeve fullness")
    p.add_argument("--neck", choices=("round", "v"))
    p.add_argument("--hem", choices=("plain", "ribbed"))
    return p.parse_args()


def start(game, scratch):
    game, scratch = game.resolve(), scratch.resolve()
    tools = game / "tools/characters/clothes"
    if not (tools / "sweatshirts.py").is_file():
        raise ValueError("Expected tools/characters/clothes/sweatshirts.py under --game")
    pack = Path(__file__).resolve().parents[2]
    # samefile also catches a different spelling on case-insensitive volumes.
    if any(p.exists() and (p.samefile(game) or p.samefile(pack)) for p in scratch.parents):
        raise ValueError("Keep scratch outside the game and skill pack")
    if "FRAME" in os.environ:
        raise ValueError("Unset FRAME. These sweatshirt patterns require the default full-body camera.")
    # Import the trusted family only after moving compiler caches and relative writes off the checkout.
    scratch.mkdir(mode=0o700, exist_ok=False)
    os.chdir(scratch)
    sys.dont_write_bytecode = True
    os.environ["NUMBA_CACHE_DIR"] = str(scratch / "numba")
    sys.path.insert(0, str(tools))
    import sweatshirts
    return sweatshirts


def select(family, args):
    if args.style not in family.STYLES:
        raise ValueError("Choose one of " + ", ".join(family.STYLES))
    overrides = {k: getattr(args, k) for k in ("length", "width", "sleeve", "full", "depth", "neck", "hem")
                 if getattr(args, k) is not None}
    style = replace(family.STYLES[args.style], **overrides)
    bounds = {"length": (-.02, .03) if style.pattern == "cropped" else (-.16, .10),
              "width": (-.01, .04), "sleeve": (-.14, .02), "full": (-.2, .35),
              "depth": (0, .035) if style.neck == "round" else (-.045, .03)}
    for field, (low, high) in bounds.items():
        if not low <= getattr(style, field) <= high:
            raise ValueError(f"{field} must be in [{low}, {high}] for this pattern and neck")
    return style, family.PATTERNS[style.pattern]


def cut(family, body, style, pattern, pictures):
    # Never enter main(), dense(), folded(), bake() or make(), even on a warm checkout.
    masks = family.outlines(pictures, body, pattern)
    arms = family.sleeves(body, masks, pattern)
    points, faces, arm = family.blank(body, masks, arms, pattern, step=.008)
    crisp, _, _ = family.edges(arms, pattern)
    points = family.fit_outline(points, faces, arm, masks, arms, body, rounds=2, crisp=crisp, low=pattern.low)
    (shell,), arms, adjusted = family.reshaped((points,), arm, arms, pattern, style)
    net, loops = family.lay(shell, faces, arm, arms, body, shell, adjusted, style)
    family.shaped(net, loops, body, (shell, faces), adjusted)
    import numpy as np
    if not np.isfinite(net.P).all():
        raise ValueError("Invalid net. Check the masks, pattern and style.")
    return net, loops, masks


def evidence(game, pictures, layers):
    """Identify the measurements and tools independently of the candidate style."""
    tools = game / "tools/characters/clothes"
    pack = game / "output/body-lab/pack-base"
    files = [tools / (s + ".py") for s in ("sweatshirts", "cloth", "wrap", "match", "sew")]
    files += [pack / s for s in ("standard-position.bin", "standard-normal.bin", "manifest.json",
                                  "index.bin", "skin-joint.bin", "skin-weight.bin", "uv.bin")]
    files += [pictures / (s + ".jpg") for s in ("front", "back", "left")]
    files += [pictures / s for s in ("views/front.png", "views/back.png", "side/left.png")]
    files += [folder / ("garment." + ext) for folder in layers for ext in ("json", "bin")]
    result = {name: hashlib.sha256(Path(__file__).with_name(name).read_bytes()).hexdigest()
              for name in ("draft_sweatshirt.py", "sweatshirt_review.py")}
    for f in files:
        with f.open("rb") as stream:
            result[str(f.relative_to(game))] = hashlib.file_digest(stream, "sha256").hexdigest()
    return result


def underlayers(names, clothes):
    if len(names) != len(set(names)):
        raise ValueError("Repeated layer")
    for name in names:
        if not re.fullmatch(r"[A-Za-z0-9_-]+", name):
            raise ValueError(f"Expected a layer ID, got {name!r}")
    return [clothes / name for name in names]


def main():
    args = arguments()
    game, out = args.game.resolve(), args.scratch.resolve()
    previous = args.previous.resolve() if args.previous else None
    layers = underlayers(args.layer or [], game / "output/character-lab/clothes")
    family = start(game, out)
    style, pattern = select(family, args)
    pictures = family.MADE / "sculpts" / pattern.pictures
    report = dict(version=1, wearer="standard", layers=args.layer or [], styleId=args.style,
                  pattern=asdict(pattern), style=asdict(style), inputs=evidence(game, pictures, layers))
    if previous:
        prior = json.loads((previous / "draft.json").read_text())
        for key in ("version", "wearer", "layers", "inputs", "pattern"):
            if prior[key] != json.loads(json.dumps(report[key])):
                raise ValueError(f"Previous board differs in {key}. Start a new comparison.")
    from sweatshirt_review import review
    body = family.Body()
    net, loops, masks = cut(family, body, style, pattern, pictures)
    report.update(review(body, net, loops, layers, masks, previous))
    report["trianglesBeforeHems"] = len(net.all())
    (out / "draft.json").write_text(json.dumps(report, indent=2, allow_nan=False) + "\n")
    print(f"{out}  {report['trianglesBeforeHems']} triangles before hems")
    print(f"Style row for the full family with the same PATTERNS entry: {style!r}")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, ImportError) as error:
        raise SystemExit(str(error)) from error
