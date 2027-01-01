"""Stage one fixed-camera 24 Hz shot beside the existing skill takes. Run from a trusted game checkout."""
import argparse
import csv
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

import numpy as np
from scipy.spatial.transform import Rotation


def check(condition, reason):
    if not condition:
        raise ValueError(reason)


def read_shot(job, shot):
    with (job / 'timeline.csv').open(newline='') as stream:
        rows = list(csv.DictReader(stream))
    indices = [int(row['input_frame']) for row in rows]
    check(indices == list(range(len(rows))), 'Expected consecutive input_frame values from zero')
    selected = [i for i in indices if int(rows[i]['shot']) == shot]
    check(len(selected) >= 2 and selected[-1] - selected[0] + 1 == len(selected),
          'Select one continuous shot of at least two frames')
    sources = [int(row['source_frame']) for row in rows]
    check(all(a < b for a, b in zip(sources, sources[1:])) and
          all(abs(float(row['source_seconds']) - n / 24) < 1e-6 for row, n in zip(rows, sources)),
          'Expected a 24 Hz source map from prepare_take.py')
    with np.load(job / 'solve.npz', allow_pickle=False) as data:
        check(data['fps'].item() == 24, 'This route requires a 24 Hz solve')
        check(data['tracks_sha256'].item() == sha256((job / 'tracks.json').read_bytes()).hexdigest(),
              'Track manifest differs from the reduced solve')
        frames, actors = data['frames'], data['actors']
        crops = [np.flatnonzero(actors == name) for name in ('hero', 'hero-tight', 'hero-wide')]
        check(all(np.array_equal(frames[crop], indices) for crop in crops), 'Expected three ordered hero tracks')
        local = data['local'][np.stack(crops, axis=1)[selected]].astype(float)
    check(local.shape == (len(selected), 3, 77, 3, 3) and np.isfinite(local).all(), 'Invalid rotations')
    return local, [rows[i] for i in selected]


def stage(job, key, out, view, soft, shot):
    moves = Path('tools/heroes/moves').resolve()
    baseline = moves / 'skills'
    info = json.loads((baseline / 'take.json').read_text())
    old = (baseline / 'take.bin').read_bytes()
    check(info['fps'] == 24 and info['joints'] == 22, 'Wrong baseline format')
    check(re.fullmatch('[a-z][A-Za-z0-9_]*', key) and key not in info['takes'], 'Use a new take name')
    start = 0
    for entry in sorted(info['takes'].values(), key=lambda t: t['start']):
        check(entry['start'] == start and entry['last'] >= 0, 'Broken baseline range')
        start += entry['last'] + 1
    check(start > 0 and len(old) == start * 176, 'Wrong baseline byte count')
    check(np.isfinite([*view, *soft]).all() and 0 < soft[1] <= soft[0], 'Invalid view or smoothing')
    local, rows = read_shot(job, shot)
    sys.path.insert(0, str(moves / 'rush'))
    from extract import aligned, chains, fuse, joints, smooth
    check(len(joints) == 22, 'Unexpected game joint order')
    q = smooth(fuse(local), *soft)
    turns = Rotation.from_quat(q.reshape(-1, 4)).as_matrix().reshape(len(q), 77, 3, 3)
    for chain in chains:
        for parent, child in zip(chain, chain[1:]):
            turns[:, child] = turns[:, parent] @ turns[:, child]
    camera = Rotation.from_euler('YX', view, degrees=True).as_matrix() @ np.diag([-1., -1., 1.])
    world = camera @ turns[:, joints]
    packed = aligned(Rotation.from_matrix(world.reshape(-1, 3, 3)).as_quat().reshape(len(q), 22, 4))
    check(np.isfinite(packed).all(), 'Nonfinite world rotations')
    info['takes'][key] = dict(start=start, last=len(rows) - 1, view=view)
    out.mkdir()
    (out / 'take.bin').write_bytes(old + np.rint(packed * 32767).astype('<i2').tobytes())
    (out / 'take.json').write_text(json.dumps(info, separators=(',', ':')) + '\n')
    with (out / 'mapping.csv').open('x', newline='') as stream:
        writer = csv.DictWriter(stream, ['take_frame', *rows[0]])
        writer.writeheader()
        writer.writerows(dict(take_frame=i, **row) for i, row in enumerate(rows))
    print(key, info['takes'][key], 'total bytes', (out / 'take.bin').stat().st_size)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('job', type=Path, help='contains timeline.csv, tracks.json and solve.npz')
    parser.add_argument('key')
    parser.add_argument('out', type=Path, help='new directory')
    parser.add_argument('--view', type=float, nargs=2, required=True, metavar=('YAW_DEG', 'PITCH_DEG'))
    parser.add_argument('--soft', type=float, nargs=2, default=[.9, .35], metavar=('CALM', 'QUICK'))
    parser.add_argument('--shot', type=int, default=0, help='shot index in timeline.csv')
    stage(**vars(parser.parse_args()))
