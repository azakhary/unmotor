# From clay likeness to an expressive anime face

[First decide how much to make](#first-decide-how-much-to-make) · [Gather only the views that matter](#gather-only-the-views-that-matter) · [Fitting lessons from Man 02 and Hana 01](#fitting-lessons-from-man-02-and-hana-01) · [Isolate the first difference](#isolate-the-first-difference) · [Paint that preserves the person](#paint-that-preserves-the-person) · [Temporary photographic projection](#temporary-photographic-projection) · [Faults that appear after baking](#faults-that-appear-after-baking) · [Final checks on the actual pair](#final-checks-on-the-actual-pair)

Read the [workflow](workflow.md) for build order. The examples below separate three deliverables. A convincing clay head establishes the shape. A neutral portrait establishes the features. A painted bake establishes how that identity reads under game light. Keep the same camera, pose and framing across each comparison.

## First decide how much to make

| Desired result | Start with | Make only what is missing |
|---|---|---|
| A different expression, eye spacing or lip colour for a saved person | `characters/face/shape.ts`, existing face card | Local controls in the saved person |
| A softer finish on a familiar face | `data/characters/faces/sora-05.json` | Per-head smoothing or brow treatment |
| A new named hero whose profile matters | `man-02.json` or `hana-01.json` in the same directory | A new fitted head and its own look, then optional paint |
| A distinctive resident seen in a crowd | [NPC kit](../../creating-npcs/SKILL.md) | Mix existing jaw, eyes, nose, mouth and marks first |

The offline [comparison tool](../scripts/compare-marks.py) and [synthetic example](../assets/clay-pair.json) require only Python 3. The game's scan, head export and drawing scripts also depend on a separately installed fitting editor, local inputs and browser tooling. Check availability and usage rights before launch. The procedures remain usable with an equivalent authorized fitter that can transfer identity onto the shared topology and test its expressions. Keep restricted source meshes, maps and private photos outside the shared skill.

## Gather only the views that matter

For an original adult character, sort the references by function. Use clay for volumes, a neutral colour portrait for pigment, and an illustration for line weight, shadow and deliberate exaggeration. If a profile exists, preserve its exact projection. An invented back view can guide the cranium. Label any inferred profile as uncertain, especially at the nasal bridge, lip roll, ear projection and chin. See [reference generation](../../generating-references/SKILL.md) for image editing and permission checks.

**Hair removal brief for each real view**

> Edit this one adult character study. Remove only the hair and any ornament obscuring the scalp. Preserve the face from this exact camera, including the eyelid openings, corners of the mouth, jaw profile, ears, neck thickness and eye line. Complete only the hidden scalp in the same matte grey clay. Same pose and image framing. No eyebrow redesign, makeup, smile, retouching or change to facial proportions.

Overlay the edit on its input before accepting it. Rescale all views to one chin-to-eye distance, align their eye lines and crop with margin around both ears. Inspect the alpha cut against dark and white backgrounds. Grey-on-grey flood selection can eat lip corners and the ear rim. Check the turn carefully. A three-quarter input treated as profile changes the inferred depth of the face. Use the prepared front, left and back for **one** detailed sculpt once the inputs are clean and generation is authorized. An existing suitable sculpt skips generation.

## Fitting lessons from Man 02 and Hana 01

1. Keep the original donor. Determine the quarter turn that makes the overview frontal. Select the cut below the chin in that overview's pixel coordinates. The head keeps the game's neck. `tools/characters/face/scan.py` expects an indexed scan in the first mesh primitive, tightly packed data and a baked orientation. Inspect multi-part or transformed exports first. Supply the original marks and a different output marks file if transferring a manual annotation.

```sh
python3.12 tools/characters/face/scan.py "$SCULPT" "$HEAD_SCAN" "$TURN" "$BELOW"
```

2. Generate a **new overview of the cut head** with the local fitter. The game's `marks.mjs` expects `overview.png` and `marks.json` in that directory. It assumes a 900-pixel overview with 864 pixels of fitted extent. Keep the original scale. Use the generated marks for that scan only.

```sh
node tools/characters/face/marks.mjs "$HEAD_SCAN" "$OVERVIEW_DIR" "$MARKS"
```

Check all 13 points. Four eye corners, two nose wings, two mouth corners, upper and lower lip centres and the nose base come from the detector. Nose tip and front of chin come from foremost depth near the midline. Inspect those in profile. The detector can pull the outer eye corners inward. Hair across a cheek can corrupt jaw width. Retain the fitted topology's matching vertex IDs. The helper below uses separate human-readable image annotations.

3. Run the standard surface fit with motion protection. Save its candidate independently. A more aggressive fit once followed inner lip surfaces and tore the opening. Compare the straight, closed mouth and the profile of the upper lip before considering any refinement. Inspect the neck seam on both body families. `characters/face/seam.ts` copies a strip of the shared neck and interpolates the connection over the surface. Adjust the fit above it and leave this common join intact.
4. Establish the reference camera before adjusting geometry. For a close comparison use an orthographic camera or a long lens from at least two metres away. Match elevation and eye line. On Hana the registered head was tilted about 4.3° chin-up. The level camera made the central features read low. Her face also turned slightly on her skull. Centring the whole scan increased the nose error from about 0.2 to 1 mm. Align to the facial midline first and handle the skull independently.
5. Use a second solve only for a measured remaining error. `tools/characters/face/likeness.mjs` can retain a compatible skull file for existing hair, as on Man 02, or align the candidate's own skull and ears with `scan`, as on Hana. Produce a separate file. Compare it against the first solve. In the following optional example all variables point to distinct, prepared local inputs or output files.

```sh
node tools/characters/face/likeness.mjs "$FIRST_FIT" "$HEAD_SCAN" "$MARKS" "$FRONT" scan "$TRIAL_FIT" 3
```

The original Man 02 study used four rounds and a nose-specific adjustment. The fitter has since changed. Avoid treating those settings as defaults. The current slider pass excludes mouth and lip controls. The subsequent precision pass still moves lip points. Check the final surface and closure warnings even when the program writes a candidate.

## Isolate the first difference

When a reviewer points out a mismatch, acknowledge the visible feature and isolate its cause. Use the original picture as the standard, even when the sculpt and fit agree. An effective review request is “Show the original, the bald input, the scan, the untouched fit and the trial at the same scale. Keep the face neutral and the hair off. Where does the mouth first change?” Omit unavailable stages and label estimates. Show the corrected pair promptly. Only attribute a fitter bug upstream if it reproduces on the untouched result with verified inputs.

| First mismatch | What to do |
|---|---|
| Bald input or scan | Check the angle, cut and silhouette. On Man 02 the fitted nose followed the scan within 0.5 mm but measured 320 pixels across against 305 on the original clay. Correcting that measured width brought it within 1%. A good fit to the wrong donor still needs a better donor. |
| Direct fit | Inspect all 13 marks, camera, chin crop and protective constraints. Keep a reproducible input and log if the standard fit itself fails. |
| Trial only | Restore the direct fit in that region. Protect the feature, repeat only the needed correction and compare the whole curve plus profile. Leave the upstream fitter alone. |
| Neutral colour only | If lip pigment spreads beyond a correct clay edge, compare unlit colour, `masks.r` and tint separately in `characters/face/sculpt-paint.ts`. Taper the painted corners or shorten a stray lower highlight. Keep the clay and check both corners through a smile. |
| Anime only | Compare the neutral relief with a paint-over registered to **this head**. Show front, three-quarter, profile and one blink under the same light. Keep the accepted mouth, eyelids and brows when changing the rest. |

On Hana the overall lip surface still measured about 0.3 mm from the sculpt while a few detected points had pulled the middle of the mouth down about 2 mm and rolled the upper lip back. Restoring the original mouth fit removed the dip. The measured nose-to-lip discrepancy in the matched picture fell from roughly 8% to 2%. Those figures describe this one fit.

### Measure the difference

Copy the [paired JSON example](../assets/clay-pair.json). Measure from the **top left of each image** in pixels. L and R mean image left and right. Use the same neutral expression. Mark the inner and outer corners of each eye, both mouth corners, and the central point where the lips meet (`seam`). Include optional points in both images or remove them from both.

- Place `lipTop` and `lipBottom` on the central outer contour. Use `noseBase` immediately below the septum, `noseL` and `noseR` on the wings, `jawL` and `jawR` at matching jaw angles, and `chin` at its lowest point.
- Place `lidTopL`, `lidBottomL` and `browL` at the same horizontal position through the left opening. Repeat for R. Mark the visible pupil centres as `pupilL` and `pupilR`. With gaze held still, compare the pupil offsets from each opening's midpoint across images. Natural offsets can be nonzero. Positive tilt means the outer corner sits lower.
- Add matching custom names to track other points. Set `FACE` to this skill directory.

```sh
python3 "$FACE/scripts/compare-marks.py" "$FACE/assets/clay-pair.json"
```

The example has a larger crop with exactly one displaced mark. The tool removes translation, roll and uniform scale, placing the two eye aperture centres 180 units apart. Mouth width stays at 90. **Mouth dip increases by 6**. Dip is the signed vertical distance from the central seam to the straight line between the corners, positive down. The second table identifies which point moved. This is a 2D measurement, in normalized image units. It cannot establish millimetres, correct yaw or pitch, or detect a rolled lip in profile. Eye enlargement changes the anchors themselves. Compare silhouettes separately and inspect the full mouth curve, including the corners in three-quarter view.

## Paint that preserves the person

**Hana's drawn pass.** After the shape held in neutral light, her card set `eyeOpen` and `eyeSize` to 0.4 and `irisSize` to 0.3. The paint uses `anime: 1`, `blush: 0.42`, iris `#8d8298`, brow `#a97c72`, lash `#3b1a14` and lips `#eda99c`. Her `drawn.file` is `hana-01` and `drawn.lips` matches the lip baseline. Keep those settings specific to that face. A generic highlight and contour discarded much of the difference between faces.

For a new card, generate the bald front of the **fitted** head first. Set `CARD` to the new face file's stem. The drawing wrapper runs all stages when no stage is supplied. Its `draw` step makes an external image request. Run that step only with authorization for both input references and the generation cost. `lay` writes a WebP under the card's ID. Stage the work on a new ID or protect existing art first.

```sh
node tools/characters/face/drawing.mjs "$CARD" front
```

Check the square framing. The built-in drawing request uses a 1:1, 2K paint-over with the front render first and a style sample second. A brief for another authorized tool follows.

> Use the first portrait for position and identity. Use the second only for the linework. Trace the original lip seam and eyelid folds in the same pixels. Preserve both corners, the aperture of each eye and the width of the jaw. Two quiet tones on the lips, a short glint, soft warmth near the outer lids, a thin dark brown crease. Keep the bald head and grey background. Leave the size, crop and pose fixed.

```sh
node tools/characters/face/drawing.mjs "$CARD" draw
node tools/characters/face/drawing.mjs "$CARD" lay
```

Inspect `output/character-lab/<head>/drawing/check.jpg`. The mouth line and lid openings must coincide. `drawing.py` stores colour relative to neighbouring skin, mirrors one lid and excludes moving anatomy. Check that the fitted lid rim masks the entire eye and that dark liner stays out. Fill hidden lid skin from the surrounding tone and inspect it shut. A smooth open eye can hide a torn patch. Deliberately different eyelids need separate masks. Keep lashes, brows, folds and eyes animated. Repeat registration after changing the head geometry.

**Sora's subtler pass.** For the original lips and blush with quieter skin, use `paint.smooth: 1` and `paint.drawnBrows: 0.6`. The smooth layer uses per-point colours from `calm.bin`. Blurring a fragmented UV map caused visible edges. Compare a lip pixel, cheek patch, under-eye warmth and nostril contrast at the same exposure. Inspect `characters/editor/bake/fibres.ts` if a clean brow shape becomes individual strokes after export. Its mesh name test matches “brow”. A faint upper fold or denser brows in the bake deserve their own comparison against the lab.

## Temporary photographic projection

Use this only for a permitted local still study. In `tools/characters/photo_face.py`, `points.json` pairs pixels on `docs/characters/npcs/marks/<sex>/bare.jpg` with corresponding pixels on the supplied photo. Match the expression and check head length, cheek width and jaw first. A texture stretched over a short, wide head can lose the likeness. The `shape` option assumes a frontal photo. For a turned view use explicit `moved` pairs. Inspect the [figure](../../shaping-bodies/references/field-guide.md#proportion-sheet-to-silhouette) separately in front and profile.

Overlay the actual mouth opening on the photo. For closed lips verify the detected dark seam along the entire width against the mesh opening (`LIPS` in the current template). Set `teeth` for an open mouth so the closed-line fit is skipped. A slit through the lip means registration is off. A pale slit that appears on turning calls for colour inside the lip rim. Check nostrils, UV edges and teeth too. Correct broad side lighting without flattening the features, then check every affected head from both sides. This projection supplies no identity rig.

## Faults that appear after baking

First match the dense lab and reduced head in the same pose, light and view. Confirm the export finished and the browser fetched the new pair. Hero Lab caches models by folder, so switching away and back can show an older version. Reload after a rebake. For a failure confined to the reduced version, inspect the **exported file**. The exporter in `characters/editor/bake.ts` paints, samples expressions and writes each mesh with its own corrections. The paths below are relative to `characters/editor/bake/`.

Hero Lab starts with a gentle smile and squint. To hold one blink phase in a disposable Hero Lab tab, run this after the pair loads. Let any spontaneous blink finish, adjust `t` and rerun for each capture. Use zero for neutral. Reload to restore motion.

```js
{
  const life = window.hero.person.life
  const t = 0.55
  life.idle = life.talk = false
  life.want({ blinkLeft: t, blinkRight: t }, true, true)
}
```

| Symptom | Focused check and repair |
|---|---|
| Lashes stay up when eyes shut | Inspect the moving lash roots before and after the paint pass and the exported blink deltas. Restore live geometry before sampling expressions. Preserve the moving dark edge all the way to both corners. |
| Dark band rolls out during closure | In `lids.ts` inspect `lidShare`. Blend shut-eye paint onto moving skin and compressed folds that open out, using travel local to each column. Preserve the lash line and stationary brow. |
| Bright dot partway through an otherwise clean blink | Check reduced **triangle** depth against the globe, including near the ends of the lid. `arches` lifts the descending upper lid and nearby lashes, keeping UV duplicates together. Verify any exported `_half` target is applied at `4*t*(1-t)` by the destination. A narrow mask can miss the offending triangle. |
| A thin white stroke under side light, or a solid brow becoming hairs | Check `paint.ts` material classification before changing normals. Painted lines need the `Painted` prefix for the detail material. `fibres.ts` matches “lash” and “brow” anywhere. Use the existing names such as `Painted arches` for solid strokes. |
| Skin flap over teeth during a laugh | Compare wireframes while opening the mouth. Inspect `cut.ts` weighting and preserve the dense lip rim through reduction. A colour change cannot close a gap in moving triangles. |
| Bright forehead behind a fringe | With the light above and behind the head, isolate received shadows from the directional term in `light.ts`. Check a choppy fringe with and without hair shadows, then front and grazing light. A wider spread of the same taps can soften stripes without adding samples. |
| Whole face goes flat red when turned away from the sun | Hold exposure and orbit the camera. Hero Lab calls `Lamp.aim(camera)` once and `Lamp.follow(camera)` each frame. Check that `skyWay` follows the camera while `lightWay` stays fixed. Compare the dense preview before altering skin. A persistent pale strip under raised locks calls for a [scalp check](workflow.md#check-the-head-on-the-target-body). |

Rebake affected pairs for changes to maps, mesh or motion. For a runtime lighting change, use the same bake and repeat the failed lighting case. Show the failing phase and the repair once the issue is isolated.

## Final checks on the actual pair

- Sweep closed eyes through 0.3, 0.5, 0.55, 0.6, 0.7, 0.85 and 1, then test one eye at a time, squint with smile, open mouth, gaze and neutral reset. Inspect from the front and three-quarter. Wide eyes may need their opening contribution to fade during a blink. Check for lashes crossing the globe or a bright strip between lids.
- Resolve visible defects before tuning budgets. Compare the same outfit and distance in `characters/game/weigh.ts` and `compare.ts`. The face-excluded point total subtracts Head and Lashes, draws exclude shadows, and picture memory sums unique compressed mip levels. Check shared atlases for lost brow edges and neck seams after optimizing.
- `characters/game/main.ts` maps Sora with long waves or twist to `main` and `main-twist`. Hana maps to `main-hana` and `main-hana-twist`. Swap face while holding hair constant, then hair while holding face constant. Verify outfit retention, reload, and switch away and back. A new face/hair pair needs its own baked folder and lookup. See [fitting hair](../../making-anime-hair/SKILL.md).
- Give the reviewer matched reference, clay result and painted bake with identical framing. List inferred angles, any surviving mismatch and which views actually ran. Distinguish a working lab pair from availability in the live character creator.
