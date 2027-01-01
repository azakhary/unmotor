"""Audit one triangular OBJ with a single UV atlas. Vertex coordinates are metres."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


def index(text, values):
    i = int(text)
    if i == 0 or abs(i) > len(values):
        raise ValueError("OBJ index outside existing values")
    return values[i-1 if i > 0 else i]


def triangles(path):
    xyz, uv = [], []
    with path.open(encoding="utf-8") as source:
        for number, line in enumerate(source, 1):
            tokens = line.partition("#")[0].split()
            if not tokens or tokens[0] not in ("v", "vt", "f"):
                continue
            kind, *args = tokens
            try:
                if kind in ("v", "vt"):
                    count = 3 if kind == "v" else 2
                    vals = np.array([float(v) for v in args[:count]])
                    if len(vals) != count or not np.isfinite(vals).all():
                        raise ValueError("invalid coordinates")
                    (xyz if kind == "v" else uv).append(vals)
                else:
                    if len(args) != 3:
                        raise ValueError("triangulate before exporting")
                    corners = [arg.split("/") for arg in args]
                    if any(len(c) < 2 or not c[1] for c in corners):
                        raise ValueError("every corner needs a texture coordinate")
                    yield number, np.stack([index(c[0], xyz) for c in corners]), np.stack([index(c[1], uv) for c in corners])
            except ValueError as error:
                raise ValueError(f"line {number}: {error}") from error


def cover(points, hits):
    # Test texel centers. Assign samples exactly on a shared edge to one triangle.
    size = hits.shape[0]
    x0, y0 = np.floor(points.min(0)).astype(int)
    x1, y1 = np.ceil(points.max(0)).astype(int)
    x = np.arange(x0, x1) + 0.5
    covered = False
    for start in range(y0, y1, 64):
        end = min(start + 64, y1, size)
        y = np.arange(start, end)[:, None] + 0.5
        inside = np.ones((end-start, x1-x0), dtype=bool)
        for p, q in zip(points, np.roll(points, -1, axis=0)):
            dx, dy = q - p
            cross = dx*(y-p[1]) - dy*(x-p[0])
            closed = dy < 0 or (dy == 0 and dx > 0)
            inside &= (cross >= -1e-8) if closed else (cross > 1e-8)
        hits[start:end, x0:x1] += inside
        covered |= bool(inside.any())
    return covered


def audit(path, size, out):
    hits = np.zeros((size, size), dtype=np.uint32)
    wire = Image.new("RGB", (size, size), "#1c1c1c")
    pen = ImageDraw.Draw(wire)
    report = {"faces": 0, "outside": [], "negative_uv_area": [], "degenerate": [], "missed_centers": []}
    densities, ratios = [], []
    for number, p, uv in triangles(path):
        report["faces"] += 1
        ab, ac = p[1:] - p[0]
        twice_area = np.linalg.norm(np.cross(ab, ac))
        matrix = (uv[1:] - uv[0]) * size
        det = np.linalg.det(matrix)
        if twice_area < 1e-12 or abs(det) < 1e-10:
            report["degenerate"].append(number)
            continue
        if det < 0:
            report["negative_uv_area"].append(number)
        densities.append(np.sqrt(abs(det) / twice_area))
        # Singular values of the local inverse UV map in metres per pixel.
        hi, lo = np.linalg.svd(np.linalg.solve(matrix, p[1:]-p[0]), compute_uv=False)
        ratios.append(hi / lo)
        if np.any((uv < 0) | (uv > 1)):
            report["outside"].append(number)
            continue
        xy = (uv * [1, -1] + [0, 1]) * size
        if det > 0:
            xy = xy[::-1]
        if not cover(xy, hits):
            report["missed_centers"].append(number)
        pen.polygon([tuple(row) for row in xy.clip(0, size-1)], outline="#eeeeee" if det > 0 else "#ffbf49")
    if not report["faces"]:
        raise ValueError("no OBJ triangles")
    report["side"] = size
    report["covered_fraction"] = np.count_nonzero(hits) / hits.size
    report["multiple_coverage_texels"] = int(np.count_nonzero(hits > 1))
    if densities:
        report["px_per_m_min_median_max"] = np.percentile(densities, [0, 50, 100]).tolist()
        report["anisotropy_median_p95_max"] = np.percentile(ratios, [50, 95, 100]).tolist()
    out.mkdir(parents=True, exist_ok=False)
    wire.save(out / "wire.png")
    Image.fromarray(np.where(hits > 0, 255, 0).astype(np.uint8)).save(out / "mask.png")
    Image.fromarray(np.where(hits > 1, 255, 0).astype(np.uint8)).save(out / "overlap.png")
    (out / "uv.json").write_text(json.dumps(report, indent=2) + "\n")
    return report


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("obj", type=Path)
    cli.add_argument("out", type=Path, help="new folder")
    cli.add_argument("--size", type=int, default=512, help="square atlas width in pixels")
    opt = cli.parse_args()
    if not 8 <= opt.size <= 4096:
        cli.error("choose a side from 8 to 4096")
    try:
        result = audit(opt.obj, opt.size, opt.out)
    except (OSError, ValueError, np.linalg.LinAlgError) as error:
        cli.error(str(error))
    print(f"{result['faces']} faces. {result['multiple_coverage_texels']} overlapping texels. See uv.json.")
