"""Estimate a toon component spec from a preview crop.

Reads colour runs along a clean column (top/bottom bands) and a clean row
(side bands) inside the component's outer bbox, then fits the corner radius
from the outline curve. Returns a spec dict compatible with toon.render().
"""
from __future__ import annotations

import numpy as np

from measure import bands, fit_radius, hexc, luma


def _merge(runs):
    """Fold 1 px anti-aliasing runs into the neighbour closest in colour."""
    runs = [list(r) for r in runs]
    changed = True
    while changed and len(runs) > 2:
        changed = False
        for i, (s, n, c) in enumerate(runs):
            if n > 1:
                continue
            nb = []
            if i > 0:
                nb.append((np.abs(runs[i - 1][2] - c).sum(), i - 1))
            if i + 1 < len(runs):
                nb.append((np.abs(runs[i + 1][2] - c).sum(), i + 1))
            _, j = min(nb)
            tgt = runs[j]
            tgt[1] += n
            tgt[0] = min(tgt[0], s)
            del runs[i]
            changed = True
            break
    return runs


def _edge_bands(runs, dark):
    """Split an edge-to-centre run list into (outline_len, outline_col, rim_len, rim_col, face_col)."""
    runs = _merge(runs)
    i = 0
    ol_len, ol_cols = 0, []
    while i < len(runs) and luma(runs[i][2]) < dark:
        ol_len += runs[i][1]
        ol_cols.append(runs[i][2])
        i += 1
    rest = runs[i:]
    if not rest:
        return ol_len, ol_cols, 0, None, None
    face_idx = max(range(len(rest)), key=lambda k: rest[k][1])
    rim = rest[:face_idx]
    rim_len = sum(r[1] for r in rim)
    rim_col = max(rim, key=lambda r: r[1])[2] if rim else None
    return ol_len, ol_cols, rim_len, rim_col, rest[face_idx][2]


def auto_fit(img: np.ndarray, bbox, clean, dark: float = 40.0, tol: float = 9.0) -> dict:
    x0, y0, x1, y1 = bbox
    cx, cy = clean
    my, mx = (y0 + y1) // 2, (x0 + x1) // 2
    top = bands(img, "v", cx, y0, my, tol)
    bot = list(reversed(bands(img, "v", cx, my, y1, tol)))
    left = bands(img, "h", cy, x0, mx, tol)
    right = list(reversed(bands(img, "h", cy, mx, x1, tol)))
    t_ol, t_cols, t_rim, t_rc, face = _edge_bands(top, dark)
    b_ol, _, b_rim, b_rc, face_b = _edge_bands(bot, dark)
    l_ol, _, l_rim, l_rc, _ = _edge_bands(left, dark)
    r_ol, _, r_rim, r_rc, _ = _edge_bands(right, dark)
    if face is None or face_b is None:
        raise ValueError("No face on the clean column. Move the scanline or set fit=false and provide a spec.")
    ol_col = np.median(np.array(t_cols), axis=0) if t_cols else np.zeros(3)

    prof = []
    for y in range(y0, min(y1, y0 + 60)):
        row = img[y, x0:mx].astype(float)
        lum = 0.299 * row[:, 0] + 0.587 * row[:, 1] + 0.114 * row[:, 2]
        idx = np.where(lum < dark)[0]
        prof.append(int(idx[0]) if len(idx) else -1)
    radius = fit_radius(prof)

    side = int(round((l_rim + r_rim) / 2))
    spec = {
        "shape": "rrect",
        "radius": radius,
        "outline": {"t": int(round((t_ol + b_ol + l_ol + r_ol) / 4)), "color": hexc(ol_col)},
        "rim": {
            "top": t_rim, "side": side, "bottom": b_rim,
            "top_color": hexc(t_rc) if t_rc is not None else hexc(face),
            "side_color": hexc(l_rc if l_rc is not None else (r_rc if r_rc is not None else face)),
            "bottom_color": hexc(b_rc) if b_rc is not None else hexc(face),
        },
        "face": {"color": hexc(face)},
        "_measured": {"top_outline": t_ol, "bottom_outline": b_ol, "left_outline": l_ol,
                      "right_outline": r_ol, "left_rim": l_rim, "right_rim": r_rim,
                      "face_bottom": hexc(face_b) if face_b is not None else None},
    }
    if face_b is not None and np.abs(np.array(face_b) - np.array(face)).max() > 6:
        spec["face"]["color2"] = hexc(face_b)
    return spec
