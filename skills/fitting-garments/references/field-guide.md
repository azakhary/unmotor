# Fitting clothes in practice

Use the [workflow](workflow.md) for the general build. This guide covers [sweatshirts](#sweatshirts), [linen and coverage](#linen-and-coverage), [collars](#collars), [Watch uniform](#watch-uniform), [dye costs](#dye-costs), [a modular NPC wardrobe](#a-modular-npc-wardrobe), and [cloth under city light](#cloth-under-city-light). Python filenames below are relative to `tools/characters/clothes/` unless otherwise specified. Each example is a starting point for its own cut. Match the requested body, measurements, palette and level of dress.

## Sweatshirts

The wardrobe study reduced nine outfits, roughly 42 separate items, to about 19 families. Inventory the *cut* before counting pictures. Two pieces with identical geometry but different colours can share a dyeable asset. If length, sleeve fullness and hem change, consider rows of the same pattern. If a new piece needs a different shoulder construction, introduce another measured pattern under that family. This decision determines how much work carries forward to the next outfit.

The cropped sweatshirt exposed three problems. A first front-only reconstruction invented a zip and tag on the back. A code reconstruction then scored about .97 outline agreement while upper-back folds were almost unrelated to the drawing, about .02. A later pass extracted height from the actual lighting and reached about .79 on those folds at roughly 4,460 triangles, down from about 7,700. It looked good standing, walking and with crossed arms. Arms overhead could still crumple on several tops. Preserve this distinction between a successful garment and a shared pose limitation.

### Reconstruct the decision, then the shape

1. Gather front, back and left clay views on the same resting mannequin. Preserve body, hand clearance and focal length. Retain the outfit drawing separately for print, colours and material. An example reference brief for an original cropped top is below.

   > Keep the supplied clothed mannequin fixed. Change only the outer sweatshirt. Show neutral matte grey clay, with a round ribbed neckband, slanted raglan seams, loose sleeves gathering into close cuffs and a broad ribbed band just above the waist. The back is uninterrupted cloth. Three broad folds rise from its level hem. Keep a visible gap beneath each arm. No print, lighting effects or accessory shadows. Match the other approved views at shoulder, wrist and waist.

2. Register to the exact frame. In `match.py`, the default 876 × 1168 comparison uses a camera at 18 m, centre height .86 m and vertical extent `36*tan(3°)` there. The small perspective correction still exists. Use `pixels` for accurate reprojection. Back x is mirrored and screen-right in the left view is −z. A tight foot study such as `FRAME=.12,.50` must use the same frame at creation and comparison. A garment on the wrong body can have the correct pixel width but fail in the shoulder and seat.
3. Walk through `sweatshirts.PATTERNS['cropped']` as a measuring sheet. The armpit is at y=1.208 m, lateral reach .152 m. The band varies with depth. At z=−.11 m, seam and hem are about 1.117 and 1.0715 m. At z=.17 m they are 1.1395 and 1.0975. Treat those as a profile. A horizontal ring at the average height distorts the side. Cuff band height is .042 m and extends .016 m beyond the wrist. The neckband is .017 m. These are this fixture's numbers.
4. Keep shoulder construction explicit. The cropped pattern has seven body rows between band and armpit. Its raglan seam travels from the neck through the front and back at different heights. The longer pattern uses ten body rows, a dropped shoulder with a distinct armhole profile and a .024 m neckband. Place denser rows where the shoulder rotates. Do not spend that budget on parallel ribs.
5. In `blank`, build a smooth closed shape with `surface_nets` and `Arm`. At the underarm, keep torso and sleeve separate until their intended join. A silhouette from one angle cannot distinguish the sleeve from the body behind it. Use the measured `above`, `steady`, `tuck` and `spanned` controls to constrain those hidden regions. Pull the envelope with `fit_outline`, then apply `folded` to visible fabric. The cuff and band measurements belong to the smooth form. Do not read the deep shadow of one panel onto another.
6. Keep `shape.npz` beside its source pictures for reuse. The `fresh` option in this family is useful when the measured pattern or images have actually changed. Apply `reshaped` to the dense result, lay the sparse net, tauten folds at bends with `shaped`, and bake the difference into the normal map. The fitted net should still look right in clay. Reserve the map for seams and the folds below the mesh sampling scale.
7. In the match board, red is cloth missing from the reconstruction and blue is excess. Read the fold images by region and compare strength separately. A well-positioned fold can be too weak. A high average can hide an invented crease on the upper back. Aim for outline IoU .95 from each usable view and fold agreement .75 in regions with real folds. Document occlusions and failed views. Do not average away an obscured cuff or substitute another view.

### Make a family row

The following is an editable example **inside** `sweatshirts.py` after `STYLES` is defined. It uses the existing `Style`, `dye` and `replace` helper. Use an unused ID and your own approved palette. This example still needs a fit check.

```python
STYLES["quay-pullover"] = Style(
    "Quay pullover", "long",
    length=-.08, width=.012, sleeve=-.045, full=.08,
    neck="v", depth=.008, hem="ribbed",
    dyes={
        "salt": dye("#d7d1bf", "#a79b83", "#433d39"),
        "ink": dye("#333947", "#252732", "#e9debf"),
        "reed": dye("#767c62", "#5c6148", "#e3cd9c"),
        "clay": dye("#985345", "#733a35", "#efe4d2"),
    },
)
STYLES["quay-box"] = replace(STYLES["quay-pullover"], length=-.13, width=.025)
STYLES["quay-round"] = replace(
    STYLES["quay-pullover"], neck="round", depth=.012, hem="plain",
)
```

For this family `length` is a delta in metres. A cropped base permits −.02 to .03, long −.16 to .10. Width is added **per side** from −.01 to .04. Sleeve length ranges −.14 to .02. Fullness is a fraction from −.2 to .35. Round neck depth ranges 0 to .035 and V depth −.045 to .03. A plain hem takes the main dye. A print requires an actual known `PRINTS` key. Keep extra study rows in scratch unless variants are part of the deliverable. One body fit does not prove the other. The Watch family below has explicit remapping between bodies.

## Linen and coverage

Build on `tunic.py`, `tunic_trims.py`, `trousers.py` and `linen_base.py` for the starter kit. When the sleeve ends above the elbow, use the short `Sleeve` logic of the tunic in place of `cloth.Arm`. The shirt, belt, eyelets and laces each need the right carrier. The braid of a rope can be relief while its crossing and knot need actual depth. Put the stitched second-colour border into the dye mask. Keep any tiny mask edges lossless through the intermediate WebP, using OpenCV quality 101 for that write.

**Tunic over shorts.** A good front comparison missed side mismatches in the early tunics. The recorded women's and men's left-view scores were .901 and .937, despite a .957 and .974 front. Shorts appeared through the lower panel during poses. Check the body part's `hug: 1` and its own `look.nearer` before expanding the entire upper body. The current tunic uses .026 there, with a separate non-hiding collar and belt/cord slightly ahead. Distinguish offsets that decide which close surface wins from real silhouette dimensions. Check the side slit in a step and a seated bend. A slit sealed by the leg beneath it needs an opening in the cloth or the hide boundary corrected.

**Frayed shorts.** Put the irregular edge into paint alpha and keep `hem=0` at the tears. Keep a minimum of 1/255 in the cut-away texels when preserving fringe colour during image conversion. A fan of equally deep, heavily painted creases from a common point read like a dark stain at the fork. The correction used two uneven, soft creases per side, moved most of the effect into the normal map and left about one third of the previous darkness in paint. It changed maps without changing geometry. Re-export pieces that may have read the previous maps. Verify that cloth ink follows opaque threads and only cut-outs show the surface underneath.

**Base layers.** The wrap and briefs are separate pieces. The edge of a wrap that lifts at an armpit benefits from an inward lip about 24 mm deep, with two triangles per edge segment. In `linen_base.py` see `bind`. Keep the lip in a non-hiding part. A full turned hem would consume about six triangles per segment and may hide skin beside a very narrow border. Avoid the deep lip between legs. For the briefs a side-seated gap closed by widening the central half-width from 28 to 36 mm and bringing the edge closer to the skin, .7 mm instead of 1.5 mm, together with the drawing-order adjustment. The original inspection still found a possible pixel mark in the floor pose. Inspect the wearer's actual poses.

Use real base garments through `withBase` in `characters/clothes/base.ts`. Load both bodies' base pieces before retiring any painted coverage. Keep the wearer hidden until dressing finishes. Check an empty outfit, swap and reset on each body. Her wrap remains under an open jacket, and her briefs under a skirt, dress or tights. His shorts stay until another bottom replaces them. In the NPC rendition, `characters/npc/person.ts` infers whether a lower piece wraps each leg from its ID and slot. A new name can accidentally bring the base layer back. Correct the cut classification and keep the base piece available.

Export an individual wearable **in isolation**. A pair exported under jeans once lost the centre because hidden cloth had already been dropped. First inspect the isolated baked asset at three levels, then assemble it with the layers that cover it. When only a seated body breaks, compare the same outfit in the editor, baked player and NPC. A skinning or clipping rule shared across tops is unlikely to be corrected by adding loops to one cuff.

## Collars

Choose the construction by its profile. A dark painted ring cannot make a folded edge occlude the shirt beneath. A thick inflated ring is equally wrong on pressed cloth.

| Target | Start here | Shape and checks |
| --- | --- | --- |
| Round rib or V neck | `sweatshirts.py` | Measure the seam and open edge independently. `V_SEAM` and `V_OPEN` are two paths in xyz, sampled around the neck. Keep a sharp centre V and a flat back band. |
| Button shirt | `shirts_npc.Top.collar` | The band grows from the existing neckline. Build low, rim, crest, mid and fall rows. The fall lies about 6.5 mm above the garment net, mid about 9 mm. Mirror the two pointed panels and join the band. Keep the split at the throat. |
| Cook's stand | Same method, cook branch | Stand the band up, raise the rim by 6 mm, roll the trim back 3 mm and tuck inside roughly 10 mm. Omit the folded points. |
| Short or high jacket stand | `city_jackets.collar` | Use the real neckline and an outward direction in the horizontal plane. Lift the centre, fold over the rim and turn inside. The ordinary rim is 5.5 mm thick with about 3 mm bulge. Deliberately padded uses 16 and 12 mm. |
| Turned jacket | `city_jackets.collar` | Lower the crest in front, fan the fall about 40–62 mm times `points`, and project it onto the coat. Check that it lies on the shoulder in profile. |
| Notched lapels | `shirts_npc.Top.lapels` or `city_jackets.lapel` | Continue the actual front opening around the neck. Widen into the peak, cut back at the notch, continue around the back. Keep the centre of the back on the mirror plane. Make the lapel ride the front so a body slider cannot leave it behind. |
| Soft dropped hood | `city_jackets.collar` hood branch | Project the low bag onto the back and build a rolled rim. Reserve this volume for genuinely draped hoodies. A folded uniform needs a shallower construction. |

For a collar failure, record the distance from centre line to each rim, depth behind the neck seam, visible jaw-to-rim gap and whether the opposite lapel is visible through the V. Inspect the same crop at front, oblique, side and rear. Correct shape before the paint. A tight profile with a broad soft oval highlight can still read as padding.

## Watch uniform

Design the affiliation before the hardware. In Slate the uniform must distinguish the Watch from civilians at gate distance. A conventional red military jacket read as an unrelated period uniform. The approved direction took its cut from city rain gear. Preserve the red crossover, dark inset and controlled cel shading across ranks. Change the silhouette when a proposal evokes the wrong era. Recolouring the same cap and jacket leaves the association intact.

For an approval round, supply a local render to anchor proportions, facial style and cel shading. Label distinct silhouettes and show both ranks at the same scale. An example direction for this family is

> Keep the guard's face, stance and camera from the rendered sample. Show two ranks of working rain gear. The light guard wears a fitted dark coat with a red crossover, low folded hood and exposed badge. Keep that exact coat under the heavy guard's plate carrier. Broaden the steel shoulders visibly in silhouette. Use clean cel tones. Omit parade caps, rows of brass buttons and solid red greatcoats.

Keep a settled base fixed while comparing the open variation. In this set the mentor, regular guards and player reward share the light look. The heavy guards add a modern vest, broad steel shoulders and forearm and shin protection. Compare the same seated and standing wearer in the source and NPC bakes. Include the lower-density profile, where the neckline or badge can disappear.

The Watch study paired a light red wrap with a heavier steel set on top. The first hood looked like a padded cushion. Recutting both fits as two folded strips meeting in a sharp V removed the bulk. The heavy vest also needed its strap rerouted off the badge. The local comparison was made at both source and lower NPC density. The figures below are source controls. Measure the runtime profile separately.

**Coat first.** `watch_coat.Coat` uses a denser `uniforms.py` torso and sleeves. Coordinates are metres on the resting man, x to the wearer's left. `Coat.x`, `Coat.y` and `Coat.at` map those controls to the other fit. The assembly order is trunk and sleeves, wrap, straps, split tails, hood, shoulder plates, belt, emblem and metal. Reuse `ahead` to find dressed positions from front or back and `around` for a belt by angle and height. Keep the red crossover, cream emblem and a clear jaw in the same frame. Four shoulder plates per side must still overlap like shingles in a raised arm pose.

**Recut the hood.** In `Coat.hood`, the male side rim moved from roughly 168 to 104 mm out from centre, the rear rim control from y=1.612 m to 1.577, with rear extension reduced from about 96 to 18 mm behind the reference seam. The actual surface sits on the coat. Do not transplant these world positions to a shorter body.

1. Draw three half paths around the neck from V to back centre. The inner edge follows the shirt, rim traces the fold, outer edge widens over the shoulder then drops to a shallow point. Match stations across paths of different lengths. The example samples smooth curves at 201 stations and remaps them to 13 intervals per half. Matching raw arc length across the unequal paths twists the fabric.
2. Follow the existing surface using the nearest 32 samples, interpolated normals and local clearance. The lower edge is about 9 mm off the coat, rising another 11 mm only over the first plate. The two front ends have a small extra step where one lies over the other. Join the rear on x=0.
3. Preserve eight rows across the fold. Row 0 tucks underneath, 1 is the lower edge, 2–3 the nearly flat sheet, 4–5 the folded ridge, 6–7 the inner return. The additional swell on the two flat rows is only 2.5–4.5 mm. Recheck rows over the plate and over the upper front. A global outward push will restore the original defect.
4. Draw a bound edge and one pressed crease using `on_hood`. The example uses a .8 mm groove and a 1.6 mm change of level at the pressed fold. The lining switches along the ridge using the hood/wine pair. The source hood colour is deep red `#7c2c30`. Avoid long painted soft rolls.
5. Inspect the actual badge after the heavier vest is worn. A clear emblem on the light set says nothing about the carrier strap across it. Rebuild dependent layers on top of the corrected coat and inspect the jaw gap on both body fits.

**Trousers and boots.** In `watch_legs.py`, keep a common shaft `TOP` and gather the trouser shell above it on the dense form before laying the net. The thigh band centre is capped at `r.fork - .046` to clear the crotch. Check the printed fork and strap heights per fit. For a belt over a curved leg, sample outward rays at both edges and the middle of its width, keep the outermost reach, then smooth around the ring. In this example 361 angular samples become 29 stations including the repeat. Use only the intended leg, clamp inside the centre divide and make the keeper and stud follow the strap. The knee panel ends before the side seam. Recheck the painted strap shadow around the inner leg. A corrected mesh can still have a shadow reaching the crotch.

**Heavy plate.** `watch_heavy.Under` builds contact samples from the body and the existing dressed pieces. It can fall back to pieces of similar thickness, so a successful early build still needs a refit after the proper underlayers arrive. Keep each rigid plate on one carrier point. Make the pauldron slide over neighbouring shells when the arm rises. Use geometry for the rims and bevels, maps for enamel, engraving and small seams.

When specifically rebuilding this complete uniform, use the commands below from the game root. They overwrite working garment and piece outputs. Use an existing empty review folder in `REVIEW`, and confirm these are the requested IDs. The output pictures from the first and third commands are offline fits. Only the final step needs the running Character Lab.

```sh
python3.12 tools/characters/queue.py heavy python3.12 tools/characters/clothes/watch_coat.py man-watch-coat watch-coat "look=$REVIEW"
python3.12 tools/characters/queue.py heavy python3.12 tools/characters/clothes/watch_legs.py man-watch-trousers watch-trousers man-watch-boots watch-boots
LOOK="$REVIEW" python3.12 tools/characters/queue.py heavy python3.12 tools/characters/clothes/watch_heavy.py man-watch-plate watch-plate man-watch-bracers watch-bracers man-watch-greaves watch-greaves
node tools/characters/clothes/watch-npc.mjs
```

The NPC wrapper requests 1,350 coat triangles, 1,100 plate, 240 bracers and 520 greaves. Trousers and boots use slot defaults. These are simplification targets. A checked women's coat actually had 1,412. `--palette` updates already baked metadata only. It cannot pick up a new collar shape and it still writes files. A player export is a separate job through `piece.mjs` without `npc=1`.

## Dye costs

Run [outfit_budget.py](../scripts/outfit_budget.py) from this skill directory, with `GAME` set to the checkout. The [Watch example](../assets/watch-palette.json) is the subset of recipe fields needed for this inspection. Merge those fields into an appropriate existing NPC for a visual test. It is not a complete NPC. Python 3.9+ and baked kit manifests suffice. The optional fabric table adds tile names to the report.

```sh
python3 scripts/outfit_budget.py assets/watch-palette.json --root "$GAME"
python3 scripts/outfit_budget.py "$GAME/data/characters/npcs/otmar.json" --root "$GAME"
```

The script reads files only. Exit 0 means within the dye budget, 1 over and 2 invalid input or missing kit. It mirrors the normal chosen-clothes route. Remove explicit base IDs from an inspection copy to let the base rule resolve them. Supply the recipe hair style without the men's prefix. A known style loaded outside the kit can be excluded with `--external-hair`. Do not use that option to conceal a missing bake. The tool has no live shelf lookup, geometry, physics, culling or texture streaming. It cannot check whether all custom overrides actually reach a visible panel.

The checked six-piece set used 7 coat pairs, 2 trousers, 4 boots, 4 plate, 2 bracers and 2 greaves. **21 before hair and base layers.** A bob added one and the automatic linen wrap added two, reaching 24/24 with 6,548 summed near piece triangles before hidden surfaces. The light Otmar recipe used 15/24, including his hair and moustache. Its pieces summed to 4,571. These totals omit visible face and body and do not represent the displayed triangle count. Inspect the dressed figure's own counts.

`characters/npc/person.ts` restarts its distinct-key set for every garment, then adds the counts. `main/` on two garments costs two pairs even with identical RGB. `main/` and `main/dark` on one garment also cost two. `characters/game/shade.ts` sets the shared limit at 24. The Watch wrapper lets areas painted only in the primary colour reuse a pair with another area that also uses the second dye. It aliases coat leather straps to dark, lower straps to main, and fills missing secondary partners on the coat, trousers and plate. Confirm which pixels read the alternate colour before aliasing. A hood, lining or emblem with an independent colour is a design requirement when it is visible. Keep it distinct.

## A modular NPC wardrobe

A useful inventory exercise matched 33 city residents to reference paintings. The clothing and accessory sheet separated 25 new items, 12 small changes, 8 lighter player conversions and 29 existing items. Treat this as a planning example. Build one sheet with people, followed by their actual constituent pieces and dye keys. Budget a distinctive outline where the profession needs it. An apron, visor or white standing collar often carries more identity at distance than additional facial detail.

| Family | What to reuse |
| --- | --- |
| `shirts_npc.py`, `city_tops.py` | `room` by height, `scoop` at neck and `arm` along sleeve. Tops tucked under a waistband extend a hand below it and recess locally 6–12 mm. Check the `buried` surface against a seated waist and an open jacket. |
| `city_jackets.py`, `uniforms.py` | Set a half-opening at several heights with `gap`. Preserve visible skin and the inner shirt through that opening. Add zip, ribs, lining and bands in the panel maps. |
| `city_legs.py`, `dresses_npc.py` | Build hip and leg from outer and inner dense sheets, then pick the light rows. Put a row on each crest and valley of a hakama pleat. Keep each half attached to its own leg. |
| `city_kimonos.py` | Let the body fall from the chest. Box-shaped sleeves can hang beyond the wrist while their deeper bag stays on the upper arm. Each front follows its leg, back follows both. Use identical triangles in reverse for an inner lining where opposing diagonals once crossed over a sitting lap. Stamp approved ink by physical size as the second dye. |
| `city_heroes.py` | For the folded gown, moth cape, monk robe and knit vest, turn the same sheet around visible edges and put the lining in the second dye. `anchored` keeps a wing on the upper arm even if its nearest point is a hand. The gown used a 1,600 NPC target and the other studies 1,300. |
| `city_shoes.py`, `man_boots.py`, `boot_parts.py` | Fit a closed shoe to the last, build the sole with rings and tuck the upper edge inward. Paint seams and fine panels. Sandals use bands on cross-sections. For heels inspect standing foot angle, floor contact and the instep in a step. |
| `city_bodythings.py`, `city_headthings.py`, `headwear.py` | Pull harness straps over the dressed figure with `Worn`. Rigid lens, ear cup, bead or buckle rides on one hold point. Check the hat on the actual [hairstyle](../../making-anime-hair/SKILL.md). Confirm the brim and ear pieces in profile after a head turn. |

In the full outfit, inspect front, side walk, seated lap, rear and one close crop of the identifying feature. Include one broader body and a stooped figure for a shared kit. Confirm the screenshot was taken after the relevant bake completed. A queued export and an old picture with the same name caused several apparent failed fixes. If a glove or sleeve is clean at rest and pierced in a gesture, inspect the hand trajectory and arm carrier. Severe incoming hand intersections may need a motion or contact fix.

## Cloth under city light

A crowd garment can look flat despite having normal and roughness data. The earlier night path ended in painted colour and discarded the visible response of the surface. The first fabric study then added too much photographic texture. The successful revision used eleven calm repeating fabrics, very few broad folds, a trace of weave and a controlled highlight. It reused the shared material. The reported shared payload increase for that pass was about .9 MB. Recheck on the actual build. This did not give every sign a light that colours nearby faces.

**Keep three maps and spaces separate.**

- On the authored garment, paint carries neutral shading or cut-outs. The normal image carries tangent components in red and green, with blue controlling the primary/secondary colour blend where enabled. Primary at 1, secondary at 0, around .45 for a middle check. `weaves.py` defines player material structure at physical scale, for instance ribs, cable or denim. A garment panel uses real distances for repeated cloth UVs and a separate image layout for its unique seams and marks.
- The NPC piece declares material per part in `piece.json.cloth`. `data/characters/fabrics.json` maps authored cloth types and per-garment overrides. `tools/characters/crowd/fabrics.mjs` strips the leading `man-` for the override lookup, leaves a leather part as leather and ignores unmapped parts, hair and beard. A tile missing on a specific panel often means its part name or original cloth is missing. An override alone cannot fix an unmapped cloth.
- The shared crowd swatch is a different texture. Source WebP stores **height in red and tone in green**. At packing, wrapped height gradients become normal offsets in RG, tone moves to B and height to A. The runtime reads A to vary the chosen material's gloss. Do not feed this format directly into a garment normal slot.

For an authorized new swatch, ask for a square, face-on, evenly lit, seamless sample of one cloth, softly cel-painted in greys, with a few large angular folds, broad calm regions and restrained weave. Ask for a matching height field of the **same sample**, raised areas light, valleys dark, no cast light or perspective. Avoid a large diagonal shadow that will repeat down every sleeve. Save the registered pair as `NAME.jpg` and `NAME-height.jpg` in the input folder. Use existing files where suitable. Only add a new table row if none of the 11 fits. The packer accepts at most 15. For a mapped name, `python3.12 tools/characters/crowd/fabrics.py INPUT_FOLDER NAME` matches the period of both layers, blends edges, reduces broad variation according to `broad`, normalizes contrast and writes the 512 source. The crowd pack converts to a shared 256 BC7 array with mip levels. This regenerates shared assets.

The current table gives these useful controls. Tile is in metres. Compare materials at equal distance and exposure.

| Fabric | Tile | Relief | Tone | Gloss |
| --- | ---: | ---: | ---: | ---: |
| Linen | .40 | .8 | .35 | .03 |
| Jersey | .30 | .2 | .15 | .02 |
| Knit | .17 | .9 | .50 | .02 |
| Denim | .28 | .5 | .55 | .03 |
| Leather | .42 | 1 | .35 | .28 |
| Nylon | .36 | .9 | .35 | .30 |
| Satin | .55 | 1 | .25 | .30 |

`fabrics.mjs` estimates metres per full sheet by the area-weighted median of sqrt(real triangle area / UV triangle area). Distorted UVs or a wrong scale can make the same fabric read as tiny noise on one garment and large ridges on the next. In `src/city/people/kit/materials.ts` roughness is 1 minus gloss times a .5–1.3 factor from height. At night the change between geometric and perturbed normals drives one dark and one light fold tone and a crisp gleam. Inspect near-black leather facing low sun for a gold mirror, nylon in shade for texture noise, a pale sleeve at night for a lost fold and a cloth with a graphic for accidental recolouring. Compare a previous town too when editing the shared table. The material affects every wearer.
