# Measure and bake a stretchable surface

Use this route for flat shapes you can describe with edges, fills, corners, caps and shallow shading. Use an existing texture if its role and appearance match. Illustration, ornate texture, imagery, separate glyphs and dynamic text have different asset requirements. A single measured surface can serve several screens.

## Capture the measurements

Work at the approved preview's native logical scale. Preserve aspect ratio if normalizing a batch. Inspect the unobstructed instance that shows the clearest edges. Mark a half-open box around the **entire visible surface**, including shadows. Determine whether each axis may stretch. A row may be nine-sliced, a ribbon often keeps its native height, and a circle or cross may need a fixed sprite. Identify the clean column and row away from text/overlaps. Use the following inspection order.

1. Review a coordinate grid at full size and a nearest-neighbor zoom of questionable edges.
2. Scan vertically for outline, top highlight, face, bottom lip and shadow, and horizontally for corners and side rims. Printed runs include start, length, median RGB and luminance. Add `--pixels` for exact samples.
3. Record the review bbox, clean point and any crop-relative rects occluded by text, glyphs, another button or an adjacent panel. Record where the part is reused. If a clean fit cannot distinguish the surface from its background, supply measured manual colors/shape geometry and set `fit: false`. For a translucent surface, visually estimate alpha against the real backdrop and label the estimate. A flattened screenshot cannot uniquely recover both the foreground color and alpha.

## Runnable example

From the skill folder, using a Python interpreter with Pillow, NumPy and SciPy installed. With uv, prefix each command with `uv run --no-project --python 3.12 --with pillow --with numpy --with scipy`. Choose a new output directory for each bake. The scripts take explicit paths and need no game checkout.

```sh
work_dir="$(mktemp -d)"
python -B scripts/make_samples.py "$work_dir/assets"
demo="$work_dir/assets/measured-button"
px=scripts/surfaces/inspect_pixels.py

python "$px" "$demo/source.png" grid --step 20 --scale 2 --out "$work_dir/grid.png"
python "$px" "$demo/source.png" zoom --box 0 0 64 36 --scale 4 --out "$work_dir/zoom.png"
python "$px" "$demo/source.png" scan v 30 0 40
python scripts/surfaces/bake.py --catalog "$demo/catalog.json" --id btn-close --out "$work_dir/bake"
```

For a portable HTML contact sheet with stretchable examples, run `python scripts/surfaces/showcase.py "$work_dir/bake/kit.json" "$work_dir/gallery.html"` and open the generated HTML locally. The slider changes width while the ends stay fixed.

The [synthetic measured button](../assets/measured-button/catalog.json) uses a 171 × 83 crop and a separate symbol. Its base surface is 58 × 58 with 28px caps, and the retina render is 116 × 116. Check the sample catalog for its exclusion rectangle and clean scan. On a full screenshot, subtract the box origin from global coordinates when marking excluded pixels. For example, a symbol beginning at [675,392] in a crop at [615,384] starts at [60,8] locally. Keep the symbol independent in the game.

## Catalog format

Supply a JSON array of entries. The example `$demo/catalog.json` is a complete measured component. Use repeatable `--id` to select a subset. Omit it to build the whole array.

| Field | Contract |
|---|---|
| `id`, `family` | Stable lowercase ASCII slug using letters, digits, hyphens, underscores. ID is globally unique. Family names the output folder. |
| `src`, `bbox` | Image path relative to the catalog file. [x0,y0,x1,y1] integer pixels with exclusive right and bottom edges, in that image. Use an opaque styled screenshot or an intentionally composited review image as measurement input. |
| `clean`, `fit` | Global [x,y] inside bbox. Use x for a vertical scan and y for a horizontal scan. Fitting is on by default. `dark` optionally sets the threshold for dark outline luminance (default 40). `tol` is the color-run tolerance (default 9). Manual mode requires a sufficient `spec`, including face and outline. |
| `ignore`, `ring` | List of half-open [x0,y0,x1,y1] exclusions **relative to the crop**. Overlapping exclusions that cross an edge are clipped. `ring` chooses the frame thickness for scoring. It must leave at least one measured edge pixel. |
| `spec` | Overrides the fitted values recursively. Common keys are `shape`, `radius` (or per-corner `radii` in TL,TR,BR,BL order), `outline: {t,color}`, `rim: {top,side,bottom,top_color,side_color,bottom_color}`, `face: {color}`, `face_radius`. Colors are six-digit RGB hex. Widths are logical pixels. Supply exact color values separately from alpha in [0,1]. For horizontal bands use `shape` of pill, ribbon, flag, tag, tab or banner and specify notch, slant or point size explicitly where relevant. |
| `slice` | Optional override of inferred insets. Use mode `nine`, `three-h` or `fixed`. For a horizontal band use `left`, `right`, zero `top` and `bottom`. For a nine-slice use four nonnegative native cap lengths. Protect corners, accent tips, highlights, bottom lip and drop shadows from entering the stretchable center. |
| `content_padding_ltrb` | Optional independent interior layout margins [left,top,right,bottom]. Measure these from the actual composition. Slice insets represent geometry. |
| `name`, `used_in`, `notes` | Human name, consumer roles/screen list, caveats or manual decisions. |

## Review outputs

Look at `<out>/<family>/<id>.compare.png` for the source crop, reconstruction, amplified error and retina texture in that order. The other files include original crop, reconstructed crop, transparent 1x and 2x PNGs and a JSON record with measurements, insets, source/texture hashes and metrics. `<out>/kit.json` contains exactly this invocation's selected records. An existing output directory is rejected. Select a fresh version for another review.

- Stretch back to the source size **and** resize in the destination runtime at minimum, normal and wide/tall sizes. For horizontal three-slice, preserve native height. Ensure corners and the joining center remain undistorted. If an edge detail crosses the caps, increase insets or route the detail to a separate sprite. Verify content box and text independently.
- The strict metric measures the share of ring pixels whose mean channel error is ≤8 on a flat background estimated from the crop corners. The softened metric blurs both inputs by 1 px. An adjacent panel, world pixels or a shadow can bias that estimate. A previously measured example scored 66.5% strict and 64.2% softened despite matching the intended output texture. Those numbers are context, never a universal threshold. Judge the visual comparison, background, silhouette, native-scale appearance and runtime behavior before deciding to revise.
- The model has one outline width, supports a vertical face gradient and handles rounded rect/pill inner shadow. Radial or patterned materials, wildly changing strokes and complex painted detailing usually need another asset route. Reference pixels covered by text cannot be recovered by measurement alone. For the 2x export, double the source-pixel insets when registering the texture, and map the borders back to logical preview units in the renderer. Keep fixed graphics and localized text on separate layers.
