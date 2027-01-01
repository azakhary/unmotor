# Colour, cloth and the outline around a hole

First locate the stage that changes the result. Look at the editable part with two contrasting dyes, the standalone piece, the dressed actor and finally the packed in-game character. Keep camera, light and pose constant. A correct editable preview establishes where to start looking. Only the last view proves the game path.

## Keep the meaning of each channel straight

| Stage | Interpretation |
| --- | --- |
| Author's `paint.webp` | RGB multiplies the dye. Use neutral shade. Alpha defines coverage. |
| Author's `normal.webp` | Red and green carry relief direction. Blue controls the share of the primary dye. This file has custom semantics. |
| Player export | The default and alternate colour maps contain finished colour for their named options. Check the default plus one reversal with light trim on a dark base. |
| NPC export | Red records brightness in the primary field, green brightness in the secondary. `piece.json` supplies each part's `dye` and optional `second`. |
| Crowd fabric source | A shared repeating square has height in red and tone in green. Packing converts this to a different runtime texture. |

In `characters/clothes/fabric.ts` the editable colour blends second to primary with `smoothstep(.25, .65, blue)`. Use 0 for the secondary, 1 for primary and about .45 at equal-share crossings in a check. Name the second key in `look.second` and supply both colours in every dye row. An unnamed secondary resolves to the primary. A blue channel of 1 everywhere silently loses the pattern. If writing with OpenCV, blue is array channel 0. For these thin masks use WebP quality 101 for lossless encoding. Read the saved pixels back at the narrowest stripe. Inspect the result downscaled to the final garment map size.

Lay out stripes in physical units before sharing UVs. Inspect both sleeves against the body, check that stripes meet at the side seam and that asymmetrical motifs have their own space. Use a shallow groove with a narrow tone change for a seam. Keep the large planes lightly shaded. A dark baked shadow in the hollow of every fold looks like a stain when the light moves. Retain broad turns in geometry, medium folds in relief and the smallest repeated thread in weave. A clean silhouette and one sharp trim tend to survive a small map better than many equally dark strokes.

`split` in `characters/editor/parts/bake.ts` deliberately changes an NPC part to red and green while baking and restores names and colours in the output metadata. If a preview is suddenly red, verify the export completed and the lab restored its state. Inspect the resulting pair names before changing source colours. For the 24-pair budget, count distinct `(dye, second or empty)` **within each piece**, then add across the wearer including automatic parts. The same CSS colour used on two pieces still costs two entries. Red-only triangles can reuse a compatible existing secondary slot if their green channel makes no contribution. Keep an artist's independent trim choice where it actually shows. See [the palette example](field-guide.md).

A `glow` dye can carry a lamp or screen. In a recipe `clear: true` makes the garment see-through and `clear: ["pane"]` selects one dye for the dotted effect. Both keep underlying geometry. Check an unlit view before increasing brightness.

For a local chest print, start from a fitted cut such as `man-plain-tee` in `city_tops.py`. In the garment's recipe entry set `colours.main` and `"print": {"picture":"badge","wide":0.18,"high":1.30}` for a local `output/character-lab/npc/photos/prints/badge.png`. Measure width and centre height on the resting wearer in metres. `characters/npc/print.ts` projects onto front-facing triangles of the `Cloth` mesh. It bakes the shirt colour with the print, bypassing further dye. Keep reusable patterns in the dyeable maps.

## Pick a fabric by how it moves and lights

Read `characters/clothes/cloths.ts` for `Weave` and `feel`. A part can override defaults in `look`. The tile dimensions are metres. Relief and deep control thread form and valley tone, fleck varies threads, fuzz adds edge light, gloss and tight set intensity and width, streak stretches the highlight along the thread. Test a light and a dark dye before deciding on shine. Use the existing cloth with the closest movement and adjust only meaningful differences.

| Preset | g/m² | Bend | Useful comparison |
| --- | ---: | ---: | --- |
| Cotton | 200 | 1 | Plain baseline |
| Denim | 420 | 2.6 | Broad retained folds |
| Leather | 850 | 3.5 | Firm, relatively glossy |
| Silk | 90 | .4 | Many fine turns, directional shine |
| Sheer | 45 | .3 | Light drape, half opacity |

Air damping scales as `1.6 × (200 / grams)^.6`. Increasing grams reduces the air effect. Increasing bend makes the material harder to fold. Check the actual moving panel and stop pose. These controls cannot create motion in a rigid or thigh-bound part.

The editable depth allowance `look.nearer` only helps small front-facing cuts. The default is 9 mm on a joint, otherwise 4 mm below layer 1 or 7 mm from layer 1, plus up to 4 mm across layers 2–3 and 1 mm per layer through 5. It fades near the silhouette and drops out of the shadow pass. If the issue remains in profile, repair fit, weight or coverage. Inspect the packed layer's own `wins` offset separately.

