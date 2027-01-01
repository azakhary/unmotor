# Layout, donors and styled previews

Start with one representative page or dialog before a batch. Keep the input captures unmodified. Use the game’s actual viewport and readable labels. If a screenshot contains personal or test data, replace it with representative content where needed before sharing it.

## Donor sheet

Find the current runtime owner of each major control, then trace its atlas entry, source pixels and state variants. Search adjacent features for shared semantics (e.g., an automation icon may belong to quests). An unstretched 12-pixel cap explains very little about how an action button looks. Capture an existing rendered specimen when the shape or caption treatment matters. Use a small, screen-specific sheet. Include background donors if the underlay is visible. The generator must receive the real images in addition to written descriptions.

The synthetic example maps two symbols to upgrade and shortage slots. In these commands `SKILL` points to this installed folder, and outputs are in your working directory. The path-based tools also work with ordinary Python if their dependencies are installed.

```sh
WORK=$(mktemp -d)
mkdir -p review
uv run --no-project --with 'pillow>=10.1' python -B "$SKILL/scripts/make_samples.py" "$WORK/assets"
uv run --no-project --with 'pillow>=10.1' python "$SKILL/scripts/donor_sheet.py" \
  "$WORK/assets/donor-sheet/slots.json" review/donors.png
```

Use your own JSON list with an `alias`, `slot` and `file` per item. File paths resolve relative to its manifest. The output PNG visibly numbers the references. For wide rendered buttons or panels, pass e.g. `--cell-width 384 --art-height 160` or attach the original full-resolution specimen separately so the lip and border stay legible. Its sibling JSON records each slot, source dimensions and hash. Supply the PNG as an image input and describe how each number maps to the screen. For example, “Use #1 beside Food cost and #2 beside Gem shortage cost. Do not paint those numbers or labels into the UI.”

## Pass 1 · Layout only

Use the layout screenshot as the image edit input. Adapt the following prompt.

> Redraw this screen as a grayscale low-fidelity wireframe at the same aspect ratio. Keep every panel, row, divider, tab, badge, text line and icon slot in its relative position and size. Replace illustrations with crossed boxes. Use thin neutral outlines and plain text. Preserve the close X, lock semantics, selected tab, clipped last row and dimmed underlay. Keep [list of strings] verbatim. Output only the screen.

Review normalized positions and sizes, row count, partially visible content, slider handle, toggle state and the modal underlay. A change from 923×2000 to 852×1846 can preserve layout. A missing row or a toggle replaced by a labeled button changes it. For a new flow, an interactive grayscale HTML study gives you empty, ready and disabled states. Use its chosen state as the layout image.

## Pass 2 · Style

Supply the references in the order described in the prompt. When a tool accepts multiple images, attach them as image inputs. Load local images as required by the host. Use an **edit conditioned on the layout**. Adapt the following prompt.

> Image 1 controls layout, exact text, counts, states and geometry. Image 2 is our current game and controls the font, materials, edge treatment and world/HUD. Image 3 is our numbered donor sheet. Place its assets according to [slot map]. Keep [specific shell/underlay] from Image 2. Apply [observed palette/actions and edge treatment] to [requested region]. Preserve [precise foreground constraints]. Return one finished screen at Image 1's aspect ratio, without annotations or new controls.

For a HUD-only replacement, spell out “change only this card. Retain the camera, scene, HUD buttons and hotbar.” For an illustrated help page, include an extra source image for the subject or action that the crossed boxes no longer convey. Supply the intended chip, state, and icon semantics for each slot. Repeat the style decisions across screens. Do not inherit another screen's geometry. For a new art direction, retain the approved subset and explicitly omit obsolete donors.

For two linked screens, make the second pass use the first approved screen as its real underlay. In `docs/hud/action/fight.txt`, the order is layout, gameplay, donors, chat. For `docs/hud/action/skills.txt`, it changes to layout, approved HUD, existing Journal shell, donors. Match the role order to the actual prompt. Reuse the original fonts, icon colors and bindings when a study invents an ability or fills an empty orb.

