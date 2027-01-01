# Matching an expressive head

[Identify the source](#identify-the-source) · [New fitted head](#new-fitted-head) · [Paint and lighting](#paint-and-lighting) · [NPC variants](#npc-variants) · [Verification](#verification)

Start with **Identify the source**. Skip to **Paint and lighting** when the silhouette already agrees. Use **New fitted head** only for geometry that the controls cannot express. The final sections cover **NPC variants** and **Verification**. Source paths are relative to a Rivetland checkout. Read `docs/characters/editor.md` alongside the implementation. Some historical instructions name earlier fitter folders or buttons.

## Identify the source

For an exact export, first identify the approved saved person, body, head, maps, hair and attachments. Check access and usage rights independently. If an input is unavailable, name it before proposing a substitute. For a team pass, share the same reference crops, camera and pose, assign separate files and one final export owner, then compare the assembled portrait and full figure together.

For interactive work use `npm run characters` from the project root with Node 22.18+ and the usual npm dependencies. Open the local Character Lab (default 5192) with `/?view=face`. Working assets live under `output/character-lab/` and `output/body-lab/pack-base/`. A recipe alone cannot render a missing fitted head. Under **Final**, switch on **Clay** and turn off **Hair** to inspect the silhouette without hair shadows. Restore both for the finished view.

| Layer | What is sourced or generated | Where to inspect |
| --- | --- | --- |
| Identity target | Artist-supplied front, profile, sculpt, clay or painted portrait. Single-view depth and unseen sides are estimates. | Retain the originals and record which features each governs. |
| Shared head | The standard fitted head package supplies a common animated mesh, split UVs, welded IDs and motion basis. Other faces fit their own shape onto this layout. | `tools/characters/face/mesh.mjs`, `morphs.mjs`, `characters/face/sculpt.ts` |
| New sculpt | A multiview image-to-3D result provides surface targets. Registration and the face solver put the editable rig on those targets. | `scan.py`, `marks.mjs`, `likeness.mjs` in `tools/characters/face/` |
| Complexion | Unlit pigment, relief, surface response and masks come from the authoring editor. Per-vertex smoothing and the optional drawn layer are separate derived assets. | `maps.mjs`, `calm.py`, `drawing.py` |
| Moving details | Separate eyes with fitted iris coordinates and atlases, brow fibres, lashes and teeth are sampled with each deformation. Drawn strokes can replace individual hairs. | `details.mjs`, `characters/face/details.ts`, `strokes.ts` |
| Character choice | Base face descriptor, per-person changes, temporary expression, hair, costume and light are distinct inputs. | `data/characters/faces/`, `data/characters/people/`, `characters/editor/parts/face.ts` |
| Visible result | Dense lab shading, baked material and in-world lighting have different responsibilities. | `characters/face/sculpt-paint.ts`, `characters/editor/bake/light.ts`, `src/player/people/light.ts` |

### Pick the right level of change

**One person.** Duplicate or rename before changing a saved design. The Face page merges the descriptor's `shape` with `person.features`, numeric paint overrides in the same map and colour overrides in `person.colours`. Selecting a face card clears those individual face keys. A missing descriptor can resolve to the default face, so inspect both the selected ID and loaded head. Expressions and moods are preview preferences. Preserve the current draft before switching. See [editor persistence](../../shaping-bodies/references/workflow.md).

**One feature.** Inspect `characters/face/shape.ts`. Try small signed changes one at a time on a copy. `cheek` means cheekbone shape, `cheekFull` means fullness. Check `age`, `faceWidth` and the baked Weight endpoint before chasing a mismatch. NPCs use `build.cheeks`. For an eye mismatch separate the lid opening from eye size, iris scale, peak, tilt and spacing. For a mouth mismatch check corner angle, thickness, bow, width and vertical position in clay. `shape.lips` controls form, `paint.lips` controls tint.

**Reusable preset.** Add a unique `data/characters/faces/<id>.json`. Use another head only when it has a complete matching pack. For example, this starting point uses the installed default geometry and requires no new fit.

```json
{
  "name": "Studio soft",
  "shape": { "cheekFull": 0.12, "eyeOpen": 0.08, "browTilt": -0.06 },
  "paint": { "smooth": 0.8, "drawnBrows": 0.5, "blush": 0.32 }
}
```

The current default `sora-05` omits `head` and reads the `sora` pack. `man-01` uses `man`, fitted to a figure donor. `man-02` uses a separate portrait-derived fit. `hana-01` uses `hana` and its own drawing. A `head` value selects geometry. It is not a reliable indicator of sex. Check random selection in `characters/editor/parts/face.ts` because a legacy heuristic groups all explicitly named heads together.

Refresh the lab to repopulate the card list. The card renderer selects the masculine body and clears the hair only for IDs starting with `man-`, independently of `head`. Check that convention before choosing a new ID. With the lab running, browser tooling configured and ImageMagick available, generate only the intended card with `node tools/characters/face/cards.mjs "$FACE_ID"`. Inspect the 240 × 320 WebP in `output/character-lab/thumbs/faces/` for a wrong body or obscured features.

### Confirm what the lab is showing

Use a disposable session to inspect a clean card. `lab.set({ features: {} })` merges keys and leaves earlier overrides active. Selecting the card in the panel resets them. A missing ID can fall back to `sora-05`, a failed mesh load can leave the old head in place and the drawing loads asynchronously. Check the status and network requests, then inspect the state in the Character Lab console.

```js
{
  const { state, look, redraw } = window.lab
  const face = look.face
  face.idle(false)
  face.talk(false)
  face.watch(false)
  face.look(0, 0)
  face.setExpression({}, true)
  redraw()
  console.table({ card: state.face, head: face.head,
    anime: face.uniforms.painted.value, drawing: face.uniforms.drawnOwn.value })
}
```

Let any blink finish. Keep the pointer still because the first move can restart idle animation. Compare the same straight-ahead gaze in both eyes, first with `paint.anime` at zero, then with the intended paint. A drawn face needs its WebP loaded (`drawing` equals 1) and its anime mix enabled. The Anime lighting preview slider is separate. Inspect `characters/face/details-paint.ts` if a pupil drifts only under camera tracking. The bake zeros the gaze offset. Enlarging the iris cannot fix incorrect placement.

## New fitted head

### 1. Establish correspondence

Clarify which asset must match. If the request specifies an existing sculpt exactly, retain and show the unaltered mesh. The fitted rig is an approximation. For a new portrait with a distinct profile, start from that portrait or its own sculpt. Stretching the head of a body donor can look plausible in front and fail in profile. Use the standard fit first. If it stalls, identify whether the job is waiting for a worker, missing an input or failing during the solve. Report the stage promptly and show any usable intermediate result.

Use the actual supplied angles. When hair covers the face, request a bald clay version of each available view without changing the ears, jaw, cranial outline, nose or expression. Preserve adult age, lighting direction and camera. Create a back view only when needed and mark it inferred. A profile with the opposite eye still visible is usually turned. Put the images on a common eye line and chin before extracting the foreground. Compare an overlay against the source to catch a shifted brow, narrowed jaw or enlarged eye. Crop out the stand without cutting the chin.

Request a neutral, closed-mouth sculpt with readable eyelids and lip separation. Keep a plain background with enough contrast to retain the jaw and ears. The repository has a foreground segmentation utility in `tools/characters/clothes/cut.swift` for supported systems. Threshold filling a grey clay render on grey can erase the edge of the face. Review the alpha composite on two backgrounds before committing to a paid sculpt. Use the [reference workflow](../../generating-references/SKILL.md) for authorized generation. Stop at the requested review boundary.

Compare the resulting model against the supplied view in identical clay. Match head size, gaze, tilt, roll, eye midpoint and lens. A camera at least 2 m away with a longer lens is a useful initial comparison. A portrait taken closer can make the cheeks and jaw appear thinner. First register the face midline through eyes, nose and mouth. Measure cranial asymmetry separately. Align on eyes for overlay, then report distances normalized by interocular spacing. At minimum include eye corner span, opening and angle, nose base, nose-to-upper-lip interval, mouth width and centre sag, jaw width and chin position. In profile compare forehead slope, bridge, tip, lip projection, chin and under-jaw line. A subtle head pitch can move all lower features together.

### 2. Prepare and fit

The existing adapters require an authorized local portrait editor with the standard head installed, a compatible precision fitter and detector, and the matching export APIs. The browser helpers expect local Playwright, desktop Chrome and, in several scripts, a particular workstation layout. Check the actual imports, the port override in `tools/characters/face/marks.mjs` (default 5877), queue and named files. A stock game clone has no guarantee of these resources. Only a complete dense head pack supports the descriptor route. A reduced hero bake can be viewed in Hero Lab. If the fitter is missing, state which result is possible and which still needs a fresh fit.

These are individual steps for a prepared workstation. Point `FITTER` at the authorized editor's `scripts/precision/fit-reference.mjs`, `WORK` at a new working directory containing `model.glb`, and `TURN` at the observed quarter-turn (0, 90, 180 or 270 degrees). Use fresh output folders and the fitter version's own options. For the existing full-body male donor only, `tools/characters/face/tripo.py` can first isolate the head from the smoothed body study.

```sh
node "$FITTER" "$WORK/model.glb" --turn "$TURN" --out "$WORK/overview"
```

Inspect the actual overview. Set `BELOW` to its pixel row just below the chin, measured from the top, excluding throat, shoulders and base. `scan.py` expects a simple indexed GLB with uncompressed positions and indices in the first primitive. Normalize transforms and convert a multi-piece or compressed scan in a working copy first. It assumes the fit overview uses a 900 px frame with 864 px content. A different fitter needs the same projection math in all adapters.

```sh
python3.12 tools/characters/face/scan.py "$WORK/model.glb" "$WORK/head.glb" "$TURN" "$BELOW"
node "$FITTER" "$WORK/head.glb" --out "$WORK/cut"
node tools/characters/face/marks.mjs "$WORK/head.glb" "$WORK/cut" "$WORK/head-marks.json"
```

Check all 13 marks before the solve. The detector supplies outer and inner corners of both eyes, nose base and wings, mouth corners and upper/lower lip landmarks. The tool takes nose tip and chin front from depth within a narrow central strip. Inspect the outer canthi and the profile against the original. A wrong orientation or recrop changes the pixel frame. Generate matching marks again. Keep the overview, marks and geometry together.

```sh
node "$FITTER" "$WORK/head.glb" --marks "$WORK/head-marks.json" --guard-motion --out "$WORK/fit"
```

Keep the direct fitted candidate separately. Verify the produced filename, currently `candidate.face.json` in the NPC wrapper. Inspect motion warnings even when an output file exists. A stronger nearest-surface fit can catch the mouth interior, tear lips or collapse a lid. Show the untouched fit against the original in matching clay before investing in adjustments. Include the bald inputs when the likeness is disputed. [Find the first difference](field-guide.md#isolate-the-first-difference) before blaming the solver.

### 3. Decide if the second fit earns its cost

Use `tools/characters/face/likeness.mjs` when the registered source has a measurable discrepancy. Set `FRONT` to a matching straight-on image and use `scan` to keep the new head's own ears, forehead and crown. Alternatively supply a compatible approved skull recipe in that argument for a locked hairstyle envelope.

```sh
node tools/characters/face/likeness.mjs "$WORK/fit/candidate.face.json" "$WORK/head.glb" "$WORK/head-marks.json" "$FRONT" scan "$WORK/comparison.face.json" 3
```

The implementation estimates the camera pitch from registration, detects both views and reports picture error with an interocular reference of 180. Surface errors are in millimetres. Do not conflate the metrics. It can fit a new skull with spaced controls while preserving the face. Check the actual residuals and expression sweep. Keep the direct fit when refinement worsens identity. Specifically guard the mouth curve and profile. A previous refinement pulled a few landmarks into line while bending the centre by about 2 mm. The current slider pass excludes mouth and lip controls. Preserve that exclusion until there is evidence for a better method. Check `characters/hair/skull.ts` for retargeting when the crown changes.

### 4. Export the selected candidate

Keep a copy of both candidates. Place the reviewed fit in `output/character-lab/<head>/face.json` using a fresh head ID. An omitted `HEAD` or `HEAD=sora` exports the installed base and ignores the fitted file. Optional source look overrides live in `tools/characters/face/<head>.json` under `look`. The exporter uses the common neck cut from the base package and evaluates the selected head in neutral. Check Python 3.12, NumPy, OpenCV and SciPy for the derived maps. With the local editor available, set `HEAD_ID` to the chosen folder name.

```sh
HEAD="${HEAD_ID:?Set a fresh head ID}" node tools/characters/face/sora.mjs
```

Confirm the four stages actually produced compatible files. `sora.mjs` also launches `calm.py` after mesh or maps, so check its output independently. Start with a complete export for a new head. Re-run details and morphs together when sampling expression channels changes.

| Reader | Required data and invariants |
| --- | --- |
| `characters/face/sculpt.ts` | Float position, normal and UV streams, unsigned 32-bit index, base and ring streams in corresponding `.bin` files. Preserve split UVs and map duplicates to their welded base IDs. One closed neck boundary. |
| `characters/face/seam.ts` | Register geometry in the shared head frame, using origin `[0,1.531,0.034]` and height 0.2246 m for the current exporter. Recompute the transform for any different source units before encoding. |
| `characters/face/details.ts` | `details.json` and gzip-compressed `details.bin` with byte block offsets, part names, poses, lid positions and iris data. Apply the common skull transform to every accessory. |
| `characters/face/sculpt.ts` and `shape.ts` | Float `morphs.bin` indexed by `morphs.json` start/count. Deformation endpoints and 18 expression channels sample the source rig. Mixed linear offsets can differ from the full nonlinear authoring solver. |
| `characters/face/sculpt-paint.ts` | `color.png` interpreted as sRGB. Relief `normal.png`, `surface.png` and `masks.png` are data maps. `calm.bin` contains the even complexion encoded per point. |

### Check the head on the target body

Confirm the real body and its `body.neck` setting in `characters/shape/recipe.ts` before thinning a neck seen in a fitter preview. Compare the approved front and true side T-pose in clay. If this is the approval point, wait before showing the same views with skin and hair.

- **Jaw folds.** The head duplicates a strip of the body's triangles. In `characters/face/seam.ts`, `neckShare` fades along the surface toward the jaw. Height alone can draw the rear jaw into the neck. At rest check welded IDs and boundary notches that fold stitching triangles. If folds appear only on looking up or turning, check the shared weight smoothing in `characters/rig/head.ts` and [trace the deformation](../../shaping-bodies/references/field-guide.md#trace-a-deformation) before smoothing the sculpt. Test both body families, head swaps and slider extremes after changing the common join.
- **Crumpled donor surface.** For damage present at rest, inspect local triangle normal disagreement. Feather gentle smoothing into affected patches, protecting deliberate jaw and muscle definition. Use the [body transfer procedure](../../shaping-bodies/references/workflow.md#c-a-donor-sculpt-on-the-same-topology) for wider repairs.
- **Scalp gaps.** Compare the original and current crown, nape and ears in head coordinates. Inspect `skull`, `between` and `along` in `characters/hair/skull.ts`. Refit the [hair](../../making-anime-hair/SKILL.md) to the changed head, then check the back and temples during a turn before altering shading.

## Paint and lighting

### Preserve identity while simplifying

Review the fitted face in realistic neutral colour before stylizing. Keep the chosen reference for proportions, the pigment reference for colour and the illustration for line treatment. If the reviewer approves the mouth and asks for lids or brows, freeze the mouth. When several faces acquire the same lips and lids, compare their original relief with paint drawn on their own fitted views. Apply the winner to the requested card only.

For smoother skin keep the original lip boundary, nostrils, cheek warmth, lid fold and iris. `python3.12 tools/characters/face/calm.py "$HEAD_ID"` samples the unlit face colour on triangles, excludes detail masks and smooths across welded geometry. Blurring the UV atlas can mix adjacent islands and leave seams. The current Sora treatment uses `smooth: 1` and `drawnBrows: 0.6`. Compare with both at zero before replacing a map. A broad change in the shape of painted lips on otherwise identical heads suggests a fixed procedural paint curve.

For a distinct drawn version, keep the fitted mesh and sample only the paint that should move with it. `tools/characters/face/drawing.mjs` has three explicit stages. **Omitting stage names runs all three, including a paid image request.** Use only the selected stages. Make a new descriptor and ensure it points at the intended head first. Protect existing files under `output/character-lab/<head>/drawing/` even with a new card. The intermediate images are shared by all cards on that head.

1. `node tools/characters/face/drawing.mjs "$FACE_ID" front` renders the bald fitted head using the authoring editor. The current `front.mjs` uses a square 1350 px image, a 10.06° lens, a softbox and a camera 2 m forward and 0.15 m above its target. Use its saved camera metadata.
2. With authorization, use a square 2K paint-over and a separate style guide. The stock `draw` stage uses `tools/characters/face/drawing.txt` and the project's reference. A portable instruction is “Use the first view as a fixed registration plate. Preserve every eye corner, lid aperture, brow angle, ear, nostril, jaw and the exact lip seam. Match only the second view’s ink weight and colour treatment. Keep the neutral expression, grey backdrop and original scale. Give each lip a distinct soft tone and retain the small lower-lip highlight. Leave the head bald.” Compare a half-opacity overlay before using the result. An authorized existing paint-over can supply `output/character-lab/<head>/drawing/drawn.jpg` locally.
3. `node tools/characters/face/drawing.mjs "$FACE_ID" lay` needs the corresponding `front.png`, `front.json`, `drawn.jpg`, mesh and details export. The mouth vertices in `drawing.py` assume the shared point order. The step overwrites `data/characters/faces/<id>.webp` and writes `drawing/check.jpg`. The output uses a rest-front projection over x −0.3 to 0.3 and y −0.2 to 0.4 head units, a 1024-square map and skin-relative colour. Only lip and lid shading belong here. Inspect the overlay, extracted mask, profile and new skin tones. Set `drawn.file` to the basename and `drawn.lips` to the same base colour as `paint.lips` so tinting works. Reproject after a geometry change.
4. Use `characters/face/strokes.ts` for movable liner, lash wings and brows. Each point has three underlying skin corners and barycentric shares with open and shut offsets. Use `details-paint.ts` for iris pigmentation, glints and eyelid shadow. Compare both eyes at gaze extremes, near a blink and in profile. A glint painted into a recolour mask will tint incorrectly. Do not bake eyebrows into the drawn lip layer.

### Distinguish the three light paths

- In the dense editor, isolate `paint.anime` from preview lighting. `characters/face/drawn.ts` blends one shade and one light and biases direction toward the viewer with an upward and sun component. Inspect the neck and shoulders with the face so flat colour does not abruptly meet mottled skin. Compare both with and without the fringe casting shade.
- In the reduced model inspect `characters/editor/bake/paint.ts`, `fibres.ts`, `lids.ts` and `light.ts`. Thin brow hairs become painted marks, and a selection of lashes becomes wider geometry. The moving lid needs closed-eye pigment where a hidden open-eye fold would otherwise stretch dark. Verify the mesh names driving paint classification. A painted strip named like a fibre brow can enter the wrong baker. White liner on one side once came from treating drawn strokes as shiny cloth.
- In the baked face-light calculation the current face mask blends geometric normals toward a rounded head by 0.65, then relief toward that result by 0.8. It expands shadow sampling toward 2.5 and attenuates the vertical sun component to 0.2 for the directional comparison. These are existing material choices, not universal values. Compare the same head and clothing at noon, low sun, moonlight and under local coloured lamps. Follow `src/player/people/light.ts`, `src/game/style/people.ts` and the portrait studio restore path. A bright studio portrait cannot establish world lighting parity. Reuse shared programs, rehearse and draw variants before play.

## NPC variants

Start with the [roster and parts review](../../creating-npcs/references/field-guide.md#choose-people-before-parts). Sort the selected references by profile, age and facial hair. Compare a bald clay lineup to the kit with one camera. Where sliders still read as the same person, fit distinct donor heads to the shared mesh. Compare the likeness again with independent eye, brow and lip marks. Keep heavy solves and exports in the available machine queue.

For a new sculpted crowd head, inspect `tools/characters/face/npc-face.sh` before invoking it. Its **cut** stage also submits a detailed 3D job and crops the images to a preset height. On prepared local inputs use just the steps you need. The wrapper expects front, left and back JPGs under `output/character-lab/npc/faces/<name>/source/`, assumes a 270° turn and uses a pixel cut from its overview. Its fit stage reuses base pigment maps from `man-02` or `hana`. It tolerates fitter exit code 1. Inspect the actual error, fresh candidate and blink before accepting the head. Those assumptions do not generalize to arbitrary scan orientation or a new UV map.

1. Add a `data/characters/faces/npc-<name>.json` descriptor with `npc: true`, the actual `head`, and the base's matching anime paint. Preserve `paint.anime` or the drawn lash line can stay on the wrong head. Register in the correct list in `characters/npc/faces.json`. Keep age-specific heads and random-selection rules in sync.
2. With the dense lab open run `node tools/characters/faces.mjs man woman` and then `python3.12 tools/characters/marks.py man woman` on matching prepared sheets. Rebuild them after any light body bake. `characters/editor/bake/faces.ts` samples each kept vertex, its normal, both blinks, smile and open mouth. The files use signed 16-bit differences at 0.00002 m per position unit and 1/16384 per normal unit. `characters/npc/faces.ts` checks compatible counts and preserves a common upper skull.
3. For hand-drawn variations compare a 2 × 2 sheet against the same unmarked head. Register each source cell under `characters/npc/marks.json`. For example, `2:3` selects the bottom right of `people-2.jpg` and a trailing `r` uses its other side. Align the eye to its opening column by column. The atlas fits 18 options per feature per body family. Eyes and mouths use red for line, green for shade and blue for tintable makeup. Brows use three choices per cell. Preserve existing assignments.
4. Choose a distinct sculpt for the silhouette and borrow one or two regions in `looks`. Preserve the upper skull for hair compatibility. Use `browKind`, `eyeKind` and `mouthKind` for independent accents. Unknown mark IDs select index zero. When `build.child > 0` the head keeps its own eyes and lips. Use geometry for a beard that changes the silhouette.
5. Compare the actual reduced blend in a small portrait and in the world. Try a second adult head, different complexion, blink and smile. `faces.mjs` skips entries missing `morphs.bin`. Confirm the new ID in `output/character-lab/npc/faces/<sex>.json` before [crowd packing](../../creating-npcs/references/workflow.md).

For a temporary still with an exact supplied expression, see [photographic projection](field-guide.md#temporary-photographic-projection). Keep these experiments out of the shipping cast.

## Verification

- Capture the reference and result at matched scale, angle, lens, expression and lighting. Include neutral front, three-quarter and true profile, with a clay view and painted view. Show inferred views as estimates. Compare wireframe at lip corners and lids, paint-only samples and final appearance. Inspect the seam during jaw opening, head tilt and a body preset change.
- In the Face panel check applicable channels, including independent blinks, half blink, smile, open mouth, visible teeth and a return to neutral. Inspect lash roots, closure, iris clipping and mouth gap. Use the [bake diagnostics](field-guide.md#faults-that-appear-after-baking) for problems that appear only after export.
- Save a distinct person and refresh. The main editor restores its own draft. Follow [game export](../../shaping-bodies/references/workflow.md) to rebuild each affected face and hair pair. In `characters/game/main.ts`, `main` supplies the outfit for `main-twist`, `main-hana` and `main-hana-twist`. For a compatible alternate recipe copy the pattern in `characters/game/people/main-hana.json`. Give the copy its own name, keep the same body and use `clothes: []` so `characters/editor/parts/bake.ts` skips rebaking shared garments. Keep `hero: true` and `apart: true` or the wardrobe can disappear.
- Launch `npm run hero` (default 5195) on the intended origin. Test without a forced `?who` query. Check `rivetland.tryOn.who` for the body, `rivetland.tryOn.pair.main` for its last pair and `rivetland.tryOn.main` for its look. Swap only the face, then only the hair, reload and switch bodies and back. The outfit and body settings should stay. A face switch keeps hair dye, a new hairstyle resets it. For a lost choice, inspect `lastOf`, `owner` and the successful load in `characters/game/main.ts`. Persist the validated pair per body via `characters/game/look.ts`.
- The live creator currently resolves body and hair through `src/player/hero/looks.ts` and `src/player/people/People.ts` without a separate face ID. A Hero Lab entry alone cannot expose that choice in multiplayer. Verify the actual appearance schema, saved choice, packed model and remote view when targeting gameplay.
- Check `npx --no-install tsc -p characters/tsconfig.json --noEmit` and `node --experimental-strip-types --test tests/character-neck.test.ts tests/people-light.test.ts`. Verify fixture availability. For a gameplay change check first portrait, dialogue, movement and combat for extra programs or frame spikes, and confirm studio lighting restores the prior world even after an interrupted draw. Report which tests and views actually ran.
