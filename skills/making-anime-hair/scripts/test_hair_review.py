"""Tiny synthetic review cases. Run python3 -B scripts/test_hair_review.py from this skill."""
from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
import struct
from tempfile import TemporaryDirectory
import unittest

from hair_mesh import load
from pair_views import compare
from scalp_coverage import review

ASSETS = Path(__file__).resolve().parents[1] / 'assets'


def write_glb(path, name, points, levels):
    # The kit stores positions once, then a near index accessor and any distant lists.
    blob = bytearray()
    views, accessors = [], []
    for i, data in enumerate([points] + levels):
        raw = b''.join(struct.pack('<3f', *p) for p in points) if i == 0 else struct.pack(f'<{len(data)}H', *data)
        views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(raw)))
        blob.extend(raw)
        accessors.append(dict(bufferView=i, componentType=5123 if i else 5126, count=len(data),
                              type='SCALAR' if i else 'VEC3'))
    mesh = dict(name=name, primitives=[dict(attributes=dict(POSITION=0), indices=1)],
                extras=dict(distant=list(range(2, len(levels)+1))))
    text = json.dumps(dict(meshes=[mesh], accessors=accessors, bufferViews=views)).encode()
    text += b' ' * (-len(text) % 4)
    path.parent.mkdir(parents=True)
    path.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, len(blob)+len(text)+28, len(text), b'JSON')
                     + text + struct.pack('<I4s', len(blob), b'BIN\0') + blob)


class ReviewTests(unittest.TestCase):
    def setUp(self):
        self.data = json.loads((ASSETS / 'scalp-review.json').read_text())
        self.head, self.hair, self.camera, _ = load(self.data, None, None, None)

    def rows(self):
        return list(review(self.data, self.head, self.hair, self.camera, 64))

    def test_protect_open_part_but_reject_a_far_hole(self):
        self.assertTrue(all(r['ok'] for r in self.rows()))
        self.hair[1][2] = self.hair[1][2][6:]
        bad, = [r for r in self.rows() if not r['ok']]
        self.assertEqual((bad['lod'], bad['region'], bad['failed']), (2, 'fringe', 608))
        self.assertEqual(bad['box1024'], [128, 128, 448, 640])

    def test_part_blocked_only_at_middle(self):
        self.hair[1][1].extend([3, 2, 5, 3, 5, 4])
        bad, = [r for r in self.rows() if not r['ok']]
        self.assertEqual((bad['lod'], bad['expect'], bad['failed']), (1, 'open', 256))

    def test_hair_behind_skin_and_empty_masks(self):
        for p in self.hair[0]:
            p[2] = -.01
        self.assertTrue(all(r['failed'] == 1248 for r in self.rows() if r['expect'] == 'cover'))
        self.data['views'][0]['regions'][0]['polygon'] = [[0,0],[32,0],[32,32],[0,32]]
        with self.assertRaisesRegex(ValueError, 'no testable'):
            self.rows()

    def test_kit_binary_paths_and_head_transform(self):
        del self.data['example']
        with TemporaryDirectory() as temp:
            root = Path(temp)
            frames = root / 'tools/characters/hair/frames.json'
            frames.parent.mkdir(parents=True)
            frames.write_text(json.dumps(dict(frames={'head': [1.024, 0]}, top={'woman': 0})))
            lab = root / 'output/character-lab'
            write_glb(lab/'npc/bodies/woman/hero.glb', 'Face', *self.head)
            points, levels = self.hair
            levels[2] = levels[2][6:]
            write_glb(lab/'npc/pieces/style/piece.glb', 'Cloth', points, levels)
            folder = lab / 'hair/style'
            folder.mkdir(parents=True)
            kit = lab / 'hair/heads/kit-woman'
            kit.mkdir(parents=True)
            (kit/'place.json').write_text('[1,0,0,0,0,1,0,0,0,0,1,0,1,0,0,1]')
            (folder/'hair.json').write_text(json.dumps(dict(head='kit-woman', points=len(points),
                                                          lists=list(map(len, levels)))))
            (folder/'hair.bin').write_bytes(b''.join(struct.pack('<3f', x-1, y, z) for x,y,z in points)
                                            + bytes(24*len(points))
                                            + b''.join(struct.pack(f'<{len(a)}I', *a) for a in levels))
            for player, npc in [('style', None), (None, 'style')]:
                self.head, self.hair, self.camera, _ = load(self.data, root, player, npc)
                bad, = [r for r in self.rows() if not r['ok']]
                self.assertEqual((bad['lod'], bad['failed']), (2, 608))

    def test_signed_tip_edit(self):
        target = json.loads((ASSETS/'curl-points.json').read_text())
        draft = json.loads((ASSETS/'curl-draft.json').read_text())
        with redirect_stdout(StringIO()) as lines:
            self.assertEqual(compare(target, draft, 3), 1)
        self.assertIn('primary (-4.38, +4.38) mm side (-2.19, +4.38) mm', lines.getvalue())
        draft['points'].reverse()
        with self.assertRaisesRegex(ValueError, 'labels'):
            compare(target, draft, 3)


if __name__ == '__main__':
    unittest.main()
