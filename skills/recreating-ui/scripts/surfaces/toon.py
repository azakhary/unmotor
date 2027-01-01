"""Parametric renderer for layered, flat-shaded UI components.

A component is a shape (rounded rect, pill, circle, ribbon, tab, banner) drawn
as layered bands measured from the previews:

    outline  - outer stroke of `outline.t` px
    rim      - the band between the outline and the face: `rim.top` px gloss
               on top, `rim.side` px on the sides, `rim.bottom` px lip at the
               bottom, each with its own colour
    face     - the flat centre (optionally a vertical two-stop gradient)
    shadow   - optional drop shadow below the shape

Rendering is supersampled (SS x SS) and returned as straight-alpha RGBA uint8.
"""
from __future__ import annotations

import numpy as np

SS = 4


def _rgb(h: str) -> np.ndarray:
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=float)


def sdf_round_rect(px, py, x0, y0, x1, y1, r):
    """Signed distance to a rounded rectangle (negative inside).

    r is one radius or four (top-left, top-right, bottom-right, bottom-left)."""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    hx, hy = (x1 - x0) / 2, (y1 - y0) / 2
    if isinstance(r, (list, tuple)):
        tl, tr, br, bl = (min(max(v, 0), hx, hy) for v in r)
        left, top = px < cx, py < cy
        r = np.where(top, np.where(left, tl, tr), np.where(left, bl, br))
    else:
        r = min(r, hx, hy)
    qx = np.abs(px - cx) - (hx - r)
    qy = np.abs(py - cy) - (hy - r)
    outside = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0))
    inside = np.minimum(np.maximum(qx, qy), 0)
    return outside + inside - r


def sdf_polygon(px, py, pts):
    """Signed distance to a simple polygon given as [(x, y), ...]."""
    dedup = [pts[0]]
    for q in pts[1:]:
        if abs(q[0] - dedup[-1][0]) > 1e-9 or abs(q[1] - dedup[-1][1]) > 1e-9:
            dedup.append(q)
    if abs(dedup[0][0] - dedup[-1][0]) < 1e-9 and abs(dedup[0][1] - dedup[-1][1]) < 1e-9:
        dedup.pop()
    pts = np.asarray(dedup, dtype=float)
    d = np.full(px.shape, np.inf)
    sign = np.ones(px.shape)
    n = len(pts)
    for i in range(n):
        ax, ay = pts[i]
        bx, by = pts[(i + 1) % n]
        ex, ey = bx - ax, by - ay
        wx, wy = px - ax, py - ay
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
        dx, dy = wx - ex * t, wy - ey * t
        d = np.minimum(d, dx * dx + dy * dy)
        c1 = py >= ay
        c2 = py < by
        c3 = ex * wy > ey * wx
        flip = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3)
        sign = np.where(flip, -sign, sign)
    return sign * np.sqrt(d)


def shape_points(kind: str, w: float, h: float, p: dict):
    """Polygon outline for non-rect shapes, in local coordinates."""
    f = p.get("flat", 0)  # straight vertical run at the ends before the notch/point
    if kind == "ribbon":  # rectangle with V-notched ends (swallowtail)
        n = p.get("notch", h * 0.35)
        return [(0, 0), (w, 0), (w, f), (w - n, h / 2), (w, h - f), (w, h), (0, h), (0, h - f),
                (n, h / 2), (0, f)]
    if kind == "banner":  # rectangle with pointed (arrow) ends
        n = p.get("point", h * 0.4)
        return [(n, 0), (w - n, 0), (w, h / 2 - f), (w, h / 2 + f), (w - n, h), (n, h),
                (0, h / 2 + f), (0, h / 2 - f)]
    if kind == "flag":  # V-notch on the left, square right end (round it with corner_r)
        n = p.get("notch", h * 0.3)
        return [(0, 0), (w, 0), (w, h), (0, h), (n, h / 2)]
    if kind == "tab":  # trapezoid, wider at the bottom
        s = p.get("slant", h * 0.3)
        return [(s, 0), (w - s, 0), (w, h), (0, h)]
    if kind == "tag":  # left side slanted, right side square
        s = p.get("slant", h * 0.35)
        return [(s, 0), (w, 0), (w, h), (0, h)]
    if kind == "poly":  # explicit outline: [x, y] from the left, or [x, y, 1] with x from the right edge
        return [(q[0] + w if len(q) > 2 and q[2] else q[0], q[1]) for q in p["pts"]]
    raise ValueError(kind)


