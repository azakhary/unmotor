"""Offline inspection on the standard body. Draft skinning, no cloth simulation."""
import json
from pathlib import Path

import cv2
import numpy as np


def load_layer(folder, body, weights):
    data = json.loads((folder / "garment.json").read_text())
    if (data["id"] != folder.name or data["body"] != body.all
            or data.get("base") not in (None, "standard") or data["layer"] >= 2.5
            or any("joint" in part for part in data["parts"])):
        raise ValueError(f"{folder.name} must be a standard-body surface layer below 2.5")
    blob = (folder / "garment.bin").read_bytes()

    def read(key, size, dtype):
        field = data["arrays"][key]
        if field["size"] != size or field["type"] != dtype:
            raise ValueError(f"Unrecognized layer layout for {key}")
        return np.frombuffer(blob, dtype.lower(), field["length"], field["at"]).reshape(-1, size)

    points = read("position", 3, "Float32").astype(float)
    faces = read("index", 3, "Uint32").astype(np.int64)
    uv = read("place", 2, "Float32")
    tri = read("triangle", 1, "Uint32").ravel()
    if (not len(points) or len(faces) < 2 or faces.max() >= len(points) or len(points) != len(uv)
            or len(points) != len(tri) or tri.max() >= len(body.F) or not np.isfinite(points).all()
            or not np.isfinite(uv).all()):
        raise ValueError(f"Invalid layer mesh or binding for {folder.name}")
    bary = np.c_[uv, 1 - uv.sum(1)]
    share = (weights[body.F[tri]] * bary).sum(1)
    return points, faces, share, (94, 108, 142)


def bindings(body, points, loops, weights):
    """Mirror the family's binding regions. A shared vertex receives one weight."""
    arm = loops["sleeves"]["l"]
    result = np.zeros(len(points))
    # The yoke shares the trunk's rim. Blend through the armhole, keep the cuff on the arm.
    for rows, area in ((arm[:5], ["arm_l", "torso"]), (arm[5:], "arm_l")):
        ids = rows.ravel()
        skin = body.surface(area)
        tri, bary, _ = skin.nearest(points[ids])
        result[ids] = skin.at(tri, bary, weights)
    return result


def raised(points, shoulder, weight):
    """Rotate the wearer's left arm through 96 degrees, blending by actual left-arm share."""
    a = np.deg2rad(96)
    rot = np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
    xy = points[:, :2] - shoulder[:2]
    moved = points.copy()
    moved[:, :2] += weight[:, None] * (xy @ rot - xy)
    return moved


def board(scene, shoulder):
    from match import _draw, unit
    from sew import normals
    cells = []
    # Cameras are fixed in metres. The last frame includes the raised wrist.
    size = 384
    for angle, lift in ((0, False), (40, False), (90, False), (180, False), (0, True)):
        a = np.deg2rad(angle)
        rot = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
        image = np.full((size, size, 3), 237, dtype=np.uint8)
        depth = np.full((size, size), -np.inf)
        for rest, faces, weight, colour in scene:
            points = (raised(rest, shoulder, weight) if lift else rest) @ rot
            span, top = (1.5, 1.96) if lift else (1.16, 1.64)
            q = np.c_[points[:, 0] * size / span + size / 2, (top - points[:, 1]) * size / span, points[:, 2]]
            z, tri, bary = _draw(q, faces, size, size)
            visible = (tri >= 0) & (z > depth)
            n = normals(points, faces)
            n = unit((n[faces[tri[visible]]] * bary[visible, :, None]).sum(1))
            light = .50 + .50 * np.maximum(n @ unit(np.array([-.35, .55, .75])), 0)
            image[visible] = np.round(light[:, None] * colour).astype(np.uint8)
            depth[visible] = z[visible]
        label = "Arm +96 deg (proxy)" if lift else f"Rest {angle} deg"
        cells.append(caption(image, label))
    return np.hstack(cells)


def caption(image, label):
    padded = cv2.copyMakeBorder(image, 26, 0, 0, 0, cv2.BORDER_CONSTANT, value=(50, 43, 35))
    return cv2.putText(padded, label, (8, 18), cv2.FONT_HERSHEY_SIMPLEX, .46, (255, 255, 255), 1, cv2.LINE_AA)


