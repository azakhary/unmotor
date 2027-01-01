# Fitting an adult body from a reference

[Make a reproducible comparison](#make-a-reproducible-comparison) · [Check the resting cage](#check-the-resting-cage) · [Proportion sheet to silhouette](#proportion-sheet-to-silhouette) · [When the existing controls run out](#when-the-existing-controls-run-out) · [Trace a deformation](#trace-a-deformation) · [Check a leg study in motion](#check-a-leg-study-in-motion) · [Locate a baked mismatch](#locate-a-baked-mismatch)

Use with the [workflow](workflow.md). The practical decision is which stage owns the difference. A longer shin affects the skeleton, a fuller calf changes local volume, a rising calf appears only in plantar flexion, and a dark stripe can come entirely from paint. Compare a neutral pose in flat and painted views before choosing the owner.

## Make a reproducible comparison

From the game root, set `BODY` to this skill's directory. The [pose card helper](../scripts/pose-card.mjs) reads `characters/shape/presets.ts` and `recipe.ts` through Node's TypeScript support. It emits a JSON object for `lab.set` and leaves saved people untouched. Use a trusted checkout with Node 22.18 or newer. Invoke it without arguments to see the available preset keys.

```sh
node --experimental-strip-types "$BODY/scripts/pose-card.mjs" dancer calfForm=1
node --experimental-strip-types "$BODY/scripts/pose-card.mjs" strongMan buff=0.4
```

| Start | Existing controls worth studying | What to compare |
|---|---|---|
| `base` → `slimmerShoulders` | shoulders −0.68, depth −0.48 | Shoulder span head-on and ribcage in profile |
| `dancer` | build −0.30, muscle 0.40, legLength 0.35, calves 0.20, ankles −0.30 | Knee height, calf peak, ankle taper |
| `willowy` | height 0.65, legLength 0.45, neckLength 0.40 | Neck and shoulder clearance with long hair |
| `pear` | hips 0.65, thighs 0.50, shoulders −0.45 | Hem tension when walking and seated |
| `leanMan` → `strongMan` | build −1 → 0.5, muscle −0.5 → 1, shoulders −0.5 → 1 | Keep height 0.2 fixed across the pair |
| `heavyMan` | build 1, softness 1, belly 1, waist 0.8 | Belt and seated clearance, neck silhouette |

These are subsets of presets. The helper names `main` or `man` as the starting person and sets every unspecified body slider to zero, so its card matches the offline check even if the starting person has edits. It rejects changing body family in place. Check the saved face, hair and clothes first. Both `shape` and `body` on `lab.set` merge keys. The six-view study below deliberately changes only the named sliders on the saved person.

For pictures, use a separate browser profile with `npm run characters` and the generated body, head and garment packs available. Save an existing draft before changing people. The [six-view study](../assets/shape-study.json) is an array of picture inputs for `tools/characters/shot.mjs`. Each has its own starting person. Use a new working output directory for each study.

```sh
study=$(mktemp -d)
card=$(node --experimental-strip-types "$BODY/scripts/pose-card.mjs" dancer calfForm=1)
node tools/characters/shot.mjs "$study/dancer.png" "$card"
node -e 'const fs=require("node:fs"), cp=require("node:child_process"), rows=JSON.parse(fs.readFileSync(process.argv[1],"utf8")); cp.execFileSync(process.execPath,["tools/characters/shot.mjs",...rows.flatMap((row,i)=>[process.argv[2]+"/view-"+i+".png",JSON.stringify(row)])],{stdio:"inherit"})' "$BODY/assets/shape-study.json" "$study"
```

The screenshot wrapper needs the project's local browser setup. In a manual session call `await lab.set(card)` using the parsed JSON object. For a study row separate `turn` first and call `lab.turn(turn)` after setting the other fields. A turn adds degrees to the starting view. The Torso and Knees views start off-axis. For strict views use the gizmo or keys **1 / 3 / 7** for front, right and top, Shift for the opposite and **5** to toggle projection. Let the camera settle. Drag pans, Option/Alt-drag orbits and the wheel zooms toward the pointer.

The `shape` surface still has colour. For neutral geometry use Final → Clay on the entire model including the eyes, hair and outfit. Toggle Hair independently to check the neck and remove its cast shadow. Restore the hair, turn off Clay and inspect `painted` at the same angles. The `body` field belongs in a saved person. `person`, `view`, `surface`, `compare` and `turn` are picture controls.

If an overlay hides a contour, use a disposable preview in the fitted base layers and keep the back and affected joints readable. Compare the same pose in Final, Bones, Muscles, Fat and Cells → Section. Clay changes material only. For a hidden ridge measure the actual skin positions before and after draping. State which layers remain in view. Keep diagnostic toggles out of the saved outfit and bake.

## Check the resting cage

A plausible silhouette once hid thousands of inverted tetrahedra in a short preset. With matching generated packs and installed game dependencies, run the [offline check](../scripts/check-rest.mjs) from the game root. It applies the card's body alone through the checkout's `Body.reshape` and `Tissue.follow`, then returns to neutral. It opens no browser and writes no files.

```sh
card=$(node --experimental-strip-types "$BODY/scripts/pose-card.mjs" petite)
node --experimental-strip-types "$BODY/scripts/check-rest.mjs" "$card"
```

For another body pack append its directory and the matching anatomy directory, in that order. Defaults are `output/body-lab/pack-base` and `output/character-lab/anatomy`. Test the affected card and a contrasting preset. Expect zero inverted cells and zero reset error. `minimumRatio` compares signed cell volumes with the source cage. `characters/soft/cage-fit.ts` moves the interior with the surface and protects a 15% minimum. It can reduce the displacement or return the unfitted source. The helper exits nonzero for a volume below the margin, reset drift or a return to source on a changed body. Investigate the last case even if every volume is positive. Compare how far skin and cage actually moved, then inspect the changed region with Cells → Section. The two maxima can occur at different points. This checks rest fitting only. Verify dynamic contact and appearance separately.

## Proportion sheet to silhouette

1. Measure the straightest approved views in head lengths. On the two original style studies the approximate chin-to-knee distance was 4.3 heads, chin-to-ankle 6.0–6.2, shoulder width 1.5–1.6, mid-thigh width 0.5 and calf width 0.4. The implied standing figure was about 7.75 heads barefoot. These rough readings in `docs/characters/body-lab.md` used chin to top of hair. Record your own convention. Hair volume, shoe heel, toe rise, perspective and bent knees can shift every ratio.
2. If a turn is missing, use [reference generation](../../generating-references/SKILL.md) with the same approved front and one side at a time. Keep a list of observed and inferred dimensions. A practical prompt follows.

> Draw the same adult expedition guide in a fitted opaque sleeveless athletic top and fitted knee-length training shorts. Match the supplied front silhouette, proportions and neutral standing stance exactly. Produce a true left profile at the same camera height, level ground, long lens, head upright, neutral pelvis, arms slightly away, relaxed fingers and both bare feet flat. Preserve the kneecap, calf asymmetry, narrow Achilles tendon, arch and separate toes. Use smooth broad colour planes with mild warmth on joints. No heel lift, props, foreshortening or heavy contour lines.

3. Use a shared floor, camera, light, pose and pixel scale. Align by pelvis and ankles at the chosen scale. First resolve height and relative limb lengths. Next match shoulders, ribcage and depth. Then distribute width between waist, hips, seat, thighs, calves and ankles. Read front and side together. A thin front and broad profile call for a different correction from excess width in both views.
4. Test the result in motion and in actual clothes. Preserve the normal base layers through `characters/clothes/base.ts`. Keep fingers, feet, toe articulation and neck attachment on the shared rig. For a clothing-only defect inspect the [garment fitting path](../../fitting-garments/SKILL.md).

## When the existing controls run out

**Rebalance a calf while preserving girth.** In one measured correction the inner contour moved from 31 to 41 mm from the knee–ankle axis at 40% of shin length, the outer contour from 65 to 57 mm. The outer peak moved from about 32% down the leg to 25%. Girth stayed within 2 mm of its starting value in that study. Treat these as a worked comparison. For another build measure transverse sections perpendicular to its own knee–ankle line. Report inner and outer offsets, perimeter and the height of the widest point. A single bounding box conceals the asymmetry. Keep the new resting correction at zero on existing saves. The current `calfForm` drives the one-way `calf_form` field. Leave tiptoe bulging and bent-knee correctives in the pose stage. Check slim and muscular extremes from behind as well as in profile.

**Change soft volume around an attachment.** Measure width, height and depth in the same chest-local frame. In `characters/shape/bust.ts` the central attachment stays put while most added width goes outward. Inspect the upper blend at both limits. In `characters/soft/sway.ts`, `measure` follows nearby skin. A fixed world origin once made height alone look like a large tissue gain. Under a uniform scale of s and an arbitrary translation the volume ratio should be s³.

Hold size, outfit and motion fixed, then run the same jump at three firmness settings. In one Quick example vertical travel decreased from about 51 to 33 to 20 mm. Compare the trend and settling time relative to the posed torso. Recheck Full separately. In `characters/soft/presets.ts`, `personFeel` combines saved tissue adjustments, actual garment support and firmness. Preserve that route through Quick, Full via `toControls`, and the bake. Raising stiffness alone can leave the same travel at impact.

**Change a whole rest shape.** For a genuinely different foundation, study `tools/characters/shape/man.py`. Solve the existing skin onto a donor in its pose, restore joint rotations into shared standing rest and average the mirrored fits to suppress accidental left/right noise. Retain the detailed hands, feet and head. Preserve intentionally asymmetric character features separately. `build.py` welds coincident positions across UV seams before generating local displacement and radial fields. Convert back through the mapping for rendering. Girth uses log scale around local axes. Lengths, movement and fractional size channels have different units in `recipe.ts`. Copy the units of the actual field. A recipe coefficient alone needs no new donor. A new spatial field needs regenerated arrays with the correct point count and ordering.

**Keep the volume, soften the lines.** When the bodybuilder endpoint looked etched, the successful correction left the volume alone. In `tools/characters/shape/buff.py`, compare broad normals and surface curvature on the base and endpoint, suppress forearms, ribs and lower legs, then smooth the difference over about 7 mm. `buff-cuts.bin` uses 128 as neutral. Check the gradient in daylight, warm light and from behind, especially on darker skin. A repaint can serve as art direction without changing the mesh. Recompute the cuts and rebake the man. For a new sculpt, preserve and move the old cached `delta.npy` aside in the isolated build inputs before fitting, then rebuild affected garments as well. The script accepts an alternate pack but its donor/cache directory is separate. Verify both locations before running it.

## Trace a deformation

Find the first stage where the error appears. Keep the same camera, time and body on both sides of each comparison. Use the cases that match the symptom.

**A crease disappears or breaks halfway.** Start before animation. Compare cross-sections of the raw sculpt, cleaned pack, `Body.drape` result and reshaped skin. Measure centre depth against both flanks at several heights through the sternum. A raised bridge interrupting a groove can survive a triangle check. Preserve the neighbouring hollow. Correct the residual cloth shape against the fitted wall, feather the transition and measure again after smoothing. Check the seat and upper thighs for similar bands. Current coverage uses real base garments. Old references to a Swimwear preview slider describe a retired workflow. Neither colour nor opacity changes the solver's input.

**The chest widens or a thigh bulges during an arm raise.** Start standing, then raise each arm alone with the hips fixed. For a T pose check shoulder, elbow, wrist and hand are horizontal in world space. A nominal arm angle can still leave drooping hands. Compare the ribs and outer thigh before and after, including both sides on both bodies. In `tools/characters/body/base_weights.py`, use the connected fold at the armpit to separate nearby ribs from arm skin. In `base_rig.py`, `own_hand` removes stray hand and finger weights from non-arm vertices and lower-body weights from forearms and hands, then renormalizes. Inspect the eight live `rig-joint.bin` and `rig-weight.bin` influences per point. A four-weight source check alone misses later contamination. Rebuild affected rig data before tuning shoulder correctives.

**A neck needs fixing on every new head.** Confirm the width on the target body before adjusting Neck. A portrait preview may use a different body. Cross-swap two heads on both bodies and a halfway blend. Keep one cut and one indexed strip in `characters/face/seam.ts`. Carry positions, normals, rig weights and tissue from the same body vertices. `neckShare` fades along the surface below the jaw up to the ear. A height cutoff grabs the back of the jaw. Inspect doubled-back edge notches and smoothing in `characters/rig/head.ts` if looking up folds the nape. Test a short neck, large head and broad shoulders together against the sink limit in `characters/shape/shape.ts`. If only hair collapses on tall bodies, check that its solver sees the reshaped head height.

**A foot turns out or the ankle bulges.** Align local ankle axes and the heel-to-toe direction first. Take transverse sections above, across and below the graft. In `tools/characters/body/base_feet.py` taper width and heel depth locally, keeping the instep and toes intact. Recheck the whole body, flat and on tiptoe. Sweep into heels, walk and remove them. Watch toe contact, tendons, calf shape and frame-to-frame knee angles. `characters/clothes/shoes.ts` supplies lift once over barefoot motion.

**The playable foot loses contact detail.** `characters/muscle/press.ts` prepares heel, ball and toe shapes. `characters/game/feet.ts` mixes six strengths after the pose. Check one-foot support, toe-off, swing and landing across clip blends on both protagonists. Confirm load decays off the floor. If a nail vanishes, compare the drawn nail and skin. `characters/surface.ts` must apply morphs to nails too. For a bulky toe cap or individually sleeved toes, check the [continuous stocking envelope](../../fitting-garments/references/construction.md#tights-and-stockings) in light and dark dyes before altering the foot.

**A turn makes the shirt rock fore and aft.** Start at rest, turn sharply left and right, stop, then repeat while walking. Compare left and right cloth vertices with the corresponding skin in torso space. A correct joint centre can still hide opposite depth shifts across the fabric. `characters/soft/pace.ts` filters ground translation and rotation separately from local motion. In `sway.ts`, check lateral slide, yaw response (`TIP`, `TWIST`), travel limits and settling. Excessive twist once moved half a sweatshirt forward and the other back. Confirm the garment shares the live swing joints in `characters/editor/bake/bones.ts` and `characters/game/soft.ts`. Recheck the actual dressed hero with game controls. A synthetic test move only isolates the cause.

## Check a leg study in motion

On the Character Lab origin, `/legs/?tune` runs the isolated study. See `docs/characters/legs.md`. Match camera and ankle axes before judging toe gaps. A video can establish timing and silhouette. Check depth in a second view and measure motion relative to the posed bones.

| Symptom | Comparison |
| --- | --- |
| Hose-like knee or misplaced wobble | Compare straight, 90°, 120°, deep flexion and return in profile. Trace the sliding kneecap and shin line through `tools/characters/muscle/knee.py` and `export.py`. Compare a kick with a controlled shake. Keep joints and active muscles firm and measure thigh and calf separately. |
| Flat airborne sole or permanent crease | Under `characters/legs/`, compare unloaded `soles.ts`, contact in `pads.ts`, bend in `arch.ts` and compression in `folds.ts`. Measure clearance to the actual support through approach, load and release. A lifted pad rounds out and a compression fold fades. |
| Stiff or joined toes | Separate ankle-driven tendon tension, joint springs in `loose.ts` and the spread beat in `kick.ts`. For a bridge inspect weights at rest and full spread on both feet. `webs.ts` assigns skin by distance along the surface from each tip and blends only at the web. This correction is local to the study. |
| Shaky motion or harsh highlights | Inspect the tracked keys and loop join in `flow.ts` before adjusting springs. Preserve kick amplitude and the spread beat. Match the lab light, verify the active uniforms and isolate joint tint, occlusion between digits and noisy normals in `paint.ts` and `smooth.ts`. |

Keep authoring data and playback separate. After changes to motion, body or physics run `node tools/characters/legs/film.mjs`. After a recording, paint or lighting change run `node tools/characters/legs/bake.mjs` against the prepared lab. It samples movement, normals and light on reduced geometry. The clean `/legs/` page can keep an old bake. Check the entire loop and restart in motion. The hologram should remain visible as it varies. Compare visible-window frame times and draws with the workshop, and distinguish a short sample from sustained performance.

## Locate a baked mismatch

Use the exact body, pose, lens, light and clothing first. Keep a clean copy of the original and find the earliest divergent stage.

| Symptom | What to isolate |
| --- | --- |
| Raised seam with a colour break | Compare silhouette and colour independently before repainting. A garment shell captured as skin grows with the model. Reject unwanted displacement in both paint and motion capture, as in `tools/goon/monument/statue-capture.mjs` and `motion-capture.mjs`. Check both LODs against the source. For paint-only forearm stripes inspect UV island width in `characters/editor/bake/uv.ts`. |
| Dot or dark crease in a blink | Check both eyes through intermediate fractions on the decoded mesh. Separate frozen lashes, open-eye paint and globe penetration through a simplified lid triangle using [blink diagnostics](../../sculpting-faces/references/field-guide.md#faults-that-appear-after-baking). |
| Hand inside cloth | Compare both arms in the same build at idle and moving. Inspect `Hero.wear`, `rebuilt` and `characters/game/arms.ts` for clearance against the shaped outfit, then follow [the skirt check](../../fitting-garments/references/construction.md#when-the-hand-enters-a-skirt). |
| Flat red face in backlight | Rotate the same person in both labs. In Hero Lab `Lamp.aim` sets the sun initially and `Lamp.follow` moves the soft fill with the camera each frame. Compare elevation and fill before editing skin. |
| Missing or broken outline | For cutouts trace [cloth coverage and ink](../../fitting-garments/references/materials.md#diagnose-a-black-outline-under-cloth) with a limb behind the opening. For a dotted silhouette isolate mesh ink from [world depth and material tags](../../weather-and-light/references/lighting.md#keep-character-colour-through-the-whole-day). Check backgrounds and distances before widening the line. Keep partial pixel coverage a hypothesis until measured. |