def shape_sdf(spec: dict, px, py, w: float, h: float, inset: float = 0.0):
    """SDF of the component shape inset uniformly by `inset` px."""
    kind = spec.get("shape", "rrect")
    r = float(spec.get("radius", 0))
    if kind == "rrect" and spec.get("radii"):
        rr = [max(v - inset, 0) for v in spec["radii"]]
        return sdf_round_rect(px, py, inset, inset, w - inset, h - inset, rr)
    if kind == "rrect":
        return sdf_round_rect(px, py, inset, inset, w - inset, h - inset, max(r - inset, 0))
    if kind == "pill":
        return sdf_round_rect(px, py, inset, inset, w - inset, h - inset, h / 2)
    if kind == "circle":
        return np.hypot(px - w / 2, py - h / 2) - (min(w, h) / 2 - inset)
    if kind == "ticket":  # rounded rect with circular bites; bite x < 0 is measured from the right edge
        d = sdf_round_rect(px, py, 0, 0, w, h, r)
        for b in spec.get("bites", []):
            d = np.maximum(d, b["r"] - np.hypot(px - (b["x"] if b["x"] >= 0 else w + b["x"]), py - b["y"]))
        return d + inset
    d = sdf_polygon(px, py, shape_points(kind, w, h, spec))
    cr = float(spec.get("corner_r", 0))
    if cr > 0:  # round every corner: erode by cr, then re-measure distance on the grid
        from scipy.ndimage import distance_transform_edt as edt
        step = float(px[0, 1] - px[0, 0]) if px.shape[1] > 1 else 1.0
        core = d < -cr
        d = np.where(core, -edt(core), edt(~core)) * step - cr
    return d + inset


def _render_stack(spec: dict, w: int, h: int) -> np.ndarray:
    """Composite `layers` in order, each a full spec in a box on the canvas.

    Box edges x0, y0 < 0 and x1, y1 <= 0 count from the right/bottom edge, so end
    caps stay anchored when a three-slice texture changes width. `flip_x` mirrors."""
    prem = np.zeros((h, w, 3))
    alpha = np.zeros((h, w))
    for ly in spec["layers"]:
        x0 = int(round(ly["x0"] if ly["x0"] >= 0 else w + ly["x0"]))
        y0 = int(round(ly["y0"] if ly["y0"] >= 0 else h + ly["y0"]))
        x1 = int(round(ly["x1"] if ly["x1"] > 0 else w + ly["x1"]))
        y1 = int(round(ly["y1"] if ly["y1"] > 0 else h + ly["y1"]))
        sub = render(ly["spec"], x1 - x0, y1 - y0).astype(float)
        if ly.get("flip_x"):
            sub = sub[:, ::-1]
        a = sub[..., 3] / 255.0
        prem[y0:y1, x0:x1] = sub[..., :3] * a[..., None] + prem[y0:y1, x0:x1] * (1 - a[..., None])
        alpha[y0:y1, x0:x1] = a + alpha[y0:y1, x0:x1] * (1 - a)
    col = prem / np.where(alpha > 0, alpha, 1)[..., None]
    return np.clip(np.round(np.dstack([col, alpha * 255])), 0, 255).astype(np.uint8)