def measurements(body, points, loops):
    results = {}
    for side, arm in loops["sleeves"].items():
        wrist = body.joints[f"hand_{side}"]
        axis = wrist - body.joints[f"lowerarm_{side}"]
        axis = axis / np.linalg.norm(axis)
        edge = points[arm[-1]]
        centre = edge.mean(0)
        diameter = np.linalg.norm(edge - np.roll(edge, len(edge) // 2, axis=0), axis=1).mean()
        results[side] = dict(pastWristMm=round(float((centre - wrist) @ axis) * 1000, 2),
                             diameterMm=round(float(diameter) * 1000, 2))
    return results


def inspect_support(points, loops, surface):
    """Local signed normal offsets on near correspondences, never a penetration count."""
    stations = {"hem": loops["trunk"][0], "collar": loops["collar"][-1]}
    for side, arm in loops["sleeves"].items():
        stations["sleeve_" + side] = arm[5:-2].ravel()
        stations["cuff_" + side] = arm[-2:].ravel()
    result = {}
    for name, ids in stations.items():
        tri, b, distance = surface.nearest(points[ids])
        normal = surface.at(tri, b, surface.N)
        diff = points[ids] - surface.at(tri, b, surface.P)
        lengths = np.linalg.norm(normal, axis=1)
        projected = np.sum(diff * normal, axis=1) / np.maximum(lengths, 1e-9)
        valid = (lengths > .5) & (distance < .04) & (np.abs(projected) >= .8 * distance)
        result[name] = {"unknown": int((~valid).sum()), "sampled": len(ids),
                        "minNormalOffsetMm": round(float(projected[valid].min()) * 1000, 2) if valid.any() else None}
    return result


def save(name, image):
    if not cv2.imwrite(name, image):
        raise OSError(f"Cannot save {name}")


def compare_edges(scene, masks, previous):
    import match
    rows, offsets = [], {}
    # First draw the candidate, then test the body and every underlayer against it.
    objects = scene[::-1]
    starts = np.cumsum([0] + [len(item[0]) for item in objects[:-1]])
    vertices = np.vstack([item[0] for item in objects])
    triangles = np.vstack([item[1] + i for i, item in zip(starts, objects)])
    for angle in ("front", "left", "back"):
        tri = match._draw(match.pixels(vertices, angle), triangles, match.WIDE, match.HIGH)[1]
        seen = (tri >= 0) & (tri < len(objects[0][1]))
        target = masks[angle].astype(bool)
        rgb = np.full((*target.shape, 3), 240, dtype=np.uint8)
        rgb[target & seen] = (120, 80, 55)
        rgb[target & ~seen] = (50, 60, 220)
        rgb[~target & seen] = (215, 110, 40)
        tile = cv2.resize(rgb, (300, 400), interpolation=cv2.INTER_AREA)
        rows.append(caption(tile, angle + " / pattern difference"))
        if angle != "left":
            mid = match.WIDE // 2
            def bottom(mask):
                y = np.flatnonzero(mask[:, mid - 3:mid + 4].sum(1) >= 4)
                return int(y[-1]) if len(y) else None
            actual, ref = bottom(seen), bottom(target)
            offsets[angle] = actual - ref if None not in (actual, ref) else None
    save("pattern.png", np.hstack(rows))
    if previous:
        for filename in ("pattern.png", "wearer.png"):
            old = cv2.imread(str(previous / filename))
            current = cv2.imread(filename)
            if old is None or old.shape != current.shape:
                raise ValueError(f"Previous {filename} is missing or mismatched")
            save("compare-" + filename, np.vstack([caption(old, "Previous"), caption(current, "Candidate")]))
    return offsets


def review(body, net, loops, layers, masks, previous):
    from sew import Surface
    weights = body.share("arm_l")
    scene = [(body.P, body.F, weights, (145, 170, 206))]
    supports = {"skin": inspect_support(net.P, loops, body.surface())}
    for folder in layers:
        item = load_layer(folder, body, weights)
        scene.append(item)
        supports["layer/" + folder.name] = inspect_support(net.P, loops, Surface(*item[:2]))
    faces = net.all()
    share = bindings(body, net.P, loops, weights)
    scene.append((net.P, faces, share, (205, 162, 89)))
    save("wearer.png", board(scene, body.joints["upperarm_l"]))
    offsets = compare_edges(scene, masks, previous)
    np.savez(Path("net.npz"), position=net.P, index=faces, arm_l=share,
             trunk=loops["trunk"], collar=loops["collar"], **loops["sleeves"])
    return dict(cuffs=measurements(body, net.P, loops), supports=supports,
                centreHemBelowPatternPx=offsets)