Inspect at actual display size and enlarged. Look for duplicated close buttons, swapped icons, copied HUD from the wrong shot, invented currencies, misleading rewards and legibility behind a dimmer. Make a targeted edit of the existing version when that will preserve accepted decisions. In production, use the real assets and authored strings even when the image remains approximate.

## Ordered image requests

For Rivetland use [Nano Banana and reference preparation](../../generating-references/SKILL.md) where available and authorized. With another authorized editor preserve the same role order. A prompt mentioning a local file cannot supply its pixels. Use an edit for a layout-conditioned pass. Request one full-size, high-quality result and maintain the source aspect ratio. Give each revision a fresh filename.

1. Before any paid call check the approved model, billing scope, reference rights and whether the editor accepts the number of images and output format. If a credential source is needed, use the designated connection or request a secret-manager reference or environment variable name privately. Never request a raw secret in chat. Keep values, sensitive URLs, private screenshots and credential paths out of logs and review files.
2. Rehearse the ordered filenames, sizes, output path and prompt offline. Make the layout edit with only the layout input, then the styled edit with the ordered assets selected for this page. Stop at any requested decision point. Save the actual output, known model, resolution, prompt and roles. If authentication, transparency, model access or image count fails, surface it and resolve the issue before spending again or changing providers.
3. For a missing isolated symbol, attach the chosen panel as style, a subject reference where helpful and a donor close-up for edge thickness. Request a large transparent master with breathing room and no panel, text, border frame, shadows reaching an edge or interior backdrop. A sheet should state the row-major identities, equal cell count and clear gutters. Verify real alpha before extraction.
4. If only opaque images are available, choose a flat matte absent from all subjects. Sample background pixels along each perimeter, reject gradients and artificial checkerboards. Mask the unambiguous background, separately inspect enclosed holes, derive partial coverage along the narrow transition and remove key spill before downsampling. For estimated alpha a, linear color C and matte B, estimate foreground as (C − (1 − a) B) / a only at nontrivial coverage. Near zero coverage extend color from adjacent reliable foreground. Inspect over black, white and the target panel. If a color is shared with the subject, split the sheet or obtain genuine alpha. Recheck the [sheet extraction contract](extract-and-slice.md).

## Standalone dry run

An older default for this workflow was OpenAI Sunburst (`gpt-image-2.5-sunburst`). Treat this as a historical identifier. Confirm actual availability and the requested model before use. Keep the launcher independent of any account. The following offline rehearsal takes only local images and a prompt, checks that the files decode and prints the request in attachment order. It reads no credentials and sends nothing. Provide the named files in a review directory and use a Python interpreter with Pillow.

```sh
python3 -B - review/styled.txt review/wireframe.png review/current.png review/donors.png <<'PY'
from pathlib import Path
from hashlib import sha256
from PIL import Image
import sys
prompt, *inputs = map(Path, sys.argv[1:])
text = prompt.read_text(encoding="utf-8").strip()
if not text or len(inputs) not in (1, 3, 4):
    raise SystemExit("Expected a prompt and one layout or three to four style inputs")
roles = ("layout", "current", "donors", "supplement")
for i, item in enumerate(inputs):
    with Image.open(item) as image:
        image.load()
        print(i + 1, roles[i], item.name, image.size, sha256(item.read_bytes()).hexdigest())
print(text)
PY
```

For the grayscale pass give the same command only the wireframe prompt file and the original layout input. For the styled pass the fourth optional image can be an approved style board, earlier selected page or subject reference. For a different order, edit `roles` in the rehearsal to match each actual attachment, such as `("layout", "approved HUD", "dialog", "donors")` for the Skills window. Inspect this manifest locally. When authorized, select the model in the available editor, attach the verified files in that order and transfer the prompt. For direct API use let the authorized adapter resolve the credential privately from its designated source, use its edit interface, request transparency only when supported and verify the returned image dimensions and mode. This procedure has no automatic live fallback.
