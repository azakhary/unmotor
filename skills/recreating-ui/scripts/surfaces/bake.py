"""Bake measured flat-toon kit surfaces from an explicit catalog into a new directory."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import tempfile
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.dont_write_bytecode = True
from fit import auto_fit
from toon import nine_slice_stretch, render

def deep_merge(a: dict, b: dict) -> dict:
    out = dict(a)
    for k, v in b.items():
        out[k] = deep_merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def slice_insets(spec: dict, w: int, h: int) -> dict:
    """Smallest insets that keep every curved or banded pixel out of the stretch zone."""
    t = spec.get("outline", {}).get("t", 0)
    rim = spec.get("rim", {})
    r = spec.get("radius", 0)
    kind = spec.get("shape", "rrect")
    sh = spec.get("shadow")
    shadow = (sh["dy"] + sh.get("blur", 0)) if sh else 0
    g = spec.get("glow", {}).get("w", 0)
    if kind in ("circle",) or spec.get("fixed"):
        return {"mode": "fixed"}
    if spec.get("radii"):
        r = max(spec["radii"])
    if kind in ("ribbon", "banner", "tab", "tag", "flag"):
        n = max(spec.get("notch", 0), spec.get("point", 0), spec.get("slant", 0)) + spec.get("corner_r", 0)
        e = math.ceil(n + t + g + 1)
        return {"mode": "three-h", "left": e, "right": e, "top": 0, "bottom": 0}
    if kind == "pill":
        e = math.ceil(h / 2 + g) + 1
        return {"mode": "three-h", "left": e, "right": e, "top": 0, "bottom": 0}
    lr = math.ceil(max(r, t + rim.get("side", 0)) + g + 1)
    top = math.ceil(max(r, t + rim.get("top", 0)) + g + 1)
    bot = math.ceil(max(r, t + rim.get("bottom", 0)) + shadow + g + 1)
    if spec.get("bleed_bottom"):
        bot = 1
    for ln in spec.get("lines", []):
        if ln["y"] >= 0:
            top = max(top, math.ceil(ln["y"] + ln.get("h", 1) + 1))
        else:
            bot = max(bot, math.ceil(-ln["y"] + 1))
    return {"mode": "nine", "left": lr, "right": lr, "top": top, "bottom": bot}


def min_texture_size(sl: dict, w: int, h: int, center: int = 2):
    if sl["mode"] == "fixed":
        return w, h
    tw = sl["left"] + sl["right"] + center
    th = h if sl["mode"] == "three-h" else sl["top"] + sl["bottom"] + center
    return tw, th


def scaled_spec(spec: dict, k: int) -> dict:
    """Spec with every pixel measure multiplied by k (for @2x textures)."""
    s = json.loads(json.dumps(spec))
    s["radius"] = s.get("radius", 0) * k
    for ly in s.get("layers", []):
        for key in ("x0", "y0", "x1", "y1"):
            ly[key] *= k
        ly["spec"] = scaled_spec(ly["spec"], k)
    if s.get("pts"):
        s["pts"] = [[q[0] * k, q[1] * k, *q[2:]] for q in s["pts"]]
    for b in s.get("bites", []):
        b["x"], b["y"], b["r"] = b["x"] * k, b["y"] * k, b["r"] * k
    if s.get("radii"):
        s["radii"] = [v * k for v in s["radii"]]
    for vl in s.get("vlines", []):
        vl["x"] *= k
        vl["w"] = vl.get("w", 1) * k
        vl["y0"] = vl.get("y0", 0) * k
        vl["y1"] = vl.get("y1", 0) * k
    for key in ("notch", "point", "slant", "face_radius", "flat", "corner_r", "bleed_bottom"):
        if key in s:
            s[key] *= k
    if "outline" in s:
        s["outline"]["t"] *= k
    for key in ("top", "side", "bottom"):
        if key in s.get("rim", {}):
            s["rim"][key] *= k
    if s.get("glow"):
        s["glow"]["w"] *= k
    for tk in s.get("ticks", []):
        tk["w"] = tk.get("w", 2) * k
        tk["inset"] = tk.get("inset", 0) * k
    for section, keys in (("inner_shadow", ("dy", "blur")), ("face_outline", ("t",))):
        for key in keys:
            if key in s.get(section, {}):
                s[section][key] *= k
    if s.get("shadow"):
        s["shadow"]["dy"] *= k
        s["shadow"]["blur"] = s["shadow"].get("blur", 0) * k
    for ln in s.get("lines", []):
        ln["y"] *= k
        ln["h"] = ln.get("h", 1) * k
    return s


def background(crop: np.ndarray) -> np.ndarray:
    """Flat background estimate: median of the four 3x3 crop corners."""
    c = np.concatenate([crop[:3, :3].reshape(-1, 3), crop[:3, -3:].reshape(-1, 3),
                        crop[-3:, :3].reshape(-1, 3), crop[-3:, -3:].reshape(-1, 3)])
    return np.median(c, axis=0)


def compare(crop: np.ndarray, rend: np.ndarray, ring: int, ignore: list) -> tuple[dict, np.ndarray, np.ndarray]:
    """Measure error on the frame ring.

    The render is composited over a flat background estimate (not over the crop
    itself), so a render that is too small or too thin is penalised. A second
    "soft" score blurs both images by 1 px to forgive the previews' soft edges.
    """
    from scipy.ndimage import gaussian_filter

    h, w = crop.shape[:2]
    a = rend[..., 3:4] / 255.0
    comp = rend[..., :3] * a + background(crop) * (1 - a)
    shown = rend[..., :3] * a + crop * (1 - a)
    err = np.abs(comp - crop).mean(axis=2)
    soft = np.abs(gaussian_filter(comp, (1, 1, 0)) - gaussian_filter(crop, (1, 1, 0))).mean(axis=2)
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy))
    mask = edge < ring
    face = edge >= ring
    for x0, y0, x1, y1 in ignore:
        region = np.s_[max(0, y0):min(h, y1), max(0, x0):min(w, x1)]
        mask[region] = False
        face[region] = False
    if not np.any(mask):
        raise ValueError("ignore rectangles mask the entire frame ring")
    e_ring, s_ring = err[mask], soft[mask]
    e_face = err[face] if face.any() else np.array([0.0])
    return {
        "ring_px": int(mask.sum()),
        "ring_median": round(float(np.median(e_ring)), 2),
        "ring_p90": round(float(np.percentile(e_ring, 90)), 2),
        "ring_within_8": round(float((e_ring <= 8).mean() * 100), 1),
        "soft_within_8": round(float((s_ring <= 8).mean() * 100), 1),
        "face_median": round(float(np.median(e_face)), 2),
    }, shown.astype(np.uint8), err


def strip(crop, comp, err, tex2x) -> Image.Image:
    """crop | rebuilt | diff x4 | @2x texture, each enlarged 2x for review."""
    h, w = crop.shape[:2]
    diff = np.clip(err * 4, 0, 255).astype(np.uint8)
    heat = np.dstack([diff, diff // 3, np.zeros_like(diff)])
    tiles = [Image.fromarray(crop), Image.fromarray(comp), Image.fromarray(heat)]
    t2 = Image.fromarray(tex2x, "RGBA")
    checker = Image.new("RGBA", t2.size, (60, 60, 64, 255))
    checker.alpha_composite(t2)
    scale = 2 if max(w, h) < 400 else 1
    tiles = [t.resize((w * scale, h * scale), Image.NEAREST) for t in tiles]
    tw = max(checker.width, 1)
    out = Image.new("RGB", (w * scale * 3 + tw + 40, max(h * scale, checker.height)), (24, 24, 28))
    x = 0
    for t in tiles:
        out.paste(t, (x, 0))
        x += t.width + 10
    out.paste(checker.convert("RGB"), (x, 0))
    return out


def build_entry(e: dict, root: Path, output: Path, cache: dict) -> dict:
    src = root / e["src"]
    if src not in cache:
        with Image.open(src) as source:
            cache[src] = np.asarray(source.convert("RGB"))
    img = cache[src]
    x0, y0, x1, y1 = e["bbox"]
    if not (0 <= x0 < x1 <= img.shape[1] and 0 <= y0 < y1 <= img.shape[0]):
        raise ValueError(f"bbox exceeds {src.name} ({img.shape[1]}×{img.shape[0]})")
    crop = img[y0:y1, x0:x1]
    w, h = x1 - x0, y1 - y0
    spec = {}
    if e.get("fit", True):
        spec = auto_fit(img, e["bbox"], e["clean"], dark=e.get("dark", 40), tol=e.get("tol", 9))
    spec = deep_merge(spec, e.get("spec", {}))
    measured = spec.pop("_measured", None)
    sl = deep_merge(slice_insets(spec, w, h), e.get("slice", {}))
    if sl["mode"] != "fixed":
        for edge in ("left", "right", "top", "bottom"):
            if type(sl.get(edge)) is not int or sl[edge] < 0:
                raise ValueError(f"{edge} inset must be a nonnegative integer")
        if sl["mode"] == "three-h" and (sl["top"] or sl["bottom"]):
            raise ValueError("three-h requires zero top and bottom insets")
        if sl["left"] + sl["right"] > w or sl["top"] + sl["bottom"] > h:
            raise ValueError("slice caps exceed source bounds; adjust insets or use fixed")
    tw, th = min_texture_size(sl, w, h)
    tex1 = render(spec, tw, th)
    tex2 = render(scaled_spec(spec, 2), tw * 2, th * 2)
    if sl["mode"] == "fixed":
        stretched = np.asarray(Image.fromarray(tex1, "RGBA").resize((w, h), Image.BILINEAR))
    else:
        s2 = dict(sl)
        if sl["mode"] == "three-h":
            s2.update(top=0, bottom=0)
        stretched = nine_slice_stretch(tex1, s2, w, h)
    ring = int(e.get("ring", max(sl.get("left", 4), sl.get("top", 4)) + 2))
    metrics, comp, err = compare(crop.astype(float), stretched.astype(float), ring, e.get("ignore", []))

    d = output / e["family"]
    d.mkdir(parents=True, exist_ok=True)
    Image.fromarray(tex1, "RGBA").save(d / f"{e['id']}.png")
    Image.fromarray(tex2, "RGBA").save(d / f"{e['id']}@2x.png")
    Image.fromarray(crop).save(d / f"{e['id']}.src.png")
    Image.fromarray(comp).save(d / f"{e['id']}.rebuilt.png")
    strip(crop, comp, err, tex2).save(d / f"{e['id']}.compare.png")
    rec = {
        "id": e["id"], "family": e["family"], "name": e.get("name", e["id"]),
        "src": e["src"], "source_sha256": hashlib.sha256(src.read_bytes()).hexdigest(), "bbox": e["bbox"], "spec": spec, "measured": measured,
        "clean": e.get("clean"), "ignore": e.get("ignore", []),
        "slice": sl, "texture": [tw, th], "metrics": metrics,
        "content_padding_ltrb": e.get("content_padding_ltrb"),
        "texture_sha256": {name: hashlib.sha256((d / name).read_bytes()).hexdigest()
                           for name in (f"{e['id']}.png", f"{e['id']}@2x.png")},
        "used_in": e.get("used_in", []), "notes": e.get("notes", ""),
    }
    (d / f"{e['id']}.json").write_text(json.dumps(rec, indent=2))
    return rec


def integers(value: object, count: int) -> bool:
    return isinstance(value, list) and len(value) == count and all(type(n) is int for n in value)


def validate_entry(entry: dict) -> None:
    for key in ("id", "family"):
        if not isinstance(entry.get(key), str) or not re.fullmatch(r"[a-z0-9][a-z0-9_-]*", entry[key]):
            raise ValueError(f"{key} must contain lowercase ASCII letters, digits, underscores or hyphens")
    if not isinstance(entry.get("src"), str) or not entry["src"] or Path(entry["src"]).is_absolute():
        raise ValueError("src must be a relative image path")
    if not integers(entry.get("bbox"), 4):
        raise ValueError("bbox must be [x0, y0, x1, y1] in integer pixels")
    x0, y0, x1, y1 = entry["bbox"]
    if not (0 <= x0 < x1 and 0 <= y0 < y1):
        raise ValueError("bbox must have positive size")
    if entry.get("fit", True):
        point = entry.get("clean")
        if not integers(point, 2) or not (x0 <= point[0] < x1 and y0 <= point[1] < y1):
            raise ValueError("clean must be a point inside bbox for automatic fitting")
    for rect in entry.get("ignore", []):
        if not integers(rect, 4) or not (max(0, rect[0]) < min(rect[2], x1-x0) and max(0, rect[1]) < min(rect[3], y1-y0)):
            raise ValueError("ignore rectangles must have area and intersect the crop using crop-local coordinates")
    if "slice" in entry and entry["slice"].get("mode", "nine") not in ("nine", "three-h", "fixed"):
        raise ValueError("slice.mode must be nine, three-h or fixed")
    if "content_padding_ltrb" in entry:
        padding = entry["content_padding_ltrb"]
        if not integers(padding, 4) or min(padding) < 0:
            raise ValueError("content_padding_ltrb must contain four nonnegative integers")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalog", required=True, type=Path, help="JSON array, src paths relative to this file")
    parser.add_argument("--out", required=True, type=Path, help="new output directory")
    parser.add_argument("--id", action="append", default=[], help="select an ID (repeatable)")
    args = parser.parse_args()
    try:
        entries = json.loads(args.catalog.read_text())
        if not isinstance(entries, list) or not entries:
            raise ValueError("catalog must be a nonempty JSON array")
        ids = set()
        for entry in entries:
            if not isinstance(entry, dict):
                raise ValueError("each catalog entry must be a JSON object")
            validate_entry(entry)
            if entry["id"] in ids:
                raise ValueError(f"duplicate ID: {entry['id']}")
            ids.add(entry["id"])
        unknown = sorted(set(args.id) - ids)
        if unknown:
            raise ValueError("unknown IDs: " + ", ".join(unknown))
        if args.out.exists():
            raise ValueError(f"output already exists: {args.out}")
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=args.out.parent) as scratch:
            staged = Path(scratch) / "build"
            records, cache = [], {}
            for entry in entries:
                if args.id and entry["id"] not in args.id:
                    continue
                try:
                    record = build_entry(entry, args.catalog.parent, staged, cache)
                except (ValueError, KeyError, TypeError, IndexError, OSError) as error:
                    raise ValueError(f"{entry['id']}: {error}") from error
                records.append(record)
            (staged / "kit.json").write_text(json.dumps(records, indent=2) + "\n")
            staged.rename(args.out)
        print(f"Wrote {len(records)} measured surface(s) to {args.out}")
    except (KeyError, TypeError, ValueError, OSError) as error:
        parser.exit(2, f"{parser.prog}: {error}\n")


if __name__ == "__main__":
    main()
