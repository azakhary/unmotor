#!/usr/bin/env python3
"""Validate a Native77 pose-video result against its box manifest and extract small arrays."""
import argparse
from hashlib import sha256
import json
from pathlib import Path

import numpy as np
import torch


def reduce_take(source, manifest, fps, output):
    take = torch.load(source, map_location='cpu', weights_only=True)
    box_data = manifest.read_bytes()
    expected = json.loads(box_data)['frames']
    if fps <= 0 or not expected or take['source_fps'] != fps or len(take['frames']) != len(expected):
        raise ValueError('Frame count or fps differs from the prepared take')
    rows = []
    for i, frame in enumerate(take['frames']):
        predicted = frame['instances']
        tracks = [item['track_id'] for item in expected[str(i)]['instances']]
        if frame['frame_id'] != i or tracks != [item['track_id'] for item in predicted]:
            raise ValueError(f'Unexpected frame number or track order at {i}')
        for item in predicted:
            params = item['parameters']
            rot = np.concatenate([params['global_orient'], params['body_pose']])
            points = np.asarray(item['keypoints_2d'])
            xyz = np.asarray(item['joints_camera'])
            if rot.shape != (77, 3, 3) or points.ndim != 2 or points.shape != (77, 2) or xyz.shape != (77, 3):
                raise ValueError(f'Unexpected Native77 output dimensions at {i}')
            if not all(np.isfinite(value).all() for value in (rot, points, xyz)):
                raise ValueError(f'Nonfinite data at {i}')
            matrix = rot.astype(float)
            if np.max(np.abs(matrix @ matrix.transpose(0, 2, 1) - np.eye(3))) > .01 or np.min(np.linalg.det(matrix)) <= 0:
                raise ValueError(f'Invalid joint rotation at {i}')
            rows.append((i, item['track_id'], rot, points, xyz))
    fields = dict(zip(('frames', 'actors', 'local', 'points', 'xyz'), map(np.asarray, zip(*rows))))
    if not fields:
        raise ValueError('No poses found')
    with output.open('xb') as stream:
        np.savez_compressed(stream, **fields, fps=fps, tracks_sha256=sha256(box_data).hexdigest())
    print(f'{len(expected)} frames, {len(rows)} poses at {fps} Hz')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('result', type=Path)
    parser.add_argument('tracks', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--fps', type=int, required=True)
    args = parser.parse_args()
    reduce_take(args.result, args.tracks, args.fps, args.output)
