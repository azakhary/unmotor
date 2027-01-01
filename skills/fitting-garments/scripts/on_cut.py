"""Sample an oriented cloth.Net cut after reshaping. All scene distances are metres."""
import numpy as np


def on_cut(net, name, uv, *, lift_mm=0):
    """Return centres and outward directions at normalized [column, row] pairs.

    Follow the same triangle diagonal and winding as cloth.Net.faces. The
    oriented grid includes its closing column on wrapped parts. Select a
    unique named cut (e.g. cuff_l), not a raw pre-winding sleeve array.
    """
    matches = [grid[lo:hi + 1] for grid, _, cuts in net.grids
               for key, lo, hi in cuts if key == name]
    if len(matches) != 1:
        raise ValueError(f"Need exactly one {name} cut, found {len(matches)}")
    grid = matches[0]
    points = np.asarray(uv, dtype=float)
    if (points.ndim != 2 or points.shape[1] != 2 or not len(points)
            or not np.all((points >= 0) & (points <= 1)) or not np.isfinite(lift_mm)):
        raise ValueError("Use finite pairs in [0, 1] and a finite lift in mm")
    if (grid.ndim != 2 or min(grid.shape) < 2 or grid.min() < 0 or grid.max() >= len(net.P)):
        raise ValueError("Need a nonempty cut with valid vertex indices")
    rows, columns = np.array(grid.shape) - 1
    scaled = points * [columns, rows]
    cells = np.minimum(scaled.astype(int), [columns - 1, rows - 1])
    i, j = cells.T
    u, v = (scaled - cells).T
    a, b, c, d = (grid[j, i], grid[j, i + 1], grid[j + 1, i + 1], grid[j + 1, i])
    ids = np.where((u >= v)[:, None], np.stack([a, b, c], 1), np.stack([a, d, c], 1))
    weights = np.stack([1 - np.maximum(u, v), abs(u - v), np.minimum(u, v)], 1)
    centre = np.einsum('ij,ijk->ik', weights, net.P[ids])
    # Average at shared vertices, including the closing seam. A tape crossing
    # a cell boundary should not jump from one face normal to its neighbour.
    faces = net.faces(grid)
    p, q, r = net.P[faces].transpose(1, 0, 2)
    normals = np.zeros_like(net.P, dtype=float)
    np.add.at(normals, faces.ravel(), np.repeat(np.cross(q - p, r - p), 3, axis=0))

    def unit(vectors):
        lengths = np.linalg.norm(vectors, axis=-1, keepdims=True)
        if not np.all(np.isfinite(lengths) & (lengths > 1e-12)):
            raise ValueError("Degenerate cut or opposing faces at attachment")
        return vectors / lengths

    out = unit(np.einsum('ij,ijk->ik', weights, unit(normals[ids])))
    return centre + .001 * lift_mm * out, out
