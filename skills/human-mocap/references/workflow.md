# Gameplay retargeting, bake and verification

[Trace the clip that really plays](#trace-the-clip-that-really-plays) · [Body-space transfer](#body-space-transfer) · [Make locomotion survive a speed change](#make-locomotion-survive-a-speed-change) · [Make a combat beat](#make-a-combat-beat) · [Add a sixth skill without losing the first five](#add-a-sixth-skill-without-losing-the-first-five) · [Rebuild only the affected pack](#rebuild-only-the-affected-pack) · [Verification](#verification)

Start with the checkout’s preserved take or [capture one](capture.md). For a Character Lab clip follow [the editor pipeline](lab.md) including its bridge back to the game. For worked donors and preprocessing see [the field guide](field-guide.md).

## Trace the clip that really plays

Use `tools/heroes/moves/` as the root for offline paths below. Check actual imports in `build.mjs` and `fight/game.mjs` before editing an older recipe. The same action can have a retained historical capture, a stock stance and a newer selected take.

| Gameplay | Source and bake | Runtime |
|---|---|---|
| Idle, walk, jump, land, roll | `capture/index.mjs` → `build.mjs` | `src/player/motion/mover.ts` and `feet.ts` |
| Run, sprint, dash | `rush/index.mjs` exports `slow`, `fast`, `dash` → `build.mjs` | `Mover.cycle` and dash handoff, `src/ecs/dash.ts` |
| Three one-handed strikes | `rush/index.mjs` beats → `fight/game.mjs` | `riseCut`, `wideCut`, `wheelCut` |
| Cross cut, drive, counter, guards and recoils | `fight/cuts.mjs` → `fight/build.mjs` → selected cuts in `fight/game.mjs` | `src/player/gestures.ts`, `strike.ts` and `grip.ts` under `src/player/motion/` for the latter two |
| Five skills | `skills/{body,index}.mjs` → `fight/game.mjs` | `lineCut`, `acornToss`, `bellDrop`, `stormCall` and `breatheIn` |
| Dance | `build.mjs` loops an existing FBX take | `src/player/Avatar.ts` derives elapsed time from `danceStartMs`. Verify another player joining in phase and movement ending only the intended dance. |
| Additional stances, backward and lateral travel, swim and other actions | `takes.mjs` and `source.mjs` feed `build.mjs` | Inspect the specific branch and equipped stance first. |

For a new player, fit and compare the existing defaults on both [baked bodies](lab.md#make-the-baked-person-use-it) before commissioning missing motions. Preserve approved moves, equipment and alternate stances. For a fault reproduce the reported input, speed, body and equipment first. Log selected names, weights, phase and sampled times before blaming the solve. Check these three sources of confusion.

- At 4.2 m/s indoors a retired stock jog once dominated a perfectly usable captured walk. Keep the indoor speed. Compare both sides of the doorway against the **blended** walk and run on each rig. The original rear-view run survives in the capture notes. The active run comes from `rush`.
- `singles` in `src/player/gestures.ts` separates the second combo hit (`back → wideCut`), the older Wide swing drill (`spin → crossCut`) and the dedicated Wide Swing skill (`line → lineCut`). The drill in `fight/spar.mjs` also calls `leap → drive` for its low target. Throw uses `toss → acornToss`. Preserve approved combo beats when changing a skill. Test with the fight pack loaded and confirm the selected name.
- A companion can have a separate pack. `tools/characters/crowd/hero.mjs` maps player walk, run and sprint onto a compatible crowd rig. `pack.mjs` adds them for the photo group. `src/dev/buddy.ts` advances by distance over fitted stride. If a follower runs sideways or restarts every frame, check facing against actual filtered travel, including diagonal motion and frames between simulation ticks. Use the camera for an idle glance only. Test straight travel at several headings and frame rates, including a camera orbit. Keep the same leading foot across changes, require a minimum gait duration and speed margin, and avoid resetting the same clip. Once idle, keep the spot fixed while the player repositions. Here `AWAY` is 4.8 m from the companion, roughly 3 m beyond the first standing offset. `STEP` is a smaller threshold while still settling. See [local filming companions](../../creating-npcs/references/field-guide.md#local-filming-companions). Leave unrelated townspeople alone.

### Before a bake

Node 22.18+ with installed project dependencies. Run commands from the checkout root. Inspect output changes in a working copy where replacing generated files is intended. Start with matching previous packs. `skills/body.mjs` reads the existing idle and one-handed stance from `moves` and readyLow from `fight` while preparing the next bake. A mismatched or missing baseline breaks the chain.

The base build also loads an external FBX library via machine-specific search paths in `takes.mjs`, including a directory read on import. On a new machine map this lookup to your own authorized source directories and inventory every named take first. Missing unrelated stances can block the whole base bake. Preserve the original runtime pair and isolate preview work until all required inputs exist. The fight path can rebuild from checked-in measurements and the existing game packs without re-solving video or invoking the base build.

## Body-space transfer

`skeleton.mjs` defines joint order, parents, offsets and rest turns. `strip.mjs::place` is the forward-kinematics reference. Use its canonical 1.8 m rig for authoring, then verify fitted player bodies. The first 22 measured channels are **not** simply the first 22 array slots. Filter names with `!/Hand./.test(name)` so the two wrists remain and 30 fingers are omitted. The order is torso, left arm, right arm, right leg, left leg.

1. Read each world-space XYZW rotation and normalize. Map to the filtered indices. For absent fingers initially copy parent world rotations. Give them authored relaxed, grip, flat or fist poses in the bake. Do not claim measured finger articulation for this route.
2. Keep authored hip offsets in hip heights. Convert displacements from metres before adding them to the pose. Compute world orientations with `q[i] × rig.frame[i]` and place children using rotated offsets. The animation stores local turns in the canonical pose frame, so do not bake the target’s rest roll in twice.
3. Use `limbs.mjs` for model/local conversion, swing, reach, blending and mirroring. Maintain a continuous bend pole from the measured limb. If it goes singular near straight extension, carry a neighboring pole, limit reach and blend out the correction. A generic pole on the opposite side can flip a sound capture.
4. Compare donor projection to FK before correcting skin. Then inspect a target rig from side and rear. A correct wrist in pixels with a hidden elbow still needs a depth check. If both arms hang too low, compare rest, walk and run on the same rig. Check collar height before and after `clips.ts::shoulders`, then compare the sleeve seam against the same shoulder in base layers. A low cut and a drooping shoulder can coexist. Check [hand and garment clearance](lab.md#inspect-the-dressed-body-in-motion) after fitting.

## Make locomotion survive a speed change

### Measure and close

Use the same support foot as phase zero across all forward clips. Extract multiple complete cycles, resample each between corresponding plant frames and average poses on the same quaternion hemisphere. For a symmetric run borrow the opposite half-cycle mirrored. Keep asymmetry for a limp or asymmetric action. Separate slow horizontal travel from pelvic sway. The `gait.mjs` input has a closing sample, while its baked loop omits the repeated endpoint.

- The rear walk uses matching frames 138, 179 and 211.5, 32 keys, 0.51 support and a 0.78 s cycle. The view collapsed ankle separation. `capture/index.mjs` keeps each supporting toe in its lane, easing the swing foot back toward measurement.
- The selected normal run uses reference marks 43, 63, 83, 103, 123 at 30 Hz. Its target is 6.5 m/s for 0.52 s, support 0.32, drop 0.15 m. Fast marks are 349, 363, 376.6, 391. The sprint targets 10.4 m/s for 0.42 s, support 0.24, drop 0.04 m. Both use 24 poses and `keep: 1` to preserve the low captured swing. A uniform swing over-raised the knee. The drop gives the foot vertical clearance until contact.
- `gait` samples 120 phases and finds the longest region within 3.5 cm of the foot’s low point while it moves backward. Mark explicitly if no stable region exists. The stride is `speed × cycleSeconds`. While down, the toe must move backward in body space by `stride × supportFraction`. Fit ankle targets around the planted ball, lower hips to stay within reach, solve the knees, cyclically soften the hip sink, then solve the legs again at the preserved targets.
- Store stride in **hip heights**. In `Mover.cycle` sample walk/run/sprint and compatible lateral clips on a shared phase. Blend stride with the same weights as pose. Advance by `speed × dt / (weightedStride × rig.hip × shortStepScale)`. The scale eases from 0.62 to 1 at low pace. Mixing independent clocks gives a sliding indoor jog even if each source loop looks correct in isolation.

### Transitions and supports

The dash uses source 249–265. Compare the three frames **before** launch, with both soles loaded. Check camera level before pinning a floating foot. Match the animation to `src/ecs/dash.ts`. In this build `LOAD` slows travel to 2.6 m/s for 0.1 s, then the 11.5 m/s burst lasts 0.2 s. Ease over 0.25 s into the held 10.4 m/s sprint or back toward the usual pace on release. These are game choices. A moving camera with unknown scale supports a relative speed curve more reliably than exact m/s. Match the first sprint step using remaining dash time and avoid double root displacement. For a speed change check `PACE`, the lock's upper speed gate, the bake's stride and the server allowances in `server/src/motion.rs`. Test tap, hold, release and a second burst.

For a jump keep the tuck and let simulated height and velocity drive travel. Source 303–322 flows into 322–337 for recovery. The roll uses 421–450 and repairs bad observations at 425 and 428 before filtering. Play through inversion at full-body weight, use the whole-body floor fit and fade out near the end. Keep the running, unarmed roll condition. Floating clips use the waterline and bob. Anchoring the lowest limb would lift a swimmer on every kick.

`feet.ts` handles residual terrain and blended contacts. Lock the ball in world XZ while the heel rises. Release or reset on sharp correction, about 16 cm anchor error here. Transform anchors with moving supports. Sample floor and two axes at ±10 cm around the foot, treating a discontinuity of 16 cm or more as a step. Sink to the lower supporting foot and reduce leg stretch vertically before it pulls the trailing toe forward. Suppress foot sounds during flight and check a single sound per new plant. Keep offline correction and runtime terrain correction independently inspectable.

Before editing a pose, verify that the body actually entered the intended physical state.

- **Jump.** In `src/ecs/systems.ts` trace the press through the next nonempty tick. Verify a standing jump from one press, no second takeoff in air, then a moving launch, slope, ceiling and landing. Compare the observer with the local player. Check client and server state via [multiplayer movement](../../multiplayer-movement/SKILL.md) before retiming a missing jump.
- **Stairs.** `src/city/ground.ts` exposes a continuous `floor` for travel and a tread-specific `footHeight` for each sole. Verify both are wired into the corresponding paths. Use `tests/quay.test.ts` and inspect actual steps in both directions. Foot IK sampling a smooth ramp can tilt a flat shoe.
- **Water.** Follow [terrain and water](../../shaping-terrain/SKILL.md) for the bed, waterline and bridge deck. Check that the client and server agree on support and immersion. Walk in from shallow ground, swim, stop to tread, go under the bridge and climb onto a landing. Check submerged limbs and the view from a second player.

For requested sounds trace `src/app/ambience/steps.ts` after the drawn pose. An audition mix can sound perfect while the game still plays an older bank. Check the source for an audio stream first. For a separate authorized sound take, align matching impacts explicitly. Check the served recordings, onset offsets, variation without consecutive repeats and both soles. Rolls disable sole placement, so check shoulder impact and recovery scuff against clip time instead. See [integrating sound](../../integrating-sound/SKILL.md).

## Make a combat beat

### Cut and fit

`fight/cuts.mjs` preserves an inspection collection of 23 original cuts. A long combo is useful evidence but the live sequence needs separate interruptible actions. Split on hand reversals and changes in body turn. Remove recorded dodge lead-ins and duplicate locomotion where the mover owns them. Keep the hand crossing the target plane as the contact landmark. Inspect adjacent frames at native rate before adjusting a cue to match a flash. `fight/game.mjs` expects one selected contact per attack and none for guards.

`skills/body.mjs` works at 60 Hz. Write explicit `[takeFrame, clipSeconds]` map points around anticipation, release and recovery. Mark gaps and interpolate trusted neighbors. A two-frame weapon pass should preserve its snap. Reduce noise in holds instead. The following controls come from `skills/index.mjs`.

| Control | Use |
|---|---|
| `shape`, `after` | Adjust upper body before foot solving, then enforce dependent constraints afterward. |
| Plants | Supply `[from,to,[x,z,heading],heel,stepHeight,round]` spots in the existing convention. Carry each foot between spots. |
| `way`, `knees` | Specify hip path where measured motion is insufficient. Let the ball pivot when knee heading would wrench the ankle. |
| `blade`, `seen` | Key heading relative to the fighter or transform screen marks through the measured view. Check hilt clearance and extension. |

For Throw the left hand passes behind the ear and releases above the head. For Knock inspect both the right wrist relative to the hips and the second hand on the grip. For Clear the Room unwrap the full turn, place each step and hold the planted sword point in one world spot. For Second Wind the middle is obscured. Explicitly label reconstructed chest and arms. Do not smooth a full rotation down the shortest route between equal endpoints.

### Match three clocks

Distinguish donor frame, native clip time and gameplay elapsed time. The active mappings in this checkout show where the clocks differ.

| Move | Baked clip | Native impact / duration, s | Gameplay contact / length, s |
|---|---|---|---|
| line | lineCut | 0.42 / 1.60 | 0.36 / 1.20 |
| toss | acornToss | 0.33 / 0.95 | 0.33 / 0.95 |
| bell | bellDrop | 0.50 / 1.50 | 0.50 / 1.50 |
| storm | stormCall | 0.90 / 2.00 | 0.90 / 2.00 |
| breath | breatheIn | 1.20 / 2.30 | 1.20 / 2.30 |

The line cut maps source frame 10 to 0.42 s in `skills/index.mjs`. `src/player/gestures.ts` supplies 0.36 s to `Mover.play`. In `mover.ts` elapsed t before contact maps to `clip.impact × t/contact`. After contact it maps to `clip.impact + (clip.duration−clip.impact) × (t−contact)/follow`. For a beat `follow = min(length−contact, 1.18 × (clip.duration−clip.impact))`. Clamp single-action samples at the last row. Thus the current time map intentionally permits different clocks. Verify with `Mover.clipTime` and actual weapon position. Do not force timestamps equal based on historical notes.

If only a ring’s angle and speed are wrong, preserve the approved colours and body. Confirm the action ID from the key press, then compare the blade socket and effect plane at contact in a wide view at 1×. A horizontal ring can look elliptical. Check it from the side and above before changing a shoulder. Hand the contact and recovery frames to [VFX](../../authoring-vfx/SKILL.md).

`attack` in `gestures.ts` selects recorded beats for one hand or shield, with Throw and Second Wind allowed in other stances. Counters can select riposte. Check weapon-specific fallback actions. Coordinate the free left hand in `mover.ts` and shield clearance timing in `grip.ts`. `strike.ts` applies cut-specific aim only for registered arcs. Compare guidance off and on if an elbow suddenly flips. Preserve captured reach and pole and release guidance after contact so the blade exits through the target. Test hit, miss, interruption and late start. Hit confirmation can extend a trail. Keep the action clock running. Gameplay, validation and damage belong to [combat](../../combat-and-progression/SKILL.md). For any SpacetimeDB implementation use [networking](../../spacetime-networking/SKILL.md) and inspect public BitCraft GitHub first.

### Diagnose a strike in motion

1. Fit the real grip, mesh and rear shaft. The practice stick extends 34.6 cm behind the fist. Mark the tip, ghost the target and draw a short trail. Inspect windup, contact and release on both bodies, stationary and out of a run. In `tests/fight.test.ts` the six guided attacks check the tip 20 ms before and after impact on low, mid and high targets. Both segments must exceed 7.5 cm and the turn between them stay under 0.85 rad. These bounds describe those reachable swings only.
2. Compare captured shoulder-to-wrist distance, elbow side and wrist angle against the live pose. In the `crossCut` drill the hit reaction at 0.64 s exposed a flipped elbow during windup and a collapsed arm on exit. Review 0.67 and 0.89 s against source frames 604 and 608. In `wideCut` check the nearly straight arm around frame 139. If a close target causes overshoot, inspect lean and step length before folding the arm. Aiming the tip correctly can still send the handle through the ribs.
3. Recheck every attached object after retiming. `grip.ts` uses action time for shield clearance. Test the rim against face and thigh, and the blade against the whole shield through the downswing, especially Knock and Clear the Room. Earlier fixes cleared the head while the blade could still cross the lower rim. For a planted turn measure knee direction relative to the foot through the entire pivot. Let the heel rotate around the ball before the knee twists.

## Add a sixth skill without losing the first five

When only the new solve is available, `skills/extract.py` cannot reproduce all old takes. It overwrites its two outputs on a complete run. For one locked shot use [stage_skill.py](../scripts/stage_skill.py) from the trusted checkout root with Python 3.12, NumPy and SciPy. Set `SKILL` to the directory containing this skill’s `SKILL.md` and `JOB` to the directory with `timeline.csv`, unchanged `tracks.json` and `solve.npz` from [the body pass](field-guide.md#run-the-body-pass-on-an-approved-gpu). Use a new output folder. The example assumes a 24 Hz shot with measured yaw 37° and pitch 16°. Replace the values and the take key with your own.

```sh
python3.12 -B "$SKILL/scripts/stage_skill.py" "$JOB" parry "$JOB/staged" \
  --shot 0 --view 37 16 --soft 0.9 0.35
```

The helper selects a continuous shot, groups the three hero tracks, fuses and smooths using `rush/extract.py`, then applies the fixed camera. It prints the new range and writes a **staged** pair and `mapping.csv`. Only use it after inspecting the actor, [correcting occlusions](capture.md#fuse-before-averaging) and checking camera angles. It cannot undo a moving camera or repair a wrong actor. Keep the job, exact command and original pair to reproduce the merge. Verify steps 1 and 2 before copying just the new pair into `tools/heroes/moves/skills/` in a disposable working copy.

1. Validate each existing range and the total byte count. Keep `fps: 24` and `joints: 22`. Resample a different rate on an explicit map first. Each row occupies 176 bytes. For the inspected 61,072-byte baseline the next start is 347. Compute it from the actual size and require exact divisibility.
2. Check the N new little-endian Int16 rows in the same 22-joint order and verify the entire old byte prefix. The helper extends `takes` with `{start: previousBytes / 176, last: N - 1, view: [yawDegrees, pitchDegrees]}` for the new key. Verify every old entry is unchanged. For future rebuilds reject duplicate keys or rebuild from the known original pair.
3. In that working copy add a block in `skills/index.mjs`. Pass the exact take key to `perform`, a strictly advancing frame-to-time map, contact, duration and both plant plans. Use **take_frame** from `mapping.csv` for maps, gaps, blade marks and plants. It starts at zero even after trims or speed ramps. Use **source_frame** for comparisons to the film. Start each plan with `spots(guard)` or the measured start pose. Positions use metres. Heading and heel tilt use radians. A pivot can use identical XZ with a changed heading. Specify `round.about` and `round.more` when a curved step needs extra revolutions.
4. Register the returned clip under a unique game name in `beats` using the existing `beat` helper. For this route `cue` indexes the output sample at about `round(contact × 60)`, `last = frames.length − 1`. Preserve the exact impact seconds. The older shots in the same file family use different cue conventions.
5. `fight/game.mjs` iterates the exported collection. The resulting `fight.json` defines the `Beat` key type in `clips.ts`. For an existing action update `singles` in `gestures.ts` and inspect the alternate stance selections. Adding a new gameplay action also requires the move’s clock, allowed stances, dispatch and authority through the combat owner. Test clean entry, a moving start and a late seek at contact. Confirm older clips remain unchanged after rebuilding.

For example, a take with frames 0–24, fixed feet, a contact at 10 and one second including recovery can use the following before the existing `beats` declaration. Replace the example marks with measured ones. The existing `G` contains the two guard spots.

```js
const parry = perform({
  take: 'parry', map: [[0, 0], [10, 0.4], [24, 1]], contact: 0.4, length: 1,
  feet: { Left: [[0, 24, G.Left]], Right: [[0, 24, G.Right]] },
})
```

Add `practiceParry: beat(parry, 24)` to the exported collection. This uses the measured wrist. Add `blade` only after checking the grip. Without a matching gameplay selection the clip stays available for inspection only.

## Rebuild only the affected pack

For a **base locomotion** change with the required external FBX inventory, run `node --experimental-strip-types tools/heroes/moves/build.mjs`.

For a **skill or fight** change on a fresh checkout, reconstruct the fight studies from preserved body channels, check their Three.js round trip and build the game pack. Run each step only after the previous one succeeds.

```sh
d=tools/heroes/moves/fight
node --experimental-strip-types "$d/build.mjs" &&
  node --experimental-strip-types "$d/verify.mjs" &&
  node --experimental-strip-types "$d/game.mjs"
```

If only a skill changed and `output/fight/{catalog.json,moves.json,moves.bin}` are current, the last command with `d` set suffices. `output/fight/moves.*` is an inspection pack and would break the base loader if copied over gameplay. The optional `review.mjs` embeds 586 numbered reference JPEGs in the historical viewer alongside body and game assets. Build that view only from approved local originals using the frame extraction in `fight/README.md`. The practice donor lookup in `spar.mjs` rounds clip time at 24 Hz for the original cuts. It cannot synchronize the 30 Hz rush footage or a retimed skill by itself. Supply the correct film and frame map for each. Keep the viewer private to the authorized review.

### Binary and loader checks

`src/art/people/hero/` holds independent `moves.bin` + `moves.json` and `fight.bin` + `fight.json` pairs. A row has 52 × 4 signed Int16 XYZW components ×32767 then hip X, clearance, hip Z ×8192 in hip heights and one padding word. That is 424 bytes. Compare byte length to `rows × 424` and all ranges to the same pair. The inspected base had 3,404 rows across 55 clips and the fight pack 741 rows across 17. Use the actual JSON as authority. Check unaffected row slices by name and verify each changed pair together.

`clips.ts::openMoves` offsets the optional fight starts by base rows. `fit` applies collar compensation and rest frames per body once. For each joint it computes `inverse(parentFrame) × storedLocal × jointFrame` and normalizes. Convert hip heights to metres, subtract the fitted floor or use immersion for water. `sample` wraps loops across all rows, clamps actions to count minus one and mixes shortest-arc normalized turns in caller-owned arrays. Reuse fitted libraries and pose buffers. Keep loading, fitting and GPU uploads outside play.

## Verification

Choose the checks for the changed path.

```sh
node --experimental-strip-types --test tests/moves.test.ts tests/steps.test.ts tests/dash.test.ts
node --experimental-strip-types --test tests/fight.test.ts tests/player.test.ts tests/throw.test.ts
```

- The transition test samples both rigs at 30, 60 and 120 Hz, crossing 6.5 → 4.2 → 2.45 → 4.2 → 6.5 → sprint → 8.5 → 6.5 m/s. While `sole.free < 0.01`, maximum displacement from the planted toe anchor should stay below 1 mm, with repeated contacts on each foot and indoor spread below 18 cm. Also inspect stop, reverse, diagonal and stairs. A locking test alone can miss a foot that never comes down.
- For a braking complaint also repeat the transition at 24 starting phases on the **new** pack. Compare direct run → walk, sprint → run and the indoor transition separately. A single scripted run can miss the bad plant. Record worst slip and failed phases, including unlocked or missing contacts. A pass on the fixed test sequence cannot certify every phase.
- For visual review deliver an actual side-by-side video, dressed result on the left and donor on the right unless specified otherwise. Match camera pitch, yaw, focal length, scale, floor and action time per frame. Play the same complete sequence at real speed first, then a clearly marked quarter speed. For retimed actions label the mapping and also show true game timing. Inspect raw skeleton and fitted rig separately, then check alternate views of hands, feet, clothing and grip. If the review script failed, regenerate into an empty location and verify frame count and new outputs before sharing.
- For extreme poses, run `node --experimental-strip-types tools/heroes/wardrobe/poses.mjs "$OUT_DIR"` followed by `python3.12 tools/heroes/wardrobe/check.py "$BODIES_DIR" "$OUT_DIR"` using a prepared body and wardrobe work directory. The second command needs matching garment inputs there. Compare the approved motions alone against the expanded set to identify new intersections. See [garments](../../fitting-garments/SKILL.md).
- For runtime changes, play a fight and movement transition when authorized. Repeat the combo, interrupt recovery by stepping, cancel into a dash and use the intended skill. Verify the transitions with the input bindings and approved clips together. Check contact from both sides, recoil without clock pause, weapon with shield, remote late seek and visible cooldown recovery. Compare warm renderer programs and frame distribution to a matched baseline. An offline GLB verification only checks export consistency. Report any unavailable live evidence separately.
