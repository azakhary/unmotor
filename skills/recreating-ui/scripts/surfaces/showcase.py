"""Generate a standalone HTML review of a baked catalog with a live stretch slider."""
import argparse
import base64
from html import escape
import json
from pathlib import Path


def data_url(path):
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def card(record, root):
    key, family = record["id"], record["family"]
    folder = root / family
    texture = data_url(folder / (key + ".png"))
    source = data_url(folder / (key + ".src.png"))
    rebuilt = data_url(folder / (key + ".rebuilt.png"))
    sl = record["slice"]
    if sl["mode"] == "fixed":
        demo = f'<img class="fixed" src="{texture}" alt="Fixed texture">'
    else:
        top, right, bottom, left = (int(sl[k]) for k in ("top", "right", "bottom", "left"))
        native_width, native_height = record["texture"]
        height = native_height if sl["mode"] == "three-h" else max(64, native_height)
        minimum = max(1, native_width)
        initial = max(minimum, min(300, record["bbox"][2] - record["bbox"][0]))
        style = (f'width:{initial}px;height:{height}px;box-sizing:border-box;'
                 f'border-style:solid;border-width:{top}px {right}px {bottom}px {left}px;'
                 f'border-image:url({texture}) {top} {right} {bottom} {left} fill / '
                 f'{top}px {right}px {bottom}px {left}px stretch')
        demo = (f'<div class="demo" style="{style}"></div><label>Width <input type="range" '
                f'min="{minimum}" max="{max(initial, 500)}" value="{initial}" '
                'oninput="this.closest(\'article\').querySelector(\'.demo\').style.width=this.value+\'px\';'
                'this.nextElementSibling.value=this.value"><output>' + str(initial) + '</output> px</label>')
    return (f'<article><h2>{escape(key)}</h2><p>{escape(family)} · {escape(sl["mode"])}</p>'
            f'<div class="pair"><figure><img src="{source}" alt="Measured source"><figcaption>Source</figcaption></figure>'
            f'<figure><img src="{rebuilt}" alt="Rebuilt at source size"><figcaption>Rebuilt</figcaption></figure></div>'
            f'{demo}</article>')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("catalog", type=Path, help="kit.json emitted by bake.py")
    parser.add_argument("out", type=Path, help="new HTML file")
    args = parser.parse_args()
    if args.out.exists():
        parser.error("choose a new output filename")
    records = json.loads(args.catalog.read_text())
    html = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>UI surface review</title><style>body{font:16px system-ui;background:#20242a;color:#f4f4f4;margin:24px}
article{border-top:1px solid #78818a;padding:12px 0;overflow:auto}figure{margin:0;max-width:100%}figure img{max-width:100%}
.pair{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:20px}figcaption,label{color:#c5c9cc}label{display:block;margin-top:12px}</style>
<h1>UI surface review</h1>"""
    html += "".join(card(r, args.catalog.parent) for r in records)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(html + "</html>")


if __name__ == "__main__":
    main()
