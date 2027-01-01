"""Read Rivetland's packed horse without a renderer. Inspect LOD ranges and stance velocity."""
import argparse
import json
import math
import struct
from pathlib import Path

def check(ok, message):
    if not ok:
        raise ValueError(message)

def multiply(q, r):
    x, y, z, w = q
    a, b, c, d = r
    return (w*a+x*d+y*c-z*b, w*b+y*d+z*a-x*c, w*c+z*d+x*b-y*a, w*d-x*a-y*b-z*c)

def point(origin, q, delta):
    rotated = multiply(multiply(q, (*delta, 0)), (-q[0], -q[1], -q[2], q[3]))
    return tuple(a+b for a, b in zip(origin, rotated))

def read_pack(path):
    data = path.read_bytes()
    n, = struct.unpack_from('<I', data)
    check(0 < n <= len(data)-4 and n % 4 == 0, 'Invalid header size')
    h = json.loads(data[4:4+n])
    names, parents, heads = h['bones'], h['parents'], h['heads']
    size, scale = len(names), h['scale']
    check(size > 0 and len(parents) == len(heads) == size == len(set(names)) and scale > 0, 'Rig header')
    check(parents[0] == -1 and all(0 <= parents[i] < i for i in range(1, size)), 'Parent order')
    feet = [names.index(b) for b in ('fhoofL', 'hhoofL', 'fhoofR', 'hhoofR')]
    vertices, at = h['vertices'], n+4
    check(0 < vertices <= 65535, 'Vertex count')
    check(len(h['levels']) == 3, 'Expected three levels of detail')
    indices = 0
    for start, count in h['levels']:
        check(start == indices and count > 0 and count % 3 == 0, 'LOD ranges')
        indices += count
    span = sum(c['frames'] for c in h['clips']) * (6 + size*8)
    check(at + vertices*28 + span + indices*2 == len(data), 'Packed length')
    for i in range(vertices):
        joints, weights = data[at+20:at+24], data[at+24:at+28]
        check(max(joints) < size and sum(weights) == 255, f'Skin weights or indices at vertex {i}')
        at += 28
    check(all(v < vertices for v, in struct.iter_unpack('<H', data[at+span:])), 'Index outside vertex array')
    def frame():
        nonlocal at
        root = tuple(x/scale for x in struct.unpack_from('<3h', data, at))
        at += 6
        pos, world = [], []
        for i, parent in enumerate(parents):
            raw = struct.unpack_from('<4h', data, at)
            at += 8
            norm = math.hypot(*raw)
            check(abs(norm-32767) <= 2, f'Rotation at joint {i}')
            q = tuple(x/norm for x in raw)
            if i == 0:
                pos.append(root)
                world.append(q)
            else:
                delta = tuple(x-y for x,y in zip(heads[i],heads[parent]))
                pos.append(point(pos[parent], world[parent], delta))
                world.append(multiply(world[parent], q))
        return [point(pos[i], world[i], (0, .02-heads[i][1], 0)) for i in feet]
    reports = []
    for c in h['clips']:
        frames, seconds = c['frames'], c['seconds']
        check(frames >= 2 and seconds > 0, 'Clip duration or sample count')
        poses = [frame() for _ in range(frames)]
        if not c['loop'] or not c['stride']:
            continue
        speed = c['stride']/seconds
        # Same sole proxy, wrap, contact threshold and upper median as tools/horse/bake.mjs.
        rates, by_hoof = [], {}
        for k, joint in enumerate(feet):
            track = [pose[k] for pose in poses]
            pairs = []
            for j, a in enumerate(track):
                b = track[(j+1) % frames]
                if max(a[1], b[1]) >= .035:
                    continue
                forward = (b[2]-a[2])*frames/seconds
                lateral = (b[0]-a[0])*frames/seconds
                rates.append(forward)
                pairs.append((math.hypot(forward-speed, lateral), j))
            # A single low key is not enough to measure speed. Keep the affected hoof visible.
            worst = max(pairs, default=None)
            by_hoof[names[joint]] = dict(pairs=len(pairs), lowest_m=round(min(p[1] for p in track), 4),
                                         max_planar_slip_mps=round(worst[0], 3) if worst else None,
                                         from_key=worst[1] if worst else None)
        rates.sort()
        errors = sorted(abs(v-speed) for v in rates)
        reports.append(dict(gait=c['name'], stride_mps=round(speed,3), pairs=len(rates),
                            sole_mps=round(rates[len(rates)//2],3) if rates else None,
                            p95_abs_slip_mps=round(errors[math.ceil(.95*len(errors))-1],3) if rates else None,
                            lowest_m=round(min(p[1] for row in poses for p in row),4), by_hoof=by_hoof))
    return dict(vertices=vertices, triangles=[c//3 for _,c in h['levels']],
                clips=[c['name'] for c in h['clips']], gaits=reports)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('horse', type=Path)
    print(json.dumps(read_pack(parser.parse_args().horse), indent=2))