## Diagnose a black outline under cloth

Start with the exact origin and checkout showing the fault. A preview can still use an older renderer when the main checkout already draws correct ink. Compare the served `public/people/index.json` version and the actual garment groups with the matching renderer. For a versioned player file use `openGlb` in `characters/game/squeeze.ts`. The packed bytes may need unpacking even though the filename ends in `.glb`. If the baked garment is already `Holes`, follow the group through the preview renderer before changing alpha or rebaking.

A transparent weave, a solid sleeve with holes and an opaque sleeve have different depth behavior. Check which was actually exported. In `characters/editor/bake/paint.ts`, `alphaOf` reads an alpha pass at up to 512 square. Count only samples with A > 250, the coverage of the rasterized sheet. Within those samples red records opacity. Below 10 is open, 10–244 soft and the rest solid. Evaluate in order.

1. More than 5% soft gives BLEND unless this is cloth with more than half of all samples solid. This routes a soft veil or sufficiently fine skin ink to `Clear`.
2. Otherwise more than .4% open plus soft gives MASK, the `Holes` route for crochet or a torn hem.
3. Otherwise expect OPAQUE. A few tiny openings can vanish in the sampling pass. Check UV area, cut width and padding.

For fraying, `woven` in `tools/characters/clothes/trousers.py` keeps the paint alpha at least 1/255 to retain adjacent thread colour. Use `hem: 0` on the cut edge. Keep hidden skin conservative where holes expose it. A narrow lip or trim that should conceal nothing can live in a separate part with `hides: false`. Inspect the reverse side for backing geometry covering the cut.

Trace the packed path through `characters/game/hero.ts` for merged bodies and `characters/game/clothes.ts` for separate wearables. Both must route `Holes` to `holes`. In `characters/game/outfit.ts` that group gets soft transparency, depth writes and ink. `clear` shares the softly blended group with lashes and receives no ink or depth write. Misclassifying a mostly solid garment as clear can let the dark outline of the underlying figure show through.

The packed surface in `characters/editor/bake/light.ts` and expanded back-face ink in `characters/game/shade.ts` must sample the same colour page, use the same deformation and discard below the same `TORN` value, currently .3 for holes. The separate .12 alpha-test setting in the light code applies to another material path. A correct surface with a solid outline blocking a tear suggests missing discard in ink, a wrong page on second-page pieces or mismatched vertex movement. A black clothed figure visible under its own opaque patches suggests lost depth writes. For city crowds check the packed flags and `vTorn` in `src/city/people/kit/materials.ts`, where the flag mask 4 from `tools/characters/crowd/pack.mjs` selects .5 for clear and mask 8 selects .3 for holes. Check the selected flag in both surface and ink.

Inspect front, grazing and rear views at two distances with a high-contrast underlayer. Turn and bend the equipped wearer. Confirm the holes reveal the intended layer, the solid portions cover it, and lashes, tattoos and sheer trim remain soft. If runtime code changed, inspect the first real draw after loading, equipment changes and combat. Keep existing shared programs, warm changed paths before play and report any program-count or draw change.

## Preserve the painted crowd look at different times of day

Compare the same wearer under frontal daylight, low sun and street lighting. If folds disappear only at night, follow the final blend in `src/city/people/kit/materials.ts`. A path that ends on flat painted colour can discard earlier normal and gloss work even when maps are present. If folds and grain disappear at every hour, trace one panel from its source material through the packed tile and UV scale. Keep the palette and shape fixed during this comparison.

Start with `data/characters/fabrics.json`. It maps base cloths to eleven repeating fabrics, then overrides individual garment IDs. Check whether the part is excluded via `none`. A metal visor with canvas grain often points to a missing override. The crowd uses its own metres per tile, tone, relief and gloss. Changing a global leather entry affects every wearer.

When a new source is necessary use an authorized matching square pair, `NAME.jpg` for value and `NAME-height.jpg` for height. Keep the same grain, scale and coordinate system. Use even illumination, readable thread scale and very few broad creases. Avoid picture borders, shadows, diagonally lit folds, labels and flat constant images. Inspect a tiled preview for repetition. With a corresponding table entry run

```sh
python3.12 tools/characters/crowd/fabrics.py FOLDER NAME
```

The tool suppresses broad variation according to `broad`, finds a repeat period on each axis from height and applies the same cuts and edge blend to tone. It writes `data/characters/fabrics/NAME.webp` at 512 square. Repack via the [NPC workflow](../../creating-npcs/SKILL.md) to inspect relief and tone in game. The packed shader scales repeats by physical coverage. It takes gloss from the crowd fabric to avoid black leather turning into a golden mirror at low sun. At night check the drawn light and dark fold shapes. At noon check thread density, seams and highlights. At dusk check the warm reflection against both a bright and a dark dye. Change one cause at a time and retain the calmest version that distinguishes the material in the actual scene.
