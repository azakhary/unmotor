# Texture diagnostics with worked assets

[1. A tiled column with grout that changes under a moving light](#1-a-tiled-column-with-grout-that-changes-under-a-moving-light) · [2. Paint mistakes that stronger relief makes worse](#2-paint-mistakes-that-stronger-relief-makes-worse) · [3. Continuous UVs and a deliberate patch of reused paint](#3-continuous-uvs-and-a-deliberate-patch-of-reused-paint) · [4. One emblem in one UV atlas](#4-one-emblem-in-one-uv-atlas) · [5. Breaking repetition](#5-breaking-repetition) · [6. Roads and fields](#6-roads-and-fields) · [7. Skin and cloth](#7-skin-and-cloth)

Start with a particular piece of geometry and a measurable complaint. For a surface that repeats across the building use the **tile** case. For a strip, feather or scale reuse a **local part of a sheet**. For an emblem on one sleeve use **unique UVs**. All three can use the same paint style. Each needs a different test for a broken seam.

Both offline helpers use Python 3.10+, Pillow 9.1+ and NumPy. Run from this skill folder, with `GAME` pointing at an authorized checkout when using its source swatches. If `python3 -B -c 'import numpy, PIL'` fails, select a Python environment with both packages for every command. Each helper writes a new directory, without touching the source. Run [the synthetic tests](../tests/test_checks.py) with `python3 -B tests/test_checks.py`. They cover the shared diagonal of a square, deliberate overlap, negative indices, inverted green, a seam, a shifted roughness map and mismatched dimensions. They require no game or image service.

## 1. A tiled column with grout that changes under a moving light

**How much texture does one joint get?** In `tools/town-paint/source/mosaic.txt` the intended pattern has 32 cells across the repeat. `src/kit/surfaces/paint-data.ts` sets mosaic to 1.6 × 1.6 m, with a 0.004 m depth range. One tile including its joint spans 5 cm. If the model delivers 32 cells, the 1024 master gives 32 px per cell, the 512 sheet gives 16, and mip 2 gives only four. A one-pixel line in the master is already sub-pixel on the sheet. Count the actual cells and measure the grout in the source before increasing normal strength.

The color request should specify the crop, neutral tint, measured pattern and all four edge conditions. Give the selected column to Nano Banana with a prompt like this.

> Extract only the pale glazed mosaic from the selected column. Unroll to a front-facing square 1.6 m across, filled by exactly 32 rows and 32 columns of equal tiles. Use half a grout width around each edge so repeating copies make a single joint. Preserve slight irregular variation between neighbors. Keep glaze dry under flat neutral white light. Omit cylinder curvature, lamp pools, sky reflections, streaks across multiple tiles, cast shadows and text.

Compare a tiled view before requesting more maps. Feed the chosen color alone to each subsequent map request with the [pixel registration instructions](materials.md). For height, specify a level face, narrow rolled bevel and recessed grout. For roughness ask for smoother glaze and matte grout with no relief shading. Supply the color again when asking for a tangent-space OpenGL normal to compare with the height-derived one. Avoid reusing a directory of maps after changing a joint. A previous height may silently survive a color replacement.

Use [check_tile.py](../scripts/check_tile.py) for an offline read of the actual source set. These three files exist together. A separately painted normal is optional.

```sh
WORK=$(mktemp -d)
src="$GAME/tools/town-paint/source"
python3 -B scripts/check_tile.py "$src/mosaic.jpg" "$src/mosaic-height.jpg" \
  "$src/mosaic-rough.jpg" "$WORK/mosaic" --span 1.6 1.6 --depth 0.004
```

* **repeat.png** tiles the color three times, scaled to at most 512 per copy. Compare `repeat-height.png`, `repeat-rough.png` and, when supplied, `repeat-normal.png` at the same crop. Trace the joint across the whole image. Then squint to find large repeated corners and blooms. Inspect full resolution when diagnosing single pixels.
* **registration.png** places strong color edges in red and height edges in cyan. **registration-rough.png** compares the same paint to roughness. Aligned edges approach white. A red mark without cyan can be a stain. A cyan line through a plain face may be an invented joint. Parallel red and cyan copies of the same joint in one corner suggest a warp. Check another corner and the center before deciding whether a translation could align them. Regenerate the one defective map against the unchanged master when edges diverge.
* **tile.json** reports absolute mean jumps in 8-bit values along opposite edges and between ordinary interior neighbors. In a read-only measurement of the 1024 mosaic sources, the top-bottom color jump was **14.88** against **5.86** internally. Height was **4.48** against **12.30**, roughness **8.04** against **8.46**. This points to checking the paint seam first. A seam may intentionally fall inside a joint, so compare the actual repeat. These figures describe source bytes before edge correction, compression or runtime sampling.
* **normal-from-height.png** is a diagnostic full RGB normal. For a map supplied with `--normal`, inspect the median and p95 angular error as-is and with green inverted. A lower inverted error suggests checking V orientation, bitangent sign and the loader. Flat maps produce little evidence either way. Check a known asymmetric bevel under moving light. Avoid flipping image rows and normal green together out of habit.

The helper expects opaque, matching 8-bit sources. It reads color and vectors as stored and expects near-gray height and roughness. It computes periodic central differences using the full black-to-white depth and unmodified source height. The game's production bake also levels paint, eases edges, filters height and stretches its range. Never use these diagnostic bytes as a substitute for its packed output.

**Trace one sample through the game.** In `tools/town-paint/bake.mjs`, `painted` applies paint contrast 2 to mosaic and uses half of each roughness deviation from the median. A rough sample 60 above the median becomes byte 158, adding about 0.118 to base roughness before the other shader terms. Replacing that channel with absolute roughness would shift the entire material.

In `tools/town-paint/height.mjs`, `carve` samples a 1024 field. For this material, the central-difference multiplier on either axis is 0.004 × 1024 / (2 × 1.6) = 1.28. With image rows increasing downward, use `(left − right, below − above)` times the corresponding axis multipliers and normalize with Z = 1. Average the normalized XY samples over each 2 × 2 block, encode around 128 with scale 126, and carry average height separately. Now a grazing view and the highlight follow the same joints.

The on-disk modern color sheet is five 512-square layers stacked vertically. Relief stores four adjacent grayscale planes, each 512 wide, in X, Y, roughness deviation, height order. To inspect a mosaic sample at x=100,y=50, use row 562, the second layer, and columns 100, 612, 1124 and 1636 in `modern-relief.webp`. The shader samples the shared relief array at `layer − layers.timber`, which is 19 for mosaic. This differs from row index 1 within the modern file. A preview named `*-slope.png` has roughness in blue. Do not judge its color as a conventional normal map.

## 2. Paint mistakes that stronger relief makes worse

A modern wall pass exposed three distinct problems. The master prompts and final selected map families remain under `tools/town-paint/source/`.

| Symptom | Discriminator | Correction |
| --- | --- | --- |
| Repeated dark stars on plaster | Recur at exactly the same offset in every copy of the dry color | Repaint the crack lines out of the source. Preserve broad soft trowel fields and their boundaries. Reserve longer drips and damage for a different spatial scale. |
| Metal panels look like a grid of stamps | The corners have identical peeling patches. At 2.4 m per repeat, that damage is legible from the other side of the street | Keep two sheets across, three down and their folds. Replace conspicuous corners with distributed light wear. Rebuild dependent maps from the corrected color. |
| Stucco has chunky flakes under side light | The grayscale map put depressions wherever the paint became darker | Integrate the painted normal to a periodic height and derive slopes from that. The current `stucco` recipe uses `trowel: 1`, `flatten: 1`, `blotch: 22`, `gloss: .25`. It spans 4.8 m and uses .006 m relief. It consumes `stucco-normal.jpg` in place of a painted height. |

Compare the candidate and reference with the same camera, lamp and time. Switch only one factor between captures. If grain appears on a nearby door and crawls on a far wall, inspect mip selection, distance fade and the frequency of the source first. The shared coats read fine grain before sliding masonry rows. A derivative taken after a discontinuous offset can create a visible line. Check `src/kit/surfaces/paint-glsl.ts` for `slid`, `textureGrad` and `fineGrain`.

For the **city family only**, stage a review in a fresh area from the game root with ImageMagick 7.

```sh
review=$(mktemp -d)
mkdir "$review/previews" "$review/packed"
node tools/town-paint/bake.mjs --city --preview "$review/previews"
node tools/town-paint/bake.mjs --city --out "$review/packed"
```

The first mode emits per-layer pictures only. The second emits the two runtime sheets. After actual installation, `node tools/blocks/thumbnails.mjs` updates the 64-wide fallback color plus both street thumbnails. Review all changed files. On a cold approach, check the same real wall at distance, after its detailed sheet arrives, and again after leaving and returning. Measure download, resident allocation and first-upload frame time independently. Keeping a 512 layer count constant does not keep compressed bytes constant. See [place streaming](../../streaming-places/SKILL.md) and [performance profiling](../../profiling-performance/SKILL.md).

## 3. Continuous UVs and a deliberate patch of reused paint

For a wall split into quads by a doorway, project every coplanar piece in the same local frame. In `PaintData.face`, a finish listed in `metres` consumes explicit pairs in metres or uses `surveyed`. For mosaic, a point 2.0 m across is 1.25 repeats before recentering. Giving that API a normalized value of 1.25 would divide by 1.6 a second time. Confirm the material's own branch because other finishes have other units.

For a curved strip use cumulative arc length. At radius 2 m and a 90-degree bend, the end lies π metres along U. Provide the actual distance at each successive corner, keeping V along the strip height. If the U endpoints are 0.98 and 1.02 repeats, wrapping them separately gives 0.98 and 0.02. Interpolation then traverses almost a whole tile backward. Move the entire face by an integer repeat. Keep the 16-row phase used by coursed masonry. Split faces exceeding the packing range. Inspect `fitRepeats` for the packed-unit version.

An intentionally different method appears in `tools/strider/feathers.mjs`. Each modeled feather samples a specific painted feather. Select the sheet center and tip once for the whole patch. For center `(.3, .6)`, normalized length s from base 0 to tip 1, width factor w, and side coordinate a in [−1,1], use these source coordinates for `Cloth.corner`.

```text
u_m = 4 × (0.30 + a × w × 0.097)
v_m = 4 × (1 − 0.60 + (1 − s) × 0.36)
```

At the tip the width vanishes, placing the tip at (1.2, 1.6) metres or (0.30, 0.40) repeats. This converts the original top-left painting convention. `tools/strider/cloth.mjs` divides by the plumage span exactly once. Reuse the same patch for both sides with corrected winding and check the folded, lifted and resting poses. Check the far geometry too. The original near study held through a 60-degree joint fold, while the simpler belly still exposed gaps. Filling missing silhouette with more detailed normals cannot repair a gap.

Here the material recipe uses `swatch` instead of `painted`. It samples the authored normal directly, removing median bias. Plumage uses a 5 × 5 broad color estimate, slope factor .9 and roughness factor .3. Keeping a coarse estimate leaves the feather's large form visible. Repeated UVs and shared patches are expected on this type of mesh.

## 4. One emblem in one UV atlas

For a unique painted garment or prop, export a **triangulated OBJ in metres** with a single normalized UV set. For a two-set mesh choose the unique set on the export copy. Exclude other materials packed into separate atlases. The [UV checker](../scripts/check_uv.py) reads per-corner texture indices and writes a diagnostic wire, occupancy mask, overlap mask and JSON.

```sh
python3 -B scripts/check_uv.py sleeve.obj sleeve-review --size 1024
```

* `wire.png` maps V upwards and shows negative signed UV triangles in amber. A sign change can be intentional mirroring. Check the tangent handedness and any asymmetric detail.
* `uv.json` lists problematic OBJ **line numbers**. Out-of-range and degenerate triangles are skipped in the raster. Other nondegenerate faces contribute to density and stretch even if outside. Pixel density is the square root of pixel area divided by mesh area. The ratio of principal scales exposes anisotropy even at normal average density. A 2 m square spanning a full 1024 tile should read 512 px/m and ratio 1. A 2 × 1 m rectangle forced into the same square gives ratio 2.
* `mask.png` and `overlap.png` use texel-center coverage. Shared edges are counted once. Thin slivers and subpixel overlaps can escape detection. Inspect `missed_centers`, inspect the actual gutters at the intended mip level, and enlarge the audit if needed. A successful exit means the report was produced. The tool neither unwraps the mesh nor infers which duplicates are deliberate.

Use the wire to guide the paint and the mask to constrain it. Author the emblem separately if its exact silhouette matters. For a sleeve, give the editor both the chart and the material reference.

> Keep the panel outlines and scale of image 1. Use the weave and dye of image 2. Place a single embroidered leaf inside the bounded outer sleeve panel, its stem pointing at the cuff. Preserve the plain inner sleeve and all seams. Return flat color only with no guide marks, lighting or shadows.

Compare against the original mask. Dilation belongs **after** the guide has been removed and the interior accepted. Propagate valid texels into each island's own gutter before mip generation. A normal or dye map with a black border can leak even where the color looks correct. For an authoring example, `tools/heroes/wardrobe/paint.py` uses `texels` to project fine normals into the coarse tangent frame and `finish` to add metric surface variation, spread edges and save paint, relief and dye. Its relief stores normal XY and **absolute roughness**. Keep those bytes separate from city relief. Check [garment fitting](../../fitting-garments/SKILL.md) and the [production workflow](workflow.md) before selecting a runtime packer.

## 5. Breaking repetition

For working hex tiling (stochastic tiling) code outside Rivetland, start with [Hide repeating textures](../../../docs/recipes/repeating-textures.md).

Walk across the join between two faces, then back away until several repeats fill the view. A seam on every border calls for registration and edge repair. A recurring island inside a clean tile calls for a quieter master or variation over a larger area. A line that appears only as the camera moves can come from a UV jump selecting the coarsest mip. Check the outline too. A square ledge remains square under any paint.

**Keep the pattern that belongs there.** For bonded masonry, follow an exact joint guide in every map. In `src/kit/surfaces/paint-glsl.ts`, `slid` moves ashlar, brick and flagstone repeats horizontally by fifths at row boundaries. Preserve the 16-row phase and use the same shift in every depth lookup. Wavy setts stay put. For paving, inspect the corresponding joints in the ground height strip too. Check recessed mortar, bevel direction and course continuity under grazing light on both surfaces through the relief fade.

**A stain swims when the camera nudges.** Compare the same mortar crossing after aligning two nearby frames. Isolate the wash. In `wear.ts`, `careOf` currently selects Goon City and `weathered` runs after mesh repair. Follow `wear-survey.ts`, `wear-mark.ts` and `wear-glsl.ts` for runoff below real ledges and wear near corners and feet. Other city walls can use the simpler `weathering` in `paint-glsl.ts`. Both use a stable world axis and explicit gradients. Rotating a large coordinate by a camera-dependent normal can slide the stain. Extended layers borrow the care bits for addressing. Never OR a wear mark over them.

**Distinguish the ground from the rock face.** In `src/game/terrain/soil/areas.ts`, the quarry floor uses `SCREE` over 4.4 m on exposed ground. In `src/game/terrain/groundShader.ts`, `hexed` blends up to three translated samples on a triangular lattice, skipping weak ones. The weights favor smoother patches via `1.15 - c.a` where alpha holds roughness. The same offsets and weights apply to color, roughness and the optional slopes. Here the height estimate comes from roughness. Repainting the ledge material won't change these chips.

**Inspect a real quarry face swatch.** From this skill folder with ImageMagick 7, use the `ledge` set. Its roughness source has enough residual color to trip the near-gray guard. First confirm `swatch` in `tools/town-paint/bake.mjs` reads that file as gray. Make a scalar inspection copy only for that contract. Never flatten a packed map this way.

```sh
WORK=$(mktemp -d)
src="$GAME/tools/town-paint/source/quarry/ledge"
magick "$src/rough.webp" -colorspace Gray -depth 8 -define png:color-type=0 "$WORK/rough.png"
python3 -B scripts/check_tile.py "$src/colour.webp" "$src/height.webp" \
  "$WORK/rough.png" "$WORK/ledge" --normal "$src/normal.webp" --span 4 4 --depth .046
```

On the 1024 sources the top-bottom jump in height was **22.89** versus **2.01** internally. Check the horizontal joins in `repeat-height.png`, then inspect the packed result. The baker applies edge blending, recenters the painted normal and compresses the height range. The diagnostic derives a normal from the raw height instead. The two need not agree on every flake. The ledge has 4 m repeats and .046 m relief, while tailings use 2 m and .026 m. From the game root use the [scratch bake](workflow.md#4-bake-scenery) with `--quarry` in place of `--city` for both modes. Check the order against `src/places/emerald/models.ts` and its imported `src/kit/regions/emerald/paint.ts`.

**Keep the blend attached to the object.** The range `schist`, `pitwood`, `ledge`, `tailings` uses these rules.

1. In `paint-data.ts` keep continuous metric UVs across faces. Independent recentering by a whole repeat can change the blend even if the swatch still lines up. Inspect packing overflow on long faces.
2. Read `src/kit/surfaces/scatter-glsl.ts`. `scatterCoat` seeds translated patches by placement and layer without rotating the grain or tangent frame. Calculate gradients before the offsets. Use those gradients with `textureGrad` for the final samples. Keep the same phases and weights for color and every relief channel in `scatterFinish`, and for the eye and sun rays in `coatHeight`. A separate 14.3 m mask warms dusty patches and softens their shine.
3. At roughly 2, 8 and 12 m, watch a fixed crack under raking light. In `src/game/style/parallax.ts`, `reliefNear` fades between 5 and 11 m and also scales by depth relative to pixel size. Far coats skip the march. Check that the remaining normal and paint agree. Extra samples cost time even with the same sampler and program counts.

## 6. Roads and fields

**A bronze stain appears after rain.** In an authorized local review, `npm run roads:lab` opens the isolated street tool. `npm run roads` rebuilds route data. Start with `?road=asphalt&seed=0&hour=21&wet=0.8&rain=0.25`. Keep the camera fixed. Add `&off=reflection`, then try `&signs=false` or `&off=lamps` separately. If the stain follows reflected signage, inspect the mirror's distortion and breakup before touching the dry color. Repeat with `&off=water` (both rain and wetness off). Use `off=dips`, `off=cracks`, `off=repairs` and `off=height` one at a time. The last zeros grain and viewing depth across the configured street rows. The lab sets drizzle weather before applying wetness and rain overrides in `roads/stage.ts`. Verify the result in the actual street, where sky, signs and light differ.

- For crooked paving, inspect the near mesh, [grade and plot cuts](../../shaping-terrain/references/water-and-roads.md) before judging the height map. Compare `?walk=pavers&hour=12` with the same view at 21. If relief shows in sunlight alone, check how the night lamps and reflected image use the surface before deepening the grain.

- Follow `src/surfaces/road/shader.ts` and `water.ts` through `src/game/terrain/soil/wet.ts` to `src/game/style/wet/shader.ts`. Keep one bed height and one rising water line. `wetMark` encodes film above 1 in ground alpha. Inspect the film mask separately from the mirror. Compare dry, residual damp (`wet=0.8&rain=0`), drizzle and heavy rain. Under one bright sign follow three nearby points in motion. In drizzle the pool mirrors, its narrow edge breaks up, and the damp asphalt between pools stays dark and grainy without jitter. Check cracks filling first, broader film in heavy rain and distant sheen.
- For silhouettes of pools and cracks, use authored outlines from `tools/ground/puddles/` and `tools/roads/art/`. The basin baker stores four 1024-square distance planes over 16 m. Two shores cover ±.8 m and two crack patterns ±.12 m, each with .5 at the boundary. Preview in scratch with `work=$(mktemp -d)` then `npm run roads:basin -- --out "$work/puddles.webp" --sheet "$work/basin.jpg"`. Omitting `--out` replaces project art. Use a shared road row for each new surface. Isolate vent steam with `off=smoke`. Check its source, size and slow rise with [VFX](../../authoring-vfx/SKILL.md). Check `tests/roadSurfaces.test.ts` for role mapping and `npm run shaders:check` for ground shader changes.
- For dark parallel lines at rural bends and crossings, inspect overlapping segment marks and coverage before repainting the dirt. Follow `laneSample` in `groundShader.ts`. It combines the route atlas and local lane pages by maximum. Avoid stacking the same dark rut on every segment. Blend dirt and meadow color and their normals across an irregular verge. Check small stones at eye level, then watch the edge on slopes and across terrain cells as detail changes.

**A field looks like flat yellow paint.** Verify the served field data at the exact location. In `tools/fields/design.mjs`, the village green and orchard floor retain trees with `open: false`. Nearby beds use wheat and Glory Hill uses hay. Check `tools/fields/wild.mjs` for the surrounding mixture. A global tint would also recolor the accepted fields.

- `grass ground off` restores underlying paint but leaves blades visible. For a ground-only diagnostic draw, also hide sward meshes, seed heads and far clumps, then restore all settings. Trace pigment, folds, slope and moving shade from `src/game/grass/kinds.ts` and `canopy.ts` into `src/game/terrain/meadow.ts`. Inspect the change from 2 m cells to the 8 m overview and the [wake and recovery](../../shaping-terrain/references/planting.md#diagnose-grass-in-motion) after reversing through standing grain.
- For noisy hay, compare ink and smoothing in isolation before repainting. If only blades shimmer, check whether both sides share the field normal in `sward.ts`, then inspect seed flecks and broad light bands in motion. For motionless threads inspect resting bend, width and wind before increasing density.
- For blurry planted rows, `src/farm/model.ts` gives two raised banks the upper two thirds of `src/farm/radish.webp`. Measure texels across the bed and inspect vertex shading at each growth stage. Match broad painted shapes to nearby grass. Compare a simple bowed rail with the crops at follow distance. Carry grain around its bends and check the opening for stale collision.

## 7. Skin and cloth

### Exported materials

In the Character Lab hero export in `characters/editor/bake.ts`, the BC7 base alpha carries roughness on opaque cloth, coverage on cutouts, strand shine breakup on hair, or muscle shading where supplied on the body. BC5 relief holds tangent XY. BC5 light holds openness and material classification. `characters/game/sheet.ts` arranges relief above light at half the color resolution per field. The flat hair relief is deliberate. Check the allocated field sizes on a dressed character before increasing the source resolution.

- In `characters/game/outfit.ts` and `shade.ts`, frayed opaque cloth belongs in `holes`. Preserve depth writes and the same .3 cutoff in shading and ink. The blended `clear` lashes and lace have different depth and outline rules. Inspect the hem from the side against a moving leg.

### Skin, expressions and motion

- Compare clay, unlit color and shaded skin. If muscle lines look inked on an approved build, preserve volume and isolate `cuts` in `characters/editor/bake/light.ts`. Soften the lines toward the local skin tone. For warmth at knees and feet, sample their color relative to adjacent skin in the same light. A crease caused by compression should disappear at rest. Check [deformation](../../shaping-bodies/SKILL.md) in `characters/legs/arch.ts` and `folds.ts` before painting the sole.
- For noisy skin see `tools/characters/face/calm.py`. Smooth across the welded surface with protected facial masks. Compare blush placement and lip color at the original sample points. Preserve brows, lash lines and individual markings.
- If faces converge only when shaded, compare the actual lip and lid relief with the drawing disabled, then with a registered edit of each head using `tools/characters/face/drawing.py`. In `characters/face/sculpt-paint.ts`, check the lip mask against clay at the upper edge, lower center and corners through a smile. Keep moving brows and lashes separate. Compare front, oblique and profile against the original and an unchanged head.
- For dark stripes on closed lids, trace `lidShare` in `characters/editor/bake/lids.ts`. Paint unfolding skin from closure and verify the lash follows the edge. Sweep the newest [reduced export](../../sculpting-faces/SKILL.md) through several blink phases. A bright dot halfway can be the eye breaking through the triangles. Inspect depth before repainting.
- For NPCs, match the head shape first, then choose brows, eye lines and mouth drawings independently. Start from a straight front view of the actual head. Match the painted eye to the opening column by column. In `tools/characters/marks.py`, red is line, green is shade and blue is the makeup mask. Check `characters/npc/marks.ts` and regenerate the drawings on the new atlas after a body bake. Compare each selected face beside its own study.
- For an approved [local portrait test](../../creating-npcs/references/field-guide.md#local-filming-companions), prove one supplied expression on its intended head before extending the set. Keep it separate from the ordinary cast. In `tools/characters/photo_face.py`, align the lip seam, protect facial features and match slow color variation to the surrounding skin before feathering. Inspect both profiles for a gray rim.
- A raised band with a color seam may be another layer captured as skin. Inspect the source pieces. Exclude the foreign shell and recapture positions, normals and color together at both detail levels. Preserve approved motion and contact. Painting over the edge leaves the silhouette wrong.

### Crowd fabric

Compare matte linen and dark shiny nylon at the same dye and scale. Author calm stylized folds and restrained weave with a registered height. Use `data/characters/fabrics.json` for part mappings, garment overrides, repeat in metres and response. In an isolated checkout with OpenCV and NumPy, `python3.12 tools/characters/crowd/fabrics.py "$folder" linen` reads `linen.jpg` and `linen-height.jpg`. It joins both at one period and writes directly to `data/characters/fabrics/` at 512, with height in R and tone in G.

The crowd packer's `fabrics.mjs` reduces to 256 and packs slopes in RG, tone in B and height in A for shine. In `src/city/people/kit/materials.ts`, the upper four bits of `kind.w` select fabric 1–15 or zero for none. `out_.w` encodes metric scale. Check `woven.night` for broad stepped folds and a crisp highlight even when night shading uses flat paint. Check `woven.shine` in low sun for metal-like glare. Adjust the fabric response locally and protect dye, skin, hair and metal.

### Delivery

Verify the required lab bakes before an authorized export. `npm run crowd` builds the crowd. `npm run people` replaces the player's `public/people/` and versioned index. In `tools/characters/game.mjs`, body color is capped at 1024 and clothing at 512. Follow `tools/characters/squeeze/glb.mjs` and `characters/game/squeeze.ts` for mip removal, block reuse and gzip inside the file. Compare the same number of dressed actors and LODs. Split color, relief, light, geometry and clips, counting shared clips once. Check file size, actual transfer after server compression, decode time and GPU allocation separately. Check the actual served version against the lab at the same pose, including a patterned garment up close. Identify estimated comparison sizes explicitly.
