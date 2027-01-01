"""Tiny synthetic checks. No checkout, character package, renderer or solver needed."""
import json
from dataclasses import dataclass
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest

import numpy as np
from draft_sweatshirt import cut, select, start, underlayers
from sweatshirt_review import inspect_support, load_layer, measurements, raised


@dataclass(frozen=True)
class Style:
    pattern: str = "long"
    length: float = 0
    width: float = 0
    sleeve: float = 0
    depth: float = 0
    full: float = 0
    neck: str = "round"
    hem: str = "plain"


class Draft(unittest.TestCase):
    def test_scratch_and_explicit_inputs(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            tools = root / "game/tools/characters/clothes"
            tools.mkdir(parents=True)
            (tools / "sweatshirts.py").touch()
            (root / "alias").symlink_to(tools, target_is_directory=True)
            with self.assertRaises(ValueError):
                start(root / "game", root / "alias/result")
            with self.assertRaises(FileExistsError):
                start(root / "game", root)
            for layers in (["a", "a"], ["../a"]):
                with self.assertRaises(ValueError):
                    underlayers(layers, root)
            self.assertFalse((tools / "result").exists())

    def test_cut_calls_only_draft_stages(self):
        # An absent method, including a cache lookup or bake, is a test failure.
        stages = []
        def stage(label, result):
            def record(*args, **kwargs):
                stages.append(label)
                return result
            return record
        pattern = SimpleNamespace(low=.9)
        family = SimpleNamespace(
            np=np, STYLES={"shirt": Style()}, PATTERNS={"long": pattern},
            outlines=stage("outlines", {}), sleeves=stage("sleeves", {}),
            blank=stage("blank", (1, 2, 3)), edges=stage("edges", (1, 2, 3)),
            fit_outline=stage("fit", 4), reshaped=stage("reshape", ((5,), {}, pattern)),
            lay=stage("lay", (SimpleNamespace(P=np.zeros((3, 3))), {})),
            shaped=stage("shape", None))
        args = SimpleNamespace(style="shirt", length=None, width=.01, sleeve=None, depth=None,
                               full=None, neck=None, hem=None)
        style, pattern = select(family, args)
        self.assertEqual(style.width, .01)
        self.assertEqual(family.STYLES["shirt"].width, 0)
        cut(family, None, style, pattern, None)
        self.assertEqual(stages, ["outlines", "sleeves", "blank", "edges", "fit", "reshape", "lay", "shape"])
        args.width = float("nan")
        with self.assertRaises(ValueError):
            select(family, args)

    def test_bind_and_lift(self):
        body = SimpleNamespace(all=3, F=np.array([[0, 1, 2]]))
        with TemporaryDirectory() as tmp:
            layer = Path(tmp)
            blob, table = b"", {}
            for key, kind, values in [
                ("index", "Uint32", [[0, 1, 2], [2, 1, 0]]),
                ("position", "Float32", [[0, 0, 0], [0, -1, 0], [0, -1, .1]]),
                ("place", "Float32", [[1, 0], [0, 1], [.5, .5]]),
                ("triangle", "Uint32", [[0], [0], [0]])]:
                a = np.array(values, dtype=kind.lower())
                table[key] = dict(size=a.shape[1], type=kind, at=len(blob), length=a.size)
                blob += a.tobytes()
            (layer / "garment.bin").write_bytes(blob)
            data = dict(arrays=table, body=3, parts=[], layer=1, id=layer.name)
            (layer / "garment.json").write_text(json.dumps(data))
            p, _, weights, _ = load_layer(layer, body, np.array([0., 1., 0.]))
            np.testing.assert_allclose(weights, [0, 1, .5])
            q = raised(p, np.zeros(3), weights)
            self.assertGreater(q[1, 1], 0)
            np.testing.assert_allclose(q[0], p[0])
            self.assertAlmostEqual(q[1, 0], 2 * q[2, 0])

    def test_sign_and_unreliable_correspondence(self):
        points = np.array([[.02, -.01, 0], [0, -.01, .02], [-.02, -.01, 0], [0, -.01, -.02]])
        joints = dict(hand_l=np.zeros(3), lowerarm_l=np.array([0, 1, 0]))
        loop = np.arange(4).reshape(1, 4)
        result = measurements(SimpleNamespace(joints=joints), points, {"sleeves": {"l": loop}})
        self.assertEqual(result["l"], {"diameterMm": 40, "pastWristMm": 10})
        plane = SimpleNamespace(P=np.zeros((1, 3)), N=np.array([[0., 1., 0.]]),
                                nearest=lambda p: (None, None, np.array([.01, .01, .01, .05])),
                                at=lambda t, b, values: values)
        contact = inspect_support(points, dict(trunk=loop, collar=loop, sleeves={}), plane)
        self.assertEqual(contact["hem"]["minNormalOffsetMm"], -10)
        self.assertEqual(contact["hem"]["unknown"], 1)


if __name__ == "__main__":
    unittest.main()
