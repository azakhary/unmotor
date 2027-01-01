"""Synthetic map and mesh checks for the standalone tools."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "scripts"


class Checks(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.w = Path(folder.name)

    def tool(self, name, *args, error=None):
        process = subprocess.run([sys.executable, "-B", ROOT / name, *args], cwd=self.w, capture_output=True, text=True)
        if error:
            self.assertNotEqual(process.returncode, 0)
            self.assertIn(error, process.stderr)
        else:
            self.assertEqual(process.returncode, 0, process.stderr)

    def test_shared_edge_and_collision(self):
        mesh = """v 0 0 0
v 2 0 0
v 2 2 0
v 0 2 0
vt 0 0
vt 1 0
vt 1 1
vt 0 1
f 1/1 2/2 3/3
f -4/-4 -2/-2 -1/-1
"""
        obj = self.w / "mesh.obj"
        obj.write_text(mesh)
        self.tool("check_uv.py", "mesh.obj", "audit", "--size", "64")
        first = json.loads((self.w / "audit/uv.json").read_text())
        self.assertEqual(first["covered_fraction"], 1)
        self.assertEqual(first["multiple_coverage_texels"], 0)
        np.testing.assert_allclose(first["px_per_m_min_median_max"], [32]*3)
        np.testing.assert_allclose(first["anisotropy_median_p95_max"], [1]*3)
        obj.write_text(mesh + "f 3/3 2/2 1/1\n")
        self.tool("check_uv.py", "mesh.obj", "over", "--size", "64")
        second = json.loads((self.w / "over/uv.json").read_text())
        self.assertGreater(second["multiple_coverage_texels"], 1900)
        self.assertEqual(second["negative_uv_area"], [11])
        obj.write_text(mesh + "f 1 2 3\n")
        self.tool("check_uv.py", "mesh.obj", "broken", error="texture coordinate")

    def test_normal_orientation(self):
        # A regular height profile with strong vertical variation and one deliberate paint seam.
        y, x = np.mgrid[0:48, 0:64]
        z = np.rint(127 + 100*np.sin(y*2*np.pi/12)).astype(np.uint8)
        for name, field in [("h", z), ("r", 255-z), ("c", (x*4).astype(np.uint8))]:
            Image.fromarray(field).save(self.w / (name + ".png"))
        base = ("check_tile.py", "c.png", "h.png", "r.png")
        dims = ("--span", "2", "1", "--depth", "0.05")
        self.tool(*base, "one", *dims)
        self.assertFalse((self.w / "one/repeat-normal.png").exists())
        with Image.open(self.w / "one/normal-from-height.png") as normal:
            self.assertGreater(normal.getpixel((0, 0))[1], 128)
            inverted = np.array(normal)
        inverted[:, :, 1] = 255 - inverted[:, :, 1]
        Image.fromarray(inverted).save(self.w / "inverted.png")
        self.tool(*base, "two", *dims, "--normal", "inverted.png")
        with Image.open(self.w / "two/repeat-normal.png") as repeated:
            np.testing.assert_array_equal(np.asarray(repeated), np.tile(inverted, (3, 3, 1)))
        report = json.loads((self.w / "two/tile.json").read_text())
        self.assertLess(report["normal"]["invert_green_angle_median_p95"][1], 1)
        self.assertGreater(report["normal"]["as_is_angle_median_p95"][0], 10)
        self.assertEqual(report["colour"]["left_right"]["across_edge_mae"], 252)
        self.assertEqual(report["colour"]["left_right"]["interior_mae"], 4)
        self.tool(*base, "one", *dims, error="exists")
        Image.new("L", (32, 32)).save(self.w / "r.png")
        self.tool(*base, "bad", *dims, error="same dimensions")

    def test_roughness_drift(self):
        # The paint and height align but the roughness boundary is three pixels late.
        paint = np.zeros((8, 12), dtype=np.uint8)
        paint[:, 4:] = 255
        rough = np.roll(paint, 3, axis=1)
        Image.fromarray(paint).save(self.w / "c.png")
        Image.fromarray(rough).save(self.w / "r.png")
        self.tool("check_tile.py", "c.png", "c.png", "r.png", "set", "--span", "2", "1", "--depth", ".01")
        for name, channel in [("repeat.png", paint), ("repeat-height.png", paint), ("repeat-rough.png", rough)]:
            with Image.open(self.w / "set" / name) as tiled:
                np.testing.assert_array_equal(np.asarray(tiled.convert("L")), np.tile(channel, (3, 3)))
        with Image.open(self.w / "set/registration.png") as height:
            self.assertEqual(height.getpixel((4, 2)), (255, 255, 255))
        with Image.open(self.w / "set/registration-rough.png") as shifted:
            self.assertEqual(shifted.getpixel((4, 2)), (255, 0, 0))
            self.assertEqual(shifted.getpixel((7, 2)), (0, 255, 255))


if __name__ == "__main__":
    unittest.main()
