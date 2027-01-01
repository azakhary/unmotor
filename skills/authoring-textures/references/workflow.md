# Rivetland texture production

[1. Trace the consumer](#1-trace-the-consumer) · [2. Design scale and UVs](#2-design-scale-and-uvs) · [3. Generate registered maps](#3-generate-registered-maps) · [4. Bake scenery](#4-bake-scenery) · [5. Bake ground separately](#5-bake-ground-separately) · [6. Register and load a new local finish](#6-register-and-load-a-new-local-finish) · [7. Acceptance and diagnosis](#7-acceptance-and-diagnosis)

Run project commands from the checkout root with the repository's Node and npm versions. Inspect the current tools and target material before using historical recipes. The standalone [materials guide](materials.md) and [field guide](field-guide.md) also work for planning and inspecting art without a live generator.

## 1. Trace the consumer

Pick a visible issue and a matched reference. Within the requested scope, use fixed-camera close, street-distance and far views in daylight and under the lighting that exposed the problem. Record the old source, its origin, UV chart, physical size, shader path and exact output destinations. Distinguish color and material variation from geometry, normals, decals, lighting or postprocessing. Check that a finish is actually sampled on this mesh and at this distance before repainting it. Inspect the near and distant geometry separately. A texture cannot repair a missing sill, hole in a roof or flat silhouette.

For a requested visual critique, list concrete differences first. Include an independent written critique if requested and authorized. Ask for a paint-over of **that game frame** using those findings and the design reference, with camera, proportions and layout locked. Compare at equal scale. Sort the changes into construction, surface, light and delivery before commissioning tiles. Label paintings and real captures separately. Test one representative material before committing to a batch.

- Pass the approved frame, palette and exclusions to **every** component study. If the construction sheet is realistic, use it for proportion and wear placement. Take finish from the game. For example, “Keep the steel panel spacing. Use faded container red and cold gray, broad painted shadows and one saturated signal lamp. Leave the snow undecorated.” At player scale, group scattered roof patches and quiet repeated log ends before softening landmark signs or the whole scene.
- Check the [unlit silhouette](../../modeling-scenery/references/workflow.md#review-the-shape-before-integration) first. Angular wheel arches, square stair noses and stubby tied hay need geometry. On [interior stairs](../../furnishing-interiors/SKILL.md) verify the batch actually reads the timber finish, follows the tread with long grain and catches light at the bevel. Check clearance after reshaping.
- Plan shared house parts, [fitted rails](../../modeling-scenery/references/field-guide.md#repeatable-rails-on-a-slope), [instanced crops and tree LODs](../../shaping-terrain/references/planting.md) before allocating sheets. Check the grain across bends, the anchors of [wind-driven props](../../modeling-scenery/references/field-guide.md#hang-a-load-in-the-wind) under reversal and the distant resting pose. For a [city pass](../../building-cities/SKILL.md) check glow and spill after fog, walk from the slopes into side streets and compare the occupied route to the frame budget.

| Consumer | Source → bake → shader | Important contract |
| --- | --- | --- |
| Modular buildings and props | `tools/town-paint/source/` → `tools/town-paint/bake.mjs` → `src/kit/surfaces/paint.ts` and `paint-glsl.ts` | 512 square layers. Relative color is multiplied by face tint. Relief contains tangent XY, roughness offset and height. |
| Ground and road materials | `assets/raw/ground/` → `tools/ground/pack.mjs` → `src/game/terrain/stones.ts` | 1024 square layers. Color plus roughness in alpha, normal plus height in alpha, assembled from four separate strips. |
| Player body and clothes | `characters/editor/bake.ts` → `src/player/people/People.ts` → `characters/game/hero.ts`, `sheet.ts`, `shade.ts` | sRGB base with overloaded alpha, separate relief and light. Follow the [material group](field-guide.md#7-skin-and-cloth) from the lab through the packed character. |
| Carried items and other consumers of the older hero pack | `tools/heroes/pack/` → `src/player/hero/pack.ts`, `Fleet.ts`, `material.ts` | `paint` in sRGB, `relief` with tangent XY in RG and absolute roughness in B, separate RGB dye weights. Loader uses flipY false. `src/player/Players.ts` loads both systems. |
| Residents | `tools/characters/crowd/` → `src/city/people/kit/load.ts`, `materials.ts` | Inspect the kit's fabric lookup and base alpha. In the separate `src/city/people/bodies/shader.ts` path, `form.b` weights skin. Follow [NPC creation](../../creating-npcs/SKILL.md) or [garments](../../fitting-garments/SKILL.md). |
| Unique imagery | Check `src/kit/surfaces/paint-data.ts`, `label`, `fascia` or the owning object's dedicated pack | Use exact UV rectangles and gutter rules. Keep letterforms and graphics independent of repetitive tintable material. |

For characters, `npm run characters`, `npm run hero` and `npm run npcs` target different lab configurations. Select the one that owns the data. Compare the exported in-game result to the lab. For scenery inspect `src/kit/surfaces/finishes.ts` first. `Paint` can be a plain number for timber, or a structured surface with hex, metalness, roughness and optional emission properties. Existing coating factories let the same finish cover several colors. For example `brick(0xb9775d)` has metalness 0, roughness .78 and a shared course pattern. A new tint alone needs no new atlas slot.

- If a tire has wood grain, trace the face argument. Use `enamel`, `autoGlass`, `brightwork` and `tyre` for their respective vehicle parts. Check the droplet relief against the paint. Orbit the windshield to spot a diagonal highlight painted into the glass.
- If a lantern blows out or a shop glows at noon, inspect `PaintData.face`. Paper with red above 235 defaults to a night glow. `lamp` follows night lighting, `ownLamp` also preserves its own hue, and `ember` stays lit all day. Check core, bloom and light on adjacent surfaces separately. A generated glow image needs a shader that actually consumes it.

## 2. Design scale and UVs

- `Masonry` in `src/kit/surfaces/masonry.ts` collects vertex data. Look for `PaintData.face` in the active path. Some batches use baked vertex colors alone. Identify the actual `surface` after remapping and inspect the `metres`, `spans`, `depths` and `grains` tables. Metres define the repeat, spans also include some older finishes, and depth calibrates slopes and parallax together. Some finishes only need normals. Fine grain is a shared mix of mineral, chips, U-oriented fiber and scratches.
- For a metric surface, `surveyed` keeps U level and V up a wall or along the roof slope. Near-horizontal faces use (x,−z). Coplanar sections must keep the same origin. A supplied `TileUVs` array overrides the survey and requires one pair per vertex. Metric entries still take **metres**. For one brick repeat on a quad in bottom-left, bottom-right, top-right, top-left order give `[[0,0],[1.25,0],[1.25,1.2],[0,1.2]]`. Five stretchers and sixteen courses then give 25 × 7.5 cm modules. Use the real continuous distances on adjacent faces. For cylinders unwrap arc length, split the seam, and carry one coordinate through the facets. Explicit UVs also suppress certain automatic rim treatments.
- Other surfaces have specific mapping rules. Labels and fascia require a sheet region. Timber generally follows the longest axis and short ends may switch to end grain. Glass can represent multiple window bays. Look at these branches before replacing automatic mapping. Use [unique-art and handoff methods](materials.md) for authored charts.
- Keep the packed UV range and row phase. When coordinates overflow, shift the whole face by a valid period using the existing logic. It preserves a modulo-16 vertical phase for row variation and special quarry projection rules. Wrapping each corner separately can turn a whole repeat into a zero-width UV. Subdivide genuinely oversized geometry at aligned positions. Apply any variation or cell blending consistently to color, normal frame, roughness, parallax and self-shadow.

## 3. Generate registered maps

See [map prompts](materials.md) and [reference generation](../../generating-references/SKILL.md). The project wrapper `tools/art/maps.mjs` invokes `tools/art/nano.mjs`, whose provider adapter may be absent from a portable checkout. Inspect availability first. The equivalent independent route is to submit a square 2K reference edit to the authorized Nano Banana editor, save the selected color, then submit one separate edit per required channel using only that color as the reference. Keep output dimensions unchanged. Save real JPEGs for the filenames below and keep higher-quality originals separately. Use no secret in a prompt or command line.

The following are **live, potentially billable** examples for a configured checkout. These are alternatives to the independent route. There is no dry-run switch on `maps.mjs`. The wrapper defaults to a 3 m repeat and three maps. Its default run may bill for four images. The concrete example below requests one color and two maps because the concrete baker derives normals. Include `normal` only for a consumer that needs one or a requested comparison. For a color review first, pass the empty map list, then use a fresh folder for the chosen set. Replace the example source path with authorized art.

```sh
node tools/art/maps.mjs output/surface-study/colour-v1 \
  --from review/facade.jpg --what "the cast concrete, four equal horizontal lifts, dry" \
  --metres 3.6 --maps ''
node tools/art/maps.mjs output/surface-study/set-v1 \
  --colour output/surface-study/colour-v1/colour.jpg \
  --what "dry concrete" --maps height,rough
```

Pause between commands to review `colour.jpg`. The provider adapter writes response bytes verbatim and identifies subsequent inputs by extension. Check the file signature with `magick identify -format "%m %wx%h" output/surface-study/colour-v1/colour.jpg`. If the bytes are another format, preserve the master, convert a copy to genuine JPEG and use that copy as the next input. The second command copies that image to the new folder, then launches the requested map jobs concurrently. The wrapper writes prompt files for generated images, individual JPEGs and a `sheet.jpg` via ImageMagick 7. Optional `glow` is for a consumer that actually reads it. Inspect the sheet on disk. A printed path alone does not prove the montage succeeded. The sheet tiles only the color twice in each direction. Tile the scalar maps separately. The wrapper skips existing generated targets unless `--again` is used. `--colour` itself copies unconditionally, so changing it inside a reused folder can mix new paint with stale derivatives. Use a fresh revision per color. If one map fails, inspect the successful outputs and request just the missing one from the identical color. Respect budget and review boundaries.

## 4. Bake scenery

Use a scratch branch of the asset sources or another isolated checkout when replacing existing inputs. `--out` changes only the destination. The baker always reads its own configured sources. Keep the accepted masters and any manual masks. Choose the recipe by the physical detail.

| Recipe in `tools/town-paint/bake.mjs` | Inputs and method |
| --- | --- |
| `painted` | For a city finish use `source/<name>.jpg`, `<name>-rough.jpg`, and normally `<name>-height.jpg`. Where the height only repeats a painted wash, the trowel path integrates `<name>-normal.jpg`. The city set is concrete, mosaic, facing, panel and stucco. |
| `blocks`, `layer`, `grain` | For masonry, align a course or material mask with paint, bevel each stone and carve one height. Some finishes instead integrate normals, keep direct normals or use a restrained luminance-based grain for older artwork. Inspect the recipe for exact mask names. |
| `swatch` | For uncoursed material such as vehicle enamel, use `source/cars/enamel/{colour,normal,rough,height}.webp`. Convert the accepted source set to these formats deliberately. It high-passes broad light, recenters normal XY at the median and scales local roughness and height deviations. |
| A dedicated coat | Follow the specific recipe. For example the moss layer reads `docs/concepts/observatory/moss.webp` and `normal.webp` and keeps direct normals at .72 strength. |

For city concrete, the current recipe uses a 3.6 m repeat, .014 m depth, contrast 1.3 and roughness spread .3. `painted` levels broad luminance, washes the texture relative to the face tint and stretches a mildly blurred height between the .002 and .998 quantiles. `tools/town-paint/height.mjs` carves the 1024 field down to 512. It averages normalized tangent slopes and height over the footprint. Its RG bytes are centered at 128 with amplitude 126. B is approximately `128 + gloss * (rough − median)` in bytes. Here `gloss` controls the strength of a **roughness deviation**. Alpha carries height with the crown near 255. The shader adds the roughness offset to the finish, then accounts for wear, light and wetness. A default RGB normal map placed directly into this texture will make the material much too matte.

Prepare existing destination directories. The following examples are offline and write only to scratch. Choose the relevant family.

```sh
work=$(mktemp -d)
mkdir "$work/tiles" "$work/walls" "$work/street"
node tools/town-paint/bake.mjs --city --preview "$work/tiles"
node tools/town-paint/bake.mjs --city --out "$work/walls"
node tools/ground/pack.mjs --strip street --sheet "$work/street.jpg" --out "$work/street"
```

`--preview` produces individual images and tiled 3 × 3 JPEGs instead of packed sheets. Its slope preview has roughness in blue. Check height and roughness explicitly. The city result is `modern.webp` at 512 × 2560 plus `modern-relief.webp` at 2048 × 2560. Each relief row consists of four **side-by-side grayscale planes** in X, Y, roughness, height order. This avoids canvas alpha premultiplying data. Other existing selectors include `--cars`, `--air`, `--quarry`, `--grotto`, `--moss`, `--dam` and `--hen`. Use one. With no selector the baker processes shared town and city sheets together. Inspect the target table before installing. Omit `--out` only for the intended authorized rebuild after review. Do not overwrite another artist's sheets.

## 5. Bake ground separately

- The modern street source paths are `assets/raw/ground/street/<name>-colour.jpeg`, `<name>-height.jpeg`, `<name>-rough.jpeg`. This importer derives normals at a **bake scale** of 4 m and .004 m depth for asphalt. Its repeated margin folds a 1101 raster down to 1024. Paver uses the whole image at 8/3 m and .008 m depth. One coordinate transformation applies to all three maps. A discontinuous paver edge needs source repair. Check nonzero height and roughness variation before statistical normalization.
- Measure the **rendered repeat** separately. In `src/surfaces/road/types.ts` asphalt uses 2.6 m and .0036 m grain. Concrete reuses the asphalt swatch at 3.2 m and .0024 m grain. Pavers use 8/3 m with .006 m grain and .012 m viewing depth. Trace the role through `planRoads` before changing a shared swatch. See the [road comparisons](field-guide.md#6-roads-and-fields).
- `tools/ground/pack.mjs` takes `--strip street` or `--strip stone`. Stone mixes guided paintings, older colors and exact drawn layouts in `masons.mjs`. Preserve strip order and the image height limit. It computes wrapped differences using the ground coordinate convention, which uses the opposite row difference from the wall baker. Keep each path paired with its shader. The four runtime files are `<strip>.webp`, `<strip>-relief.webp`, `<strip>-height.webp` and `<strip>-rough.webp`. The review sheet omits height. Inspect that file directly.
- `src/game/terrain/stones.ts` places stone at 0–14 and street at 15–16. Relief has additional grain and puddle data. Reordering silently paints the wrong surfaces. The engine combines the roughness with color in one array and height with normals in another. Ground color uses sRGB. Town paint is a linear modulation. Keep scalar channels linear in both.
- After installing modern wall or street sheets, run `node tools/blocks/thumbnails.mjs` to regenerate the three 64px-per-layer startup strips. This writes directly to the project. Inspect the diff. For the current modern set, `src/city/art.ts` coordinates `layWalls` and `layStreet` when a matching city approaches. Preserve synchronization of the two stacks.

## 6. Register and load a new local finish

Prefer replacing a matching existing recipe when the whole family should change. For truly local work use a dedicated coat and follow [place ownership](../../streaming-places/SKILL.md). The reference is `src/places/observatory/models.ts`.

1. Add a distinct surface name and coating in `finishes.ts`. Append a unique layer in `paint-data.ts`. Preserve every existing numeric ID, including any dynamically appended IDs. Saved mesh repairs depend on them. Add measured repeat, depth and grain only where used. Check both CPU and shader lookup tables.
2. Leave `packLayer`, `unpackLayer` and `layerGLSL` consistent. Memorial occupies 32. Higher layers share reserved slot 64 with the absolute layer in the low byte, require zero tone and must fit in 255. Check device array-layer limits and allocation before adding rows. Avoid manually composing brush words.
3. Add a narrow bake selector and recipe for the new group. Keep the ordered list identical in the packed sheets and the place's `ModelPack.coats`. A coat supplies `layers`, `colour` and `relief` URLs resolved relative to the place module. The gray startup slice is replaced through `coats.ts` and `createTownPaint`. The relief row index is offset by `layers.timber`. Verify completion with the actual place loading path before showing the model. Never dispose the shared painted material with a local mesh.
4. Inspect `src/engine/blocks/Stack.ts` and `work.ts`. Arrays allocate their full size up front, even when downloads are delayed. Worker jobs produce mips and supported block packing. `Stack.lay` schedules later uploads by layer. Preserve abort handling, shared scheduling, context restoration and existing repeat/trilinear/anisotropy choices. Rehearse new materials with an actual draw during world or place preparation. New color rows should not need a shader variant.

Test a cold arrival, a cancelled approach and a return. In `src/city/art.ts`, entering a city without an art set leaves the previous set installed. `coats.ts` retains adopted coats for subscribers. Measure actual residency before counting any savings on departure. A stable program count can still hide a hitch from decode, compression or upload.

## 7. Acceptance and diagnosis

Inspect the encoded and decoded maps as well as the in-game result. A square 512 RGBA8 layer with all mips costs about 1.33 MiB uncompressed. Two layers cost about 2.67 MiB. At 8 bits per pixel block compression that pair is about .67 MiB before alignment and staging. A 1024 pair costs four times as much. Count array capacity, additional mip storage, worker buffers, transfer size, arrival frame and actual GPU format separately. Use [profiling](../../profiling-performance/SKILL.md) for measured costs.

In a source-only review, rank changes by pixels affected, passes, distance and activation conditions. Trace building wear and grain through `UNMARKED` and `FAR`. In `groundShader.ts`, the gradient ratios 3 and 8 in `surface` set filtering limits. Actual texture reads depend on the hardware and path. Check when `src/game/style/pictureFormat.ts` switches scene and water targets to half floats for lamps or wet streets. If fixes are authorized, preserve the sharp street path. In an approved runtime review, check transitions and compare a second district at noon and night. Report additional programs separately. Only [measured runs](../../profiling-performance/references/field-guide.md#heat) can establish power or heat changes.

| Symptom | First discriminator |
| --- | --- |
| Every surface looks soft | Match the served revision and camera. Check drawing buffer versus CSS size, AA and postprocessing. For one blurry family, verify near geometry, completed replacement of the 64 px startup strips and flat relief, UV scale, mip choice, anisotropy and compressed versus fallback format. |
| Flat bricks | Inspect relief layer selection, depth table, tangent direction and raking light. Compare the parallax range and the actual nighttime light path. A screen-space reflection may never sample these normals. |
| Grid of dark patches | Tile the input. Remove broad baked light or a repeated corner feature before changing resolution. Keep unique drips in a separate wear layer. |
| Stone looks plastic | Inspect B interpreted as an offset versus absolute roughness, color space, wetness and base finish. |
| A facade shimmers or crawls | Check chart continuity, tangent basis, mip gradients across randomized cells, compressed detail and distant blending. Preserve near resolution. |
| Wrong material after traveling | Inspect layer order, packed brush word, thumbnail, active city art, aborted loads and the actual network requests. |
| Bronze stains after rain | Compare dry, damp and raining at the same camera. Isolate reflection breakup and puddle mask before changing albedo. See [weather and lighting](../../weather-and-light/SKILL.md). |

For model changes run `npm run mesh:check -- <model-id>` and review any required `npm run mesh:fix -- <model-id>` repairs. For loading changes run `npm run places:check` and check the relevant bundle budget. Use `npm run lint` for TypeScript changes. Verify shared layer contracts with focused tests where appropriate. A paint-only change needs a matching visual check more than unrelated builds.

In an authorized game session check near, grazing, walking, far and return views under daylight and night. For a new rendering path include a fight, program counts and first-use frame timing. Verify another starting place does not download local art. Save matched reference and result, source recipe, output paths, dimensions, measured costs and any remaining limitations. Keep planned, baked, loaded and visually confirmed states distinct.
