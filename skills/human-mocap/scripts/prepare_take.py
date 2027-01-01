#!/usr/bin/env python3
"""Write corrected RGB video, frame map and GEM-X box tracks. Supply a fresh output directory."""
import argparse
from bisect import bisect_left
import csv
from fractions import Fraction
import json
import math
from pathlib import Path
import subprocess


def check(condition, reason):
    if not condition:
        raise ValueError(reason)


def probe(path, spec, count):
    args = ['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_frames',
            '-show_entries', 'stream=width,height,nb_read_frames,avg_frame_rate,r_frame_rate:stream_side_data=rotation',
            '-of', 'json', str(path)]
    stream, = json.loads(subprocess.check_output(args))['streams']
    check([stream['width'], stream['height']] == spec['size'], 'Frame dimensions differ from marks')
    check(not any(m.get('rotation', 0) for m in stream.get('side_data_list', [])), 'Normalize rotation before marking')
    check(int(stream['nb_read_frames']) == count, 'Wrong number of decoded frames')
    for key in ('r_frame_rate', 'avg_frame_rate'):
        check(Fraction(stream[key]) == spec['fps'], 'Use a constant integer frame rate before marking')


def instances(tracks, frame, scales):
    result = []
    for name, marks in tracks.items():
        if frame < marks[0][0] or frame > marks[-1][0]:
            continue
        i = bisect_left([m[0] for m in marks], frame)
        a, b = marks[max(0, i - 1)], marks[i]
        t = (frame - a[0]) / max(1, b[0] - a[0])
        x, y, size = (a[j] + t * (b[j] - a[j]) for j in (1, 2, 3))
        for suffix, factor in zip(('', '-tight', '-wide'), scales):
            result.append({'track_id': name + suffix, 'bbox': [round(x, 2), round(y, 2), round(size * factor, 2)]})
    return result


def plan(spec):
    check(all(type(spec[key]) is int and spec[key] > 0 for key in ('frames', 'fps')), 'Use positive integer frames and fps')
    width, height = spec['size']
    scales = spec.get('scales', [1, .87, 1.13])
    check(len(scales) == 3 and 0 < scales[1] < scales[0] == 1 < scales[2] < math.inf, 'Expected normal, tight and wide scales')
    camera = spec['intrinsics']
    check(len(camera) == 3 and all(len(row) == 3 and all(map(math.isfinite, row)) for row in camera)
          and camera[2] == [0, 0, 1] and camera[0][0] > 0 and camera[1][1] > 0, 'Expected pinhole intrinsics')
    rows, boxes, previous = [], {}, -1
    for shot_index, shot in enumerate(spec['shots']):
        start, end = shot['range']
        check(type(start) is int and type(end) is int and previous < start <= end < spec['frames'],
              'Shots need ordered, disjoint integer frame ranges')
        previous = end
        tracks = shot['tracks']
        check('hero' in tracks, 'Each shot needs the hero track')
        for name, marks in tracks.items():
            check(name and not name.endswith(('-tight', '-wide')) and marks, 'Invalid track')
            last = start - 1
            for frame, x, y, size in marks:
                check(type(frame) is int and last < frame <= end and 0 <= x < width and 0 <= y < height
                      and math.isfinite(size) and size > 0, f'Invalid {name} mark at {frame}')
                last = frame
        check(tracks['hero'][0][0] == start and tracks['hero'][-1][0] == end, 'Mark first and last hero boxes')
        keep = set(range(start, end + 1))
        last = start
        for a, b, steps in shot.get('ramps', []):
            check(all(type(n) is int for n in (a, b, steps)) and last <= a < b <= end and 0 < steps <= b - a,
                  'Invalid ramp or overlapping intervals')
            keep.difference_update(range(a, b + 1))
            keep.update(round(a + (b - a) * i / steps) for i in range(steps + 1))
            last = b
        for frame in sorted(keep):
            boxes[len(rows)] = {'instances': instances(tracks, frame, scales)}
            rows.append((len(rows), shot_index, frame, round(frame / spec['fps'], 7)))
    check(rows, 'No shots')
    return rows, {'intrinsics': camera, 'frames': boxes}


def run(spec, out, source, full=False):
    rows, boxes = plan(spec)
    # Frames in a plan are strictly increasing and in bounds. A smaller count means a gap.
    if len(rows) != spec['frames']:
        first = next((i for i, _, frame, _ in rows if i != frame), len(rows))
        message = f"Selected {len(rows)} of {spec['frames']} input frames. First omission at {first}."
        check(not full, message + ' Full coverage requested.')
        print(message)
    if source:
        probe(source, spec, spec['frames'])
    out.mkdir()
    with (out / 'timeline.csv').open('x', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(['input_frame', 'shot', 'source_frame', 'source_seconds'])
        writer.writerows(rows)
    (out / 'tracks.json').write_text(json.dumps(boxes, separators=(',', ':')) + '\n')
    if source:
        fps = spec['fps']
        kept = {row[2] for row in rows}
        drop = '+'.join(f'eq(n,{i})' for i in range(spec['frames']) if i not in kept) or '0'
        target = out / 'corrected.mp4'
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-n', '-i', str(source), '-map', '0:v:0',
                        '-vf', f"select='not({drop})',settb=1/{fps},setpts=N", '-an', '-map_metadata', '-1',
                        '-c:v', 'libx264', '-threads', '2', '-pix_fmt', 'yuv420p', '-crf', '15', '-bf', '0',
                        '-r', str(fps), '-fps_mode', 'cfr', '-enc_time_base', f'1:{fps}', '-use_editlist', '0', str(target)], check=True)
        probe(target, spec, len(rows))
    total = sum(len(b['instances']) for b in boxes['frames'].values())
    print(f'{len(rows)} frames, {total} hypotheses, {len(rows)/spec["fps"]:.3f} s')
    if not source:
        print('Plan only. Supply --source to render and verify the video.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('spec', type=Path)
    parser.add_argument('out', type=Path)
    parser.add_argument('--source', type=Path, help='short constant-rate video already in the marked orientation')
    parser.add_argument('--full', action='store_true', help='reject any skipped frame of the marked input, including ramps')
    args = parser.parse_args()
    run(json.loads(args.spec.read_text()), args.out, args.source, args.full)
