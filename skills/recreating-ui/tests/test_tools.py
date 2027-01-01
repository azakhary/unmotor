"""Exercise the offline example pipeline in a temporary directory."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from PIL import Image


ROOT = Path(__file__).resolve().parents[1] / "scripts"


def run(tool, *args, error=None):
    result = subprocess.run([sys.executable, "-B", ROOT / tool, *args], capture_output=True, text=True)
    if error is None:
        if result.returncode:
            raise AssertionError(result.stderr)
    elif result.returncode == 0 or error not in result.stderr:
        raise AssertionError(f"Expected error containing {error!r}, got {result.stderr!r}")
    return result.stdout


def read(path):
    return json.loads(path.read_text())


class Pipeline(unittest.TestCase):
    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.w = Path(scratch.name)
        self.samples = self.w / "inputs"
        run("make_samples.py", self.samples)

    def test_measure(self):
        src = self.samples / "measured-button"
        target = src / "source.png"
        scan = run("surfaces/inspect_pixels.py", target, "scan", "v", "30", "0", "40")
        self.assertIn("#ec2e33", scan)
        for mode in ["grid", "zoom"]:
            run("surfaces/inspect_pixels.py", target, mode, "--out", self.w / (mode + ".png"))
        out = self.w / "kit"
        run("surfaces/bake.py", "--catalog", src / "catalog.json", "--out", out)
        entry, = read(out / "kit.json")
        self.assertEqual(entry["texture"], [58, 58])
        with Image.open(out / "buttons/btn-close@2x.png") as img:
            self.assertEqual(img.size, (116, 116))
            self.assertEqual(img.getpixel((0, 0))[3], 0)
            self.assertEqual(img.getpixel((58, 58)), (236, 46, 51, 255))
        run("surfaces/showcase.py", out / "kit.json", self.w / "review.html")
        self.assertIn("data:image/png;base64,", (self.w / "review.html").read_text())
        run("compare_views.py", target, out / "buttons/btn-close.rebuilt.png", self.w / "board.png")
        run("compare_views.py", target, out / "buttons/btn-close.png", self.w / "bad.png",
            error="different aspect ratios")

    def test_icons(self):
        src = self.samples / "donor-sheet"
        run("donor_sheet.py", src / "slots.json", self.w / "donors.png")
        self.assertEqual([r["number"] for r in read(self.w / "donors.json")], [1, 2])
        src = self.samples / "extraction"
        dest = self.w / "icons"
        spec = src / "icons-spec.json"
        cmd = ("extract/extract.py", "sheet", "--source", src / "icons-sheet.png", "--spec", spec, "--out", dest)
        run(*cmd)
        for record in read(dest / "metadata.json")["icons"]:
            with Image.open(dest / (record["name"] + ".png")) as icon:
                self.assertEqual(icon.size, (40, 40))
                self.assertIsNotNone(icon.getchannel("A").getbbox())
        run(*cmd, error="new directory")
        spec.write_text(json.dumps({**read(spec), "columnStops": [0, 0.3, 1]}))
        run(*cmd[:-1], self.w / "split", error="gutter")
        self.assertFalse((self.w / "split").exists())

    def test_key(self):
        image = Image.new("RGB", (24, 24), (255, 0, 255))
        image.paste((20, 20, 20), (4, 4, 20, 20))
        image.paste((135, 25, 175), (6, 6, 18, 18))
        image.paste((255, 0, 255), (10, 10, 14, 14))
        image.paste((20, 20, 20), (9, 9, 15, 10))
        for pos in ((10, 11), (13, 11)):
            image.putpixel(pos, (189, 67, 189))
        image.paste((20, 20, 20), (9, 9, 10, 15))
        image.paste((20, 20, 20), (14, 9, 15, 15))
        image.paste((20, 20, 20), (9, 14, 15, 15))
        image.save(self.w / "key.png")
        run("extract/magenta.py", self.w / "key.png", self.w / "clean.png")
        with Image.open(self.w / "clean.png") as out:
            self.assertEqual(out.getpixel((7, 7)), (135, 25, 175, 255))
            self.assertEqual(out.getpixel((12, 12))[3], 0)
            self.assertEqual(out.getpixel((10, 11)), (123, 134, 123, 128))

    def test_pack(self):
        src = self.samples / "extraction"
        well = self.w / "well"
        run("extract/extract.py", "cap", "--source", src / "well-crop.png",
            "--spec", src / "well-spec.json", "--out", well)
        guides = well / "surface.9.png"
        run("extract/extract.py", "strip", "--source", guides, "--out", self.w / "clean")
        self.assertEqual((well / "texture.png").read_bytes(), (self.w / "clean/texture.png").read_bytes())
        manifest = self.w / "example.json"
        items = read(ROOT / "atlas/example.json")
        items["assets"][2]["path"] = "inputs/donor-sheet/food.png"
        manifest.write_text(json.dumps(items))
        atlas = self.w / "atlas"
        run("atlas/pack.py", manifest, atlas, "--max-page", "168")
        kit = read(atlas / "kit.json")
        self.assertEqual(len(kit["pages"]), 2)
        self.assertEqual(kit["assets"]["well"]["insets"], [18, 12, 18, 12])
        for item in items["assets"]:
            alias = item["alias"]
            meta = read(atlas / kit["pages"][kit["assets"][alias]["page"]])
            frame = meta["frames"][alias]["frame"]
            x, y, w, h = (frame[k] for k in ("x", "y", "w", "h"))
            source = self.w / item["path"] if alias != "well" else well / "texture.png"
            with Image.open(atlas / meta["meta"]["image"]) as page, Image.open(source) as sprite:
                self.assertEqual(page.crop((x, y, x+w, y+h)).tobytes(), sprite.tobytes())
                self.assertEqual(page.getpixel((x-1, y+h//2)), sprite.getpixel((0, h//2)))
        with Image.open(guides) as img:
            img.putpixel((1, 0), (255, 0, 0, 255))
            img.save(self.w / "invalid.png")
        run("extract/extract.py", "strip", "--source", self.w / "invalid.png",
            "--out", self.w / "bad", error="opaque black")


if __name__ == "__main__":
    unittest.main()
