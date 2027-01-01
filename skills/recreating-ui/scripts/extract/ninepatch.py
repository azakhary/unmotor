"""LibGDX/Android one-run markers, in source pixels, and clean cap extraction."""
from collections import deque

from PIL import Image, ImageOps


def insets(values, width, height):
    if (not isinstance(values, list) or len(values) != 4 or
            any(type(v) is not int or v < 0 for v in values)):
        raise ValueError("insets need four nonnegative integers [left, top, right, bottom]")
    left, top, right, bottom = values
    if left + right >= width or top + bottom >= height:
        raise ValueError("fixed insets leave no stretch/content pixels")
    return left, top, right, bottom


def add_guides(art, borders, padding=None):
    w, h = art.size
    left, top, right, bottom = insets(borders, w, h)
    frame = Image.new("RGBA", (w + 2, h + 2))
    frame.paste(art, (1, 1))
    black = (0, 0, 0, 255)
    frame.paste(black, (1 + left, 0, 1 + w - right, 1))
    frame.paste(black, (0, 1 + top, 1, 1 + h - bottom))
    if padding is not None:
        l, t, r, b = insets(padding, w, h)
        frame.paste(black, (1 + l, h + 1, 1 + w - r, h + 2))
        frame.paste(black, (w + 1, 1 + t, w + 2, 1 + h - b))
    return frame


def read_guides(frame):
    w, h = frame.size
    if w < 3 or h < 3:
        raise ValueError("nine-patch needs a 1 px guide border and nonempty art")
    for x, y in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        if frame.getpixel((x, y))[3]:
            raise ValueError("guide corners must be transparent")

    def run(coords, side, required):
        hits = []
        for i, pt in enumerate(coords):
            color = frame.getpixel(pt)
            if color[3] == 0:
                continue
            if color != (0, 0, 0, 255):
                raise ValueError(f"{side} guide contains a pixel other than opaque black or transparent")
            hits.append(i)
        if not hits:
            if required:
                raise ValueError(f"{side} requires a stretch run")
            return None
        if len(hits) != hits[-1] - hits[0] + 1:
            raise ValueError(f"{side} has multiple runs; this atlas supports one")
        return hits[0], hits[-1] + 1

    x = run(((i, 0) for i in range(1, w - 1)), "top", True)
    y = run(((0, i) for i in range(1, h - 1)), "left", True)
    px = run(((i, h - 1) for i in range(1, w - 1)), "bottom", False)
    py = run(((w - 1, i) for i in range(1, h - 1)), "right", False)
    iw, ih = w - 2, h - 2
    meta = {"innerSize": [iw, ih], "fixedInsets": [x[0], y[0], iw - x[1], ih - y[1]]}
    if px or py:
        px, py = px or x, py or y
        meta["contentInsets"] = [px[0], py[0], iw - px[1], ih - py[1]]
    return frame.crop((1, 1, w - 1, h - 1)), meta


def matte_corners(art, tolerance):
    if type(tolerance) is not int or not 0 <= tolerance <= 255:
        raise ValueError("matteTolerance must be an integer in 0–255")
    w, h = art.size
    pixels = art.load()
    for origin in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        sample = pixels[origin][:3]
        queue = deque([origin])
        seen = set()
        while queue:
            pt = queue.pop()
            if pt in seen:
                continue
            seen.add(pt)
            x, y = pt
            color = pixels[pt]
            if any(abs(a - b) > tolerance for a, b in zip(color[:3], sample)):
                continue
            pixels[pt] = (*color[:3], 0)
            for adjacent in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= adjacent[0] < w and 0 <= adjacent[1] < h:
                    queue.append(adjacent)
    if art.getchannel("A").getbbox() is None:
        raise ValueError("corner matte erased the entire surface")


def clean_cap(source, spec):
    rect = spec["rect"]
    if len(rect) != 4 or any(type(n) is not int for n in rect):
        raise ValueError("rect must be [x,y,width,height] in source pixels")
    x, y, w, h = rect
    if min(x, y) < 0 or min(w, h) <= 0 or x + w > source.width or y + h > source.height:
        raise ValueError("rect lies outside the source")
    crop = source.crop((x, y, x + w, y + h))
    cap, side = spec["cap"], spec["side"]
    if type(cap) is not int or not 0 < cap < w or side not in ("left", "right"):
        raise ValueError("cap needs a clean edge width plus one adjacent source column")
    if side == "right":
        crop = ImageOps.mirror(crop)
    edge = crop.crop((0, 0, cap, h))
    art = Image.new("RGBA", (cap * 2 + 1, h))
    art.paste(edge, (0, 0))
    art.paste(crop.crop((cap, 0, cap + 1, h)), (cap, 0))
    art.paste(ImageOps.mirror(edge), (cap + 1, 0))
    if "matteTolerance" in spec:
        matte_corners(art, spec["matteTolerance"])
    return add_guides(art, spec["fixedInsets"], spec.get("contentInsets"))
