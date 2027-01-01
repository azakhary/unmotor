#!/usr/bin/env python3
"""Smooth a single continuous rig solve before extracting loops. Requires NumPy and SciPy."""
import argparse
import math
from pathlib import Path

import numpy as np
from scipy.linalg import solveh_banded
from scipy.ndimage import gaussian_filter1d, maximum_filter1d


def penalized_fit(samples, weight, cutoff, fps):
    """Minimize squared residual plus stiffness times squared third difference."""
    n = len(samples)
    bands = np.zeros((4, n))
    bands[0] = weight
    coefficient = (-1, 3, -3, 1)
    frequency = np.clip(cutoff[1:-2], .2, .49 * fps)
    stiffness = (2 * np.sin(np.pi * frequency / fps)) ** -6
    # Add D.T @ diag(stiffness) @ D directly to the four lower bands.
    for col, c in enumerate(coefficient):
        for row in range(col, 4):
            bands[row - col, col:col + n - 3] += stiffness * c * coefficient[row]
    return solveh_banded(bands, samples * weight[:, None], lower=True)


def proper_rotations(matrices):
    u, _, vt = np.linalg.svd(matrices)
    u[:, :, -1] *= np.sign(np.linalg.det(u @ vt))[:, None]
    return u @ vt


def soften(angles, root, position, fps, weights):
    scale = fps / 24
    n, bones = angles.shape[:2]

    def fit(x, gain, matrix=False):
        # Estimate speed on a coarser curve, so that noise cannot switch off smoothing.
        velocity = np.gradient(gaussian_filter1d(x, 2.5 * scale, axis=0), axis=0) * fps
        speed = np.abs(velocity).max(axis=1) if matrix else np.linalg.norm(velocity, axis=1)
        peak = maximum_filter1d(speed, max(1, int(9 * scale)))
        cutoff = np.clip(1.3 + gain * gaussian_filter1d(peak, 3 * scale), 1.3, 10)
        return penalized_fit(x, weights, cutoff, fps)

    result = np.stack([fit(angles[:, b], math.degrees(1) / 16) for b in range(bones)], axis=1)
    matrix = fit(root.reshape(n, 9), 57 / 8, matrix=True)
    return result, proper_rotations(matrix.reshape(n, 3, 3)), fit(position, 12)


def process(source, dest, pixel_scale):
    with np.load(source, allow_pickle=False) as data:
        fps = float(data['fps'].item())
        ang, rot, pos = [data[k].astype(float) for k in ('ang', 'root', 'rp')]
        n = len(ang)
        if not np.isfinite(fps) or fps <= 1 or n < 4:
            raise ValueError('Expected at least four frames and fps > 1')
        if ang.ndim != 3 or ang.shape[1] == 0 or ang.shape[2] != 3 or rot.shape != (n, 3, 3) or pos.shape != (n, 3):
            raise ValueError('Expected ang[T,J,3], root[T,3,3], rp[T,3]')
        if not all(np.isfinite(v).all() for v in (ang, rot, pos)):
            raise ValueError('Interpolate missing samples before smoothing')
        if np.max(np.abs(rot @ rot.transpose(0, 2, 1) - np.eye(3))) > .002 or np.any(np.linalg.det(rot) < 0):
            raise ValueError('Root must be proper rotation matrices')
        if np.max(np.abs(np.diff(ang, axis=0))) > np.pi:
            raise ValueError('Resolve flips and unwrap angles in radians before smoothing')
        weights = np.ones(n)
        if 'err' in data:
            error = data['err'].astype(float)
            if error.ndim != 2 or error.shape[0] != n or not error.shape[1] or not np.isfinite(error).all() or np.any(error < 0):
                raise ValueError('Expected nonnegative reprojection errors err[T,K] in pixels')
            weights = 1 / (1 + (error.mean(axis=1) / pixel_scale) ** 4)
        # Keep observations and indexing. Derived transforms, contacts after IK and
        # projections must be recomputed on the new pose.
        extras = {key: data[key] for key in ('names', 'con', 'belt', 'G0', 'clip') if key in data}
    smooth, matrix, xyz = soften(ang, rot, pos, fps, weights)
    with dest.open('xb') as stream:
        np.savez_compressed(stream, ang=smooth, root=matrix, rp=xyz, fps=fps, weights=weights, **extras)

    def change(x):
        return np.degrees(np.linalg.norm(np.diff(x, n=3, axis=0), axis=-1)).mean()

    print(f'{n} frames, {ang.shape[1]} joints at {fps:g} Hz')
    print(f'Mean third difference of angle channels {change(ang):.4f} -> {change(smooth):.4f} degrees')
    print(f'Largest root adjustment {1000 * np.linalg.norm(xyz - pos, axis=-1).max():.1f} mm')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path, help='new NPZ file')
    parser.add_argument('--pixel-scale', type=float, default=9., help='mean error at half weight')
    args = parser.parse_args()
    if not np.isfinite(args.pixel_scale) or args.pixel_scale <= 0:
        parser.error('pixel scale must be positive')
    process(args.source, args.output, args.pixel_scale)
