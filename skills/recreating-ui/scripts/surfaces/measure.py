"""Measurement helpers for reverse-engineering UI components from preview images.

All functions take a numpy RGB array (H, W, 3) uint8.
"""
from __future__ import annotations

import numpy as np


def luma(c) -> float:
    c = np.asarray(c, dtype=float)
    return float(0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2])


def hexc(c) -> str:
    c = [int(round(v)) for v in c]
    return "#{:02x}{:02x}{:02x}".format(*c)


def bands(img: np.ndarray, axis: str, fixed: int, a: int, b: int, tol: float = 9.0):
    """Split a pixel line into runs of similar colour.

    axis 'v' scans x=fixed for y in [a, b); 'h' scans y=fixed for x in [a, b).
    Returns a list of (start, length, median_rgb).
    """
    line = img[a:b, fixed] if axis == "v" else img[fixed, a:b]
    line = line.astype(float)
    runs = []
    start = 0
    for i in range(1, len(line) + 1):
        if i == len(line) or np.abs(line[i] - np.median(line[start:i], axis=0)).max() > tol:
            runs.append((a + start, i - start, np.median(line[start:i], axis=0)))
            start = i
    return runs


def print_bands(runs, min_len: int = 1):
    for s, n, c in runs:
        if n >= min_len:
            print(f"  {s:5d} +{n:<3d} {hexc(c)}  L={luma(c):5.1f}")


def fit_radius(profile: list[int]) -> float:
    """Fit a circle corner radius to an outline profile (offset per row from the
    straight left edge). Robust: the worst quarter of rows (background objects
    touching the outline) is discarded before the final fit."""
    rows = [(i, p) for i, p in enumerate(profile) if p >= 0]
    if len(rows) < 3:
        return 0.0
    ys = np.array([i for i, _ in rows], dtype=float) + 0.5
    off = np.array([p for _, p in rows], dtype=float)
    off -= np.percentile(off, 10)
    keep = np.ones(len(ys), dtype=bool)
    best = 0.0
    for _ in range(3):
        best_err = 1e18
        for r in np.arange(0.0, 80.0, 0.25):
            dy = np.clip(r - ys, 0, None)
            pred = r - np.sqrt(np.clip(r * r - dy * dy, 0, None))
            res = (pred - off) ** 2
            err = float(res[keep].sum())
            if err < best_err:
                best, best_err, best_res = r, err, res
        cut = np.percentile(best_res, 75)
        keep = best_res <= cut
    return best
