# Use this folder in another game

The game's source or asset exports, a layout reference, a current style capture, and access to the chosen image generator are the job inputs. This skill supplies the prompts, worksheet, processors, fixtures and fallback atlas/Pixi adapter. You can do all offline preparation with Python 3.12, Pillow 10.1+, NumPy and SciPy. An authorized image editor is needed for live generation. The project's renderer and build tools remain the destination for production UI.

## First screen

1. Make a review directory in the destination project. Store the original captures, fill in the [screen worksheet](../assets/screen-worksheet.md), and collect the real art files for that screen.
2. Start with the two [image passes](image-passes.md). When continuing from an existing approved preview, keep the selected file and skip the completed generation stages. For live edits, use [the provider procedure](image-passes.md#ordered-image-requests).
3. Map parts to existing controls. For the first genuinely missing surface, compare the measured and extracted routes on the included fixtures, then replace the sample source, coordinates and target density with this game's values.
4. Pack the chosen components using the project importer or the [fallback atlas recipe](atlas.md). Render a representative screen, check its entry point and action, and save the [matched comparison](runtime.md#verify-appearance-and-action-separately). Good starting states for a small inventory panel are empty, one item, overflow and disabled action.

## Try the offline tools without a game

Run from this skill folder and use a fresh working directory. Install dependencies into that working directory. A virtual environment is sufficient. The following POSIX shell commands leave the installed skill untouched.

```sh
SKILL=$PWD
WORK=$(mktemp -d)
python3 -m venv "$WORK/venv"
PY="$WORK/venv/bin/python"
"$PY" -m pip install 'Pillow>=10.1' numpy scipy
"$PY" -B "$SKILL/scripts/make_samples.py" "$WORK/assets"
"$PY" -B "$SKILL/scripts/donor_sheet.py" "$WORK/assets/donor-sheet/slots.json" "$WORK/donors.png"
"$PY" -B "$SKILL/scripts/surfaces/bake.py" --catalog "$WORK/assets/measured-button/catalog.json" --out "$WORK/bake"
"$PY" -B "$SKILL/scripts/surfaces/showcase.py" "$WORK/bake/kit.json" "$WORK/surface-review.html"
"$PY" -B "$SKILL/scripts/extract/extract.py" sheet --source "$WORK/assets/extraction/icons-sheet.png" --spec "$WORK/assets/extraction/icons-spec.json" --out "$WORK/icons"
"$PY" -B "$SKILL/scripts/extract/extract.py" cap --source "$WORK/assets/extraction/well-crop.png" --spec "$WORK/assets/extraction/well-spec.json" --out "$WORK/well"
cp "$WORK/assets/donor-sheet/food.png" "$SKILL/scripts/atlas/example.json" "$WORK/"
"$PY" -B "$SKILL/scripts/atlas/pack.py" "$WORK/example.json" "$WORK/atlas" --max-page 168
```

Open `surface-review.html` locally. Change the slider and inspect the corner and lip. The fixture atlas spills onto two pages. `atlas/kit.json` contains the aliases and per-texture density. The [Pixi example](atlas.md#consume-the-kit) shows how to use both pages and verify the caps at different sizes. The commands need no credentials or original game checkout.

Run `"$PY" -B tests/test_tools.py` from the same skill folder to exercise the offline tools. The samples are synthetic. They carry no permission to import art from another game.
