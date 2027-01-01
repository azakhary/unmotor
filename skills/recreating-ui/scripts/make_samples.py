"""Construct synthetic UI inputs in a fresh folder. No external images or fonts."""
import argparse
import shutil
from pathlib import Path

from PIL import Image, ImageDraw


def samples(out):
    templates = Path(__file__).resolve().parents[1] / "assets"
    out.mkdir(parents=True, exist_ok=False)
    for folder in ("donor-sheet", "extraction", "measured-button"):
        shutil.copytree(templates / folder, out / folder)

    # Large, asymmetric food sprite exercises the packer's page and density math.
    food = Image.new("RGBA", (148, 160))
    d = ImageDraw.Draw(food)
    d.ellipse((69, 6, 124, 55), fill="#75a34c", outline="#283a2c", width=5)
    d.line((74, 63, 58, 16), fill="#473322", width=9)
    d.ellipse((8, 43, 139, 154), fill="#d34441", outline="#471d26", width=6)
    d.arc((23, 56, 119, 143), 190, 256, fill="#ffd0a0", width=8)
    food.save(out / "donor-sheet/food.png")

    gem = Image.new("RGBA", (144, 144))
    d = ImageDraw.Draw(gem)
    d.polygon([(72, 6), (134, 49), (72, 138), (10, 49)], fill="#2e4370", outline="#16243e", width=5)
    d.polygon([(72, 14), (120, 49), (72, 110), (24, 49)], fill="#53ccea")
    d.polygon([(72, 14), (72, 64), (24, 49)], fill="#d7fdff")
    gem.save(out / "donor-sheet/gem.png")

    icons = Image.new("RGBA", (300, 128))
    d = ImageDraw.Draw(icons)
    d.ellipse((36, 17, 105, 86), outline="#b8782a", width=13)
    d.line((96, 77, 130, 111), fill="#b8782a", width=14)
    d.line([(190, 67), (222, 94), (276, 33)], fill="#539644", width=15, joint="curve")
    icons.save(out / "extraction/icons-sheet.png")

    well = Image.new("RGB", (329, 66), "#424850")
    d = ImageDraw.Draw(well)
    d.rounded_rectangle((0, 0, 328, 65), radius=11, fill="#181828", outline="#c9b484", width=4)
    # Obstruction must never reach the mirrored cap.
    d.rectangle((65, 12, 318, 53), fill="#ed845a")
    well.save(out / "extraction/well-crop.png")

    button = Image.new("RGB", (171, 83), "#c4bdb1")
    d = ImageDraw.Draw(button)
    d.rounded_rectangle((0, 0, 170, 82), radius=26, fill="#0a0807")
    d.rounded_rectangle((5, 5, 165, 77), radius=21, fill="#c12328")
    d.rounded_rectangle((5, 5, 165, 52), radius=21, fill="#f76d6f")
    d.rounded_rectangle((5, 21, 165, 65), radius=10, fill="#ec2e33")
    for left, right in [(26, 56), (56, 26)]:
        d.line((70, left, 100, right), fill="#ffffff", width=8)
    button.save(out / "measured-button/source.png")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("out", type=Path, help="fresh directory for synthetic examples")
    try:
        samples(cli.parse_args().out)
    except OSError as error:
        cli.error(str(error))