def render(spec: dict, w: int, h: int, scale: float = 1.0) -> np.ndarray:
    """Render a component spec at w x h output pixels. Returns RGBA uint8."""
    if spec.get("shape") == "stack":
        return _render_stack(spec, w, h)
    s = SS
    W, H = int(round(w * s)), int(round(h * s))
    ys, xs = np.mgrid[0:H, 0:W].astype(float)
    k = scale
    gl = spec.get("glow")
    gp = gl["w"] * k if gl else 0.0  # glow padding around the body
    px, py = (xs + 0.5) / s - gp, (ys + 0.5) / s - gp
    sh = spec.get("shadow")
    pad_b = (sh["dy"] + sh.get("blur", 0)) * k if sh else 0.0
    bw, bh = float(w) - 2 * gp, float(h) - pad_b - 2 * gp  # body box (shadow sits below)
    bh += spec.get("bleed_bottom", 0) * k  # body runs past the bottom edge: no bottom outline (tabs that join a sheet)
    body = dict(spec)
    body["radius"] = spec.get("radius", 0) * k
    for key in ("notch", "point", "slant"):
        if key in spec:
            body[key] = spec[key] * k

    rgb = np.zeros((H, W, 3))
    alpha = np.zeros((H, W))

    if sh:
        d = shape_sdf(body, px, py - sh["dy"] * k, bw, bh)
        blur = max(sh.get("blur", 0) * k, 0.5)
        a = np.clip(0.5 - d / blur, 0, 1) * sh.get("alpha", 0.35)
        rgb[:] = _rgb(sh.get("color", "#000000"))
        alpha = a

    def put(mask_a, color, layer_alpha=1.0):
        nonlocal rgb, alpha
        mask_a = mask_a * layer_alpha
        c = color if isinstance(color, np.ndarray) else _rgb(color)
        out_a = mask_a + alpha * (1 - mask_a)
        safe = np.where(out_a > 0, out_a, 1)
        rgb = (c * mask_a[..., None] + rgb * (alpha * (1 - mask_a))[..., None]) / safe[..., None]
        alpha = out_a

    d0 = shape_sdf(body, px, py, bw, bh)
    if gl:
        ga = np.clip(1 - d0 / gp, 0, 1) * (d0 > 0) * gl.get("alpha", 0.8)
        put(ga, gl["color"])
    cover = np.clip(0.5 - d0 * s, 0, 1)  # analytic AA at supersample scale
    ol = spec.get("outline", {"t": 0, "color": "#000000"})
    t = ol["t"] * k
    if t > 0:
        put(cover, ol["color"], ol.get("alpha", 1.0))
    d1 = shape_sdf(body, px, py, bw, bh, inset=t)
    inner = np.clip(0.5 - d1 * s, 0, 1)

    rim = spec.get("rim", {})
    face = spec["face"]
    top = rim.get("top", 0) * k
    side = rim.get("side", 0) * k
    bot = rim.get("bottom", 0) * k
    fr = spec.get("face_radius", max(spec.get("radius", 0) - ol["t"] - rim.get("side", 0), 0)) * k
    # rim base colour per region, then face on top
    kind = spec.get("shape", "rrect")
    if kind in ("rrect", "pill"):
        fd = sdf_round_rect(px, py, t + side, t + top, bw - t - side, bh - t - bot,
                            fr if kind == "rrect" else (bh - 2 * t - top - bot) / 2)
    elif kind == "circle":
        # raised face: the inner circle (minus `side`) lifted so it leaves `bottom` px at the
        # bottom; the lip then reads as a crescent that tapers to nothing at the sides
        ir = min(bw, bh) / 2 - t
        fr_c = ir - side
        fcy = bh / 2 - (bot - side)
        fd = np.hypot(px - bw / 2, py - fcy) - fr_c
    else:
        fd = np.maximum(shape_sdf(body, px, py, bw, bh, inset=t + side),
                        np.maximum((t + top) - py, py - (bh - t - bot)))
        if rim.get("edge"):  # the rim follows the whole polygon edge instead of horizontal bands
            fd = shape_sdf(body, px, py, bw, bh, inset=t + side)
    face_m = np.clip(0.5 - fd * s, 0, 1)
    if top or side or bot:
        rtop = _rgb(rim.get("top_color", face["color"]))
        rside = _rgb(rim.get("side_color", rim.get("top_color", face["color"])))
        rbot = _rgb(rim.get("bottom_color", rim.get("side_color", face["color"])))
        if kind in ("rrect", "pill"):
            # zone by direction to the nearest face point, so stretch rows never pick up the gloss
            fx0, fy0, fx1, fy1 = t + side, t + top, bw - t - side, bh - t - bot
            dx = px - np.clip(px, fx0, fx1)
            dy = py - np.clip(py, fy0, fy1)
            sel_top = ((dy < 0) & (-dy >= np.abs(dx)))[..., None]
            sel_bot = ((dy > 0) & (dy >= np.abs(dx)))[..., None]
        elif kind == "circle":
            sel_top = (py < fcy)[..., None]
            sel_bot = (py >= fcy)[..., None]
        else:
            sel_top = (py < t + top + fr)[..., None]
            sel_bot = (py > bh - t - bot - fr)[..., None]
            if rim.get("edge"):  # light upper edges, dark lower edges, split at mid-height
                sel_top = (py < bh / 2)[..., None]
                sel_bot = (py >= bh / 2)[..., None]
        rc = np.where(sel_top, rtop, np.where(sel_bot, rbot, rside))
        put(inner, rc, rim.get("alpha", face.get("alpha", 1.0)))
    fc0 = _rgb(face["color"])
    fc1 = _rgb(face.get("color2", face["color"]))
    ft, fb = t + top, bh - t - bot
    g = np.clip((py - ft) / max(fb - ft, 1e-6), 0, 1)[..., None]
    if face.get("split"):  # hard two-tone face: color above bh * split, color2 below
        g = (py >= bh * face["split"]).astype(float)[..., None]
    put(face_m * inner, fc0 * (1 - g) + fc1 * g, face.get("alpha", 1.0))

    if kind in ("rrect", "pill"):
        fbox = (t + side, t + top, bw - t - side, bh - t - bot)
        frad = fr if kind == "rrect" else (bh - 2 * t - top - bot) / 2
        ish = spec.get("inner_shadow")
        if ish:  # recess shadow: the face minus itself shifted down by dy, feathered by blur
            ds = sdf_round_rect(px, py - ish["dy"] * k, *fbox, frad)
            amt = np.clip(1 + ds / max(ish.get("blur", 1) * k, 1e-3), 0, 1)
            put(amt * face_m * inner, ish["color"], ish.get("alpha", 1.0))
        fol = spec.get("face_outline")
        if fol:  # thin stroke along the face edge, following its rounded corners
            band = np.clip(0.5 + (fd + fol["t"] * k) * s, 0, 1) * face_m * inner
            put(band, fol["color"], fol.get("alpha", 1.0))

    for vl in spec.get("vlines", []):  # thin vertical accent lines, x from left (>=0) or right (<0)
        xx = (vl["x"] if vl["x"] >= 0 else bw + vl["x"]) * k
        y0_ = vl.get("y0", 0) * k
        y1_ = bh - vl.get("y1", 0) * k
        m = ((px >= xx) & (px < xx + vl.get("w", 1) * k) & (py >= y0_) & (py < y1_)).astype(float) * inner
        put(m, vl["color"], vl.get("alpha", 1.0))

    for tk in spec.get("ticks", []):  # thin vertical marks at fractions of the width
        xx = tk["x"] * bw
        tw_ = tk.get("w", 2) * k
        m = ((px >= xx - tw_ / 2) & (px < xx + tw_ / 2) & (py >= t + tk.get("inset", 0) * k)
             & (py < bh - t - tk.get("inset", 0) * k)).astype(float) * inner
        put(m, tk["color"], tk.get("alpha", 1.0))

    for ln in spec.get("lines", []):  # thin horizontal accent lines inside the face
        yy = (ln["y"] if ln["y"] >= 0 else bh + ln["y"]) * k
        m = ((py >= yy) & (py < yy + ln.get("h", 1) * k)).astype(float) * inner
        put(m, ln["color"], ln.get("alpha", 1.0))

    # box-filter the supersampled image down with premultiplied alpha
    a = alpha.reshape(h, s, w, s)
    prem = (rgb * alpha[..., None]).reshape(h, s, w, s, 3).mean(axis=(1, 3))
    am = a.mean(axis=(1, 3))
    col = prem / np.where(am > 0, am, 1)[..., None]
    res = np.dstack([col, am * 255])
    return np.clip(np.round(res), 0, 255).astype(np.uint8)


