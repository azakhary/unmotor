"""Read rest vertices and triangle lists from Character Lab kit exports, without loading the Lab."""
import json
import math
from pathlib import Path
import struct


def glb_mesh(path, name):
    """Only the uncompressed, indexed positions written by the kit exporters."""
    data = path.read_bytes()
    magic, version, size, length, tag = struct.unpack_from('<4sIII4s', data)
    binary, kind = struct.unpack_from('<I4s', data, 20 + length)
    if (magic, version, size, tag, kind) != (b'glTF', 2, len(data), b'JSON', b'BIN\0') or binary + 28 + length != size:
        raise ValueError(f'{path} needs a GLB 2.0 JSON and BIN chunk')
    doc = json.loads(data[20:20 + length])
    blob = memoryview(data)[28 + length:]

    def read(index, position=False):
        if index < 0:
            raise ValueError('negative accessor index')
        a = doc['accessors'][index]
        if a['bufferView'] < 0:
            raise ValueError('negative buffer view index')
        v = doc['bufferViews'][a['bufferView']]
        types = {5126: 'fff'} if position else {5121: 'B', 5123: 'H', 5125: 'I'}
        if (a['type'] != ('VEC3' if position else 'SCALAR') or a['componentType'] not in types
                or v['buffer'] != 0 or a.get('normalized') or 'sparse' in a):
            raise ValueError(f'unexpected kit accessor {index} in {path}')
        item = struct.Struct('<' + types[a['componentType']])
        stride = v.get('byteStride', item.size)
        base, skip, count = v.get('byteOffset', 0), a.get('byteOffset', 0), a['count']
        if (min(base, skip) < 0 or count < 1 or stride < item.size or base + v['byteLength'] > binary
                or skip + (count - 1) * stride + item.size > v['byteLength']):
            raise ValueError(f'invalid bounds for accessor {index}')
        return [item.unpack_from(blob, base + skip + i * stride) for i in range(count)]

    mesh, = [m for m in doc['meshes'] if m.get('name') == name]
    p = mesh['primitives'][0]
    if p.get('mode', 4) != 4:
        raise ValueError(f'{name} must contain triangles')
    indices = [p['indices']]
    if name == 'Cloth':
        indices.extend(mesh['extras']['distant'])
    return read(p['attributes']['POSITION'], True), [[i for i, in read(a)] for a in indices]


def player_mesh(root, style, sex):
    folder = root / style
    facts = json.loads((folder / 'hair.json').read_text())
    if facts['head'] != 'kit-' + sex:
        raise ValueError('review and player kit heads differ')
    matrix = json.loads((root / 'heads' / facts['head'] / 'place.json').read_text())
    if len(matrix) != 16 or not all(map(math.isfinite, matrix)):
        raise ValueError('expected the 16 column-major numbers from bust.mjs')
    data = (folder / 'hair.bin').read_bytes()
    n, counts = facts['points'], facts['lists']
    # player.py writes positions, UVs, four shorts, four joints and four weights.
    offset = 36 * n
    if n <= 0 or any(k <= 0 for k in counts) or len(data) != offset + 4 * sum(counts):
        raise ValueError('hair.bin does not match its manifest')
    points = [tuple(matrix[k]*x + matrix[k+4]*y + matrix[k+8]*z + matrix[k+12] for k in range(3))
              for x, y, z in struct.iter_unpack('<fff', memoryview(data)[:12*n])]
    levels = []
    for count in counts:
        levels.append(struct.unpack_from(f'<{count}I', data, offset))
        offset += 4 * count
    return points, levels


def load(data, game, player, npc):
    sex, frame = data['sex'], data['frame']
    if sex not in ('man', 'woman') or frame not in ('head', 'bust', 'long'):
        raise ValueError('choose man/woman and head/bust/long')
    if game is None:
        if player or npc or 'example' not in data:
            raise ValueError('supply --game PATH and either --npc ID or --player ID for exported hair')
        example = data['example']
        return example['head'], example['hair'], example['camera'], 'synthetic'
    style = player or npc
    if 'example' in data or not style or Path(style).name != style or style in ('.', '..'):
        raise ValueError('remove the example block and supply a single style ID')
    lab = game / 'output/character-lab'
    path = game / 'tools/characters/hair/frames.json'
    frames = json.loads(path.read_text())
    width, drop = frames['frames'][frame]
    # Same kit standing offset as volume.about. Positions in the GLBs are already in metres.
    camera = width, frames['top'][sex] - drop, {'man': .0186, 'woman': .0002}[sex]
    head = glb_mesh(lab / 'npc/bodies' / sex / 'hero.glb', 'Face')
    if player:
        hair = player_mesh(lab / 'hair', player, sex)
    else:
        hair = glb_mesh(lab / 'npc/pieces' / npc / 'piece.glb', 'Cloth')
    return head, hair, camera, ('player/' if player else 'npc/') + style
