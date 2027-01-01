"""Check where exported hair must cover the kit head or leave an intentional opening."""
import argparse
import json
import math
from pathlib import Path
import struct
import sys

from hair_mesh import load

GRID = 1024


def project(points, camera, turn, pitch, size):
    width, centre, forward = camera
    if not all(map(math.isfinite, camera)) or width <= 0:
        raise ValueError('invalid camera width or centre')
    a, b = map(math.radians, (turn, pitch))
    c, s, u, v = math.cos(a), math.sin(a), math.cos(b), math.sin(b)
    scale = size / width
    for x, y, z in points:
        if not all(map(math.isfinite, (x, y, z))):
            raise ValueError('non-finite mesh point')
        y, z = y - centre, z + forward
        depth = z*c - x*s
        yield size/2 + (x*c + z*s)*scale, size/2 - (y*u - depth*v)*scale, y*v + depth*u


def depth_buffer(vertices, indices, size):
    """Nearest surface at pixel centres. Both faces count, as for two-sided hair."""
    depth = [-math.inf] * (size*size)
    if not indices or len(indices) % 3 or any(type(i) is not int or not 0 <= i < len(vertices) for i in indices):
        raise ValueError('invalid triangle list')
    for start in range(0, len(indices), 3):
        (x, y, z), (bx, by, bz), (cx, cy, cz) = (vertices[i] for i in indices[start:start+3])
        dx, dy, ex, ey = bx-x, by-y, cx-x, cy-y
        det = dx*ey - dy*ex
        if abs(det) < 1e-10:
            continue
        left = max(0, math.ceil(min(x, bx, cx) - .5))
        right = min(size, math.floor(max(x, bx, cx) - .5) + 1)
        for j in range(max(0, math.ceil(min(y, by, cy) - .5)), min(size, math.floor(max(y, by, cy) - .5)+1)):
            q = j+.5-y
            for i in range(left, right):
                p = i+.5-x
                b, c = (p*ey - q*ex)/det, (dx*q - dy*p)/det
                if min(b, c, 1-b-c) >= -1e-8:
                    k = j*size + i
                    depth[k] = max(depth[k], z + b*(bz-z) + c*(cz-z))
    return depth


def polygon(points, size):
    if len(points) < 3 or any(not 0 <= x <= GRID or not 0 <= y <= GRID for x, y in points):
        raise ValueError('trace at least three [x,y] pairs on the 1024 grid')
    mask = set()
    for j in range(size):
        y = (j+.5)*GRID/size
        crossings = sorted(x0 + (y-y0)*(x1-x0)/(y1-y0)
                           for (x0, y0), (x1, y1) in zip(points, points[1:] + points[:1])
                           if (y0 > y) != (y1 > y))
        for left, right in zip(crossings[::2], crossings[1::2]):
            mask.update(range(j*size + math.ceil(left*size/GRID-.5), j*size + math.ceil(right*size/GRID-.5)))
    if not mask:
        raise ValueError('empty polygon at this resolution')
    return mask


def regions(view, skin, size):
    masks = {'open': set(), 'ignore': set(), 'cover': set()}
    labels = []
    for r in view['regions']:
        if r['expect'] not in masks:
            raise ValueError('choose cover, open or ignore')
        if not r['name'] or (r['expect'] != 'ignore' and not r['control']):
            raise ValueError('name each region and identify the controlling edge')
        pixels = polygon(r['polygon'], size)
        masks[r['expect']].update(pixels)
        labels.append((r, pixels))
    # An ear or part may lie inside the bounding crown polygon.
    for r, pixels in labels:
        if r['expect'] == 'ignore':
            continue
        tested = pixels - masks['ignore']
        if r['expect'] == 'cover':
            tested = {k for k in tested - masks['open'] if skin[k] > -math.inf}
        if not tested:
            raise ValueError(f"no testable pixels for {r['name']}, check the camera and masks")
        allowed = r.get('allowPixels', 0)
        if type(allowed) is not int or allowed < 0 or allowed >= len(tested):
            raise ValueError('allowPixels must leave at least one pixel protected')
        yield r, tested, allowed


def review(data, head, hair, camera, size):
    if len(hair[1]) != 3 or len(head[1]) != 1 or not data['views']:
        raise ValueError('expected a head, three hair levels and at least one view')
    for view in data['views']:
        turn, pitch = view['turn'], view.get('pitch', 0)
        if not math.isfinite(turn) or not -90 <= pitch <= 90:
            raise ValueError('check turn and pitch in degrees')
        face, style = [list(project(mesh[0], camera, turn, pitch, size)) for mesh in (head, hair)]
        skin = depth_buffer(face, head[1][0], size)
        checks = list(regions(view, skin, size))
        if not any(r['expect'] == 'cover' for r, _, _ in checks):
            raise ValueError('mark a required scalp region in each view')
        for lod, indices in enumerate(hair[1]):
            depth = depth_buffer(style, indices, size)
            for r, mask, allowed in checks:
                covered = r['expect'] == 'cover'
                bad = [k for k in mask if (depth[k] > skin[k] + 1e-7) != covered]
                box = None
                if bad:
                    x, y = zip(*[(k % size, k // size) for k in bad])
                    box = [a*GRID/size for a in (min(x), min(y), max(x)+1, max(y)+1)]
                yield dict(turn=turn, pitch=pitch, lod=lod, region=r['name'], control=r['control'],
                           expect=r['expect'], tested=len(mask), failed=len(bad), allowPixels=allowed,
                           box1024=box, ok=len(bad) <= allowed)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('review', type=Path)
    p.add_argument('--game', type=Path)
    choice = p.add_mutually_exclusive_group()
    choice.add_argument('--player')
    choice.add_argument('--npc')
    p.add_argument('--size', type=int, choices=(64, 128, 256, 512), default=256)
    a = p.parse_args()
    try:
        data = json.loads(a.review.read_text())
        head, hair, camera, source = load(data, a.game, a.player, a.npc)
        rows = list(review(data, head, hair, camera, a.size))
        print(json.dumps(dict(source=source, sex=data['sex'], frame=data['frame'], size=a.size, rows=rows),
                         allow_nan=False))
        return int(any(not row['ok'] for row in rows))
    except (ValueError, OSError, IndexError, KeyError, TypeError, OverflowError, ZeroDivisionError, struct.error) as error:
        p.error(str(error))


if __name__ == '__main__':
    sys.exit(main())