def nine_slice_stretch(tex: np.ndarray, sl: dict, w: int, h: int) -> np.ndarray:
    """Stretch a nine-slice texture to w x h the way Pixi's NineSliceSprite does
    (corners fixed, edges stretched along one axis, centre stretched on both)."""
    from PIL import Image

    L, T, R, B = sl["left"], sl["top"], sl["right"], sl["bottom"]
    th, tw = tex.shape[:2]
    img = Image.fromarray(tex, "RGBA")
    out = Image.new("RGBA", (w, h))
    xs_src = [0, L, tw - R, tw]
    ys_src = [0, T, th - B, th]
    xs_dst = [0, L, w - R, w]
    ys_dst = [0, T, h - B, h]
    for i in range(3):
        for j in range(3):
            sx0, sx1, dx0, dx1 = xs_src[i], xs_src[i + 1], xs_dst[i], xs_dst[i + 1]
            sy0, sy1, dy0, dy1 = ys_src[j], ys_src[j + 1], ys_dst[j], ys_dst[j + 1]
            if sx1 <= sx0 or sy1 <= sy0 or dx1 <= dx0 or dy1 <= dy0:
                continue
            part = img.crop((sx0, sy0, sx1, sy1)).resize((dx1 - dx0, dy1 - dy0), Image.BILINEAR)
            out.paste(part, (dx0, dy0))
    return np.asarray(out)
