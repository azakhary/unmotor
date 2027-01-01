# From animal motion to the game

[Choose the owner](#choose-the-owner) · [Source contract](#source-contract) · [Time, travel and contacts](#time-travel-and-contacts) · [Small animals and other anatomies](#small-animals-and-other-anatomies)

Use [capture](capture.md) for the offline pipeline and the [field guide](field-guide.md) for worked examples. Checkout paths here are relative to the game root. The contracts are specific to this implementation. On a port, inspect the same interfaces before reusing dimensions or orientation corrections.

## Choose the owner

| Request | Read first |
|---|---|
| New rideable animal, gait, rider offset | `docs/horse.md`, `src/transport/horse/{model,motion,rig}.ts`, `src/transport/streetArt.ts`, `src/player/Avatar.ts`, `src/mount/rider.ts` |
| Change acceleration, home, borrowing, steering or collision | [Building transport](../../building-transport/SKILL.md). For SpacetimeDB work follow [networking](../../spacetime-networking/SKILL.md) and inspect public BitCraft GitHub first. |
| Combat animal or fish | `src/creatures/index.ts`, `motion.ts`, `gait.ts`, `beasts.ts`, `swim.ts` and `rig.ts` in that folder |
| Ambient wildlife, spiders, waders | `src/critters/{puppet,poses,models,minds,swarm}.ts` |
| Local encounter model or boss | `src/creatures/guests.ts` and [the guest pack path](#creatures-with-gameplay-state) |
| Large walker on a fixed route | `docs/castle.md` and [the footprint solver](#large-walkers) |
| One landmark creature | Read [place streaming](../../streaming-places/SKILL.md) first. Keep its assets and logic reachable through the owning place. The historical mantle code below is an animation reference. |

## Source contract

`assets/raw/horse/source.glb` is the editable input for `tools/horse/bake.mjs`. A file opening in a model viewer is insufficient proof of compatibility. The baker directly slices GLB chunks and assumes a narrow layout. For an unrelated rig, normalize it offline or extend the reader with explicit validation.

- One skin, parents before children, root at index zero. The 27 named bones match [the clay rig](capture.md#clay-actor). Rest local rotations are identity, with joint head offsets for translations. Inverse binds encode negative rest heads as pure translations. Mesh coordinates inside the buffers have X ahead and Z up. The GLB scene wrapper turns the asset to Y up. The baker reads the raw buffer and uses `(x,y,z) → (-y,z,-x)` on positions, normals and quaternion vector parts, retaining W. A vehicle therefore faces −Z. Applying the scene wrapper first causes a second conversion.
- Body, hair, blanket and tack each supply a first primitive with its own indices into **the same** vertex table. Use non-interleaved tightly packed accessors at the start of their buffer views. The reader supports Float32, Uint16 and Uint32. Write position, normal, UV, linear RGB, four joint indices and normalized weights. Embed the coat in the first image buffer view. Do not assume each mesh’s local index zero refers to the same point in a generic export.
- Every animation has a translation track on the root and XYZW local rotations on every joint. Sample evenly on a shared time grid, around 30 Hz. Preserve exact seconds, e.g. `n/60` for a cyclic 60 Hz solve and `(n−1)/60` for a one-shot. Interpolate between samples along the short arc. Include the repeated first key at the GLB loop endpoint. Bake it out later. Preserve cyclic bob and sway, center horizontal offsets and leave long-range displacement to the controller.
- Set animation `extras.loop` and `extras.metres_per_second` for gait loops. Zero stride means time-driven. One-shot travel can be archived in `travel_metres` but the player does not consume it. If a new cue needs displacement, design its authoritative motion separately.

### Rebuild

With Node 22.18+, installed checkout dependencies and `cwebp` available, run the following from the root after preserving the old source and both packed files. The bake writes the binary before the texture conversion, so a failed process can leave a mixed pair.

```sh
node tools/horse/bake.mjs
node --experimental-strip-types --test tests/horse.test.ts
```

The two outputs are `src/art/horse/horse.bin` and `src/art/horse/coat.webp`. Check the baked header before loading. Format in byte order:

1. Little-endian u32 padded JSON byte count, then JSON padded with spaces to 4-byte alignment. Metadata includes names, parents, rest heads, scale, vertex count, LOD index ranges and ordered clip descriptors.
2. Shared vertices, 28 bytes each. Int16 XYZ ×12000 at 0, signed normal ×127 at 8, u16 UV at 12, square-root encoded color bytes at 16, joint IDs at 20 and four weights at 24 summing to 255. Check quantization range when changing animal size.
3. For each clip, each key contains three Int16 root values at position scale then four Int16 components per joint ×32767. Then a single u16 index buffer. Confirm `4 + headerBytes + 28V + Σ frames(6 + 8B) + 2Σ levelIndexCounts` equals file size. `unpack` uses draw ranges in indices.
4. Meshoptimizer targets about 14k, 3.6k and 900 triangles using normal, UV and color error. The inspected pack has 9,871 vertices and 13,977 / 3,569 / 869 triangles. Recheck thin parts moving at both switches. Coat uses WebP quality 84, sRGB, no Y flip.

### Measure the packed result without a rebake

Set `ANIMALS` to this skill directory. The [hoof report](../scripts/hoof_report.py) needs only Python 3.12 and the packed binary. It reconstructs joint positions from the quantized keys, validates the skin and LOD ranges and tests stance on a flat plane. From the game root run

```sh
python3 "$ANIMALS/scripts/hoof_report.py" src/art/horse/horse.bin
```

Compare `stride_mps` with `sole_mps`. The first is distance per cycle divided by duration. The second is the upper median backward speed of the sole proxy in local Z. Count only adjacent keys with **both** heights under 35 mm, including the wrap. A stance sample should cancel the animal’s forward travel. `p95_abs_slip_mps` measures the 95th percentile of absolute differences for those samples. Missing contact pairs produce null, which means the check has no evidence. Replace the four joint names, sole offset, axis and threshold before adapting the diagnostic to another animal.

Check `by_hoof` before drawing a conclusion from the aggregate. Each entry gives the number of pairs, lowest Y, largest planar residual `hypot(ΔZ/dt − speed, ΔX/dt)` and its starting key, zero-based. The next key wraps to zero at the seam. Compare those frames over stripes. The height threshold can include a hoof already lifting, and the packed test excludes interpolation, blending and terrain.

The example pack has 13 clips. Walk yielded 79 pairs, 1.310 m/s expected and 1.307 observed. Run yielded only four, 8.819 expected and 8.611 observed. Both run and gallop returned **zero pairs for the left hind hoof**. Canter had close medians but a 2.447 m/s 95th-percentile longitudinal residual across 28 pairs. Start at keys 15 → 0 for the left hind and right fore.

Use [hoof playback](../scripts/hoof_playback.mjs) from the same root with Node 22.18+ and checkout dependencies installed. It calls the actual `unpack` and `createMotion` offline at the speeds and 120 Hz cadence of `tests/horse.test.ts`. It retains each foot’s results before pooling them. The test uses 30 mm for the height threshold.

```sh
node --experimental-strip-types "$ANIMALS/scripts/hoof_playback.mjs"
```

At 11 m/s the example run passed the pooled median check at 0.622 m/s. For `hhoofL` alone the median absolute longitudinal residual was 6.715 m/s across 24 pairs. Its `max_drift_m`, the largest horizontal displacement from the start of a continuous low interval after adding forward travel, was 0.225 m. Inspect that hoof over stripes around 13–22% of the cycle. Compare the sole proxy with the actual skinned toe as it rolls off. The proxy can dip below the floor or stay low during lift. Verify the source gallop before adjusting the derived run.

## Time, travel and contacts

Inspect the binary’s actual stride before adjusting speed. The original GLB has 16 takes. Four gaits feed five packed cycles, with a longer gallop derived offline. Eight rest actions are packed at roughly 15 Hz. Stop, jump, rear and fall are source-only. Extending playback requires changing the bake list, `CLIPS` union in `model.ts`, transition choice, support/exit rules and tests. A new name in the GLB cannot activate a gameplay action by itself.

| Packed gait | Seconds | Metres per cycle | Frames | Enter above m/s |
|---|---:|---:|---:|---:|
| walk | 1.0833 | 1.4192 | 33 | still threshold 0.12 |
| trot | 0.85 | 1.972 | 26 | 1.9 |
| canter | 0.5333 | 1.808 | 16 | 3 |
| gallop | 0.5667 | 3.57 | 17 | 4.9 |
| run | 0.5667 | 4.998 | 17 | 7.8 |

`begin` rotates each cycle to the left hind sole’s minimum Z relative to root. Align a new gait to that same event. `stretch` measures each proximal leg’s sagittal angle to its sole, scales excursion from the mean by 1.4 for the fast run, conjugates the correction into parent space and lowers the body by a nine-sample triangular smoothing of the change in lowest sole. The stride also scales by 1.4. Verify actual contact after changing any of those parameters.

`createMotion.update` takes delta seconds, driven state, signed speed, steer and angular speed. Advance a **shared phase** by signed distance divided by the selected stride. Turning near a stand adds `0.8 × |spin| × max(0,1−|speed|/2)` for stepping. Downshift at 86% of the rising thresholds. Blend over 0.24 s. Interpolate with sign-correct quaternion weights within each clip and again across clips, then normalize. Loops wrap with frame count, one-shots clamp with count minus one. Keep the old idle moving while it fades.

Idle, idle_low, head_toss, paw and neigh add variety. Chain graze_down → graze → graze_up. When mounted, exit grazing and favor calm actions. The donor stood about 13° askew. Measure mean root × spine yaw in idle and remove it about the hips in proportion to standing weight. A constant correction on moving gaits will bend the travel direction. Steer gradually through neck and head and counterturn the tail.

### Saddle and rendering

`createStable` shares the three geometries, coat and illustrated material. Each horse owns its detached skeleton. `move` must keep running for required rider sockets even if drawing is skipped. `draw` sets bone world matrices in the horse frame and carries the mesh through the vehicle matrix. Use the same geometry for ink and body. Switch at 18 and 55 m, suppress ink after 45 m. Warm the skinned material and outline by drawing through the loading rehearsal. Dispose individual skeletons separately from shared geometry, coat and material.

Compute `saddle.at = posedSpine + spineRotation × (seatRest − restSpine)` with rest seat (0, 1.48, 0.02). Pass the full spine quaternion and damped acceleration through `Steering.saddle`. In `astride` put the hips, rein targets, leg targets, hints and foot orientation in this same moving frame. Ease upper-body pitch with speed and acceleration and counter part of the back roll. Example feet sit ±0.43 m across, about 0.62 m below the saddle, with knees tipped outward and ahead. Check the actual widest barrel and shorten stirrups or open thighs as needed. A rider centred in one still can still put a knee through the turning animal.

For a crooked seat, first measure the spine forward vector and lateral offset over a mounted idle. Correct consistent yaw in the standing clip before changing the legs. Trace `putHorse` → `horse.move` → `driverFrames` keyed by home ID → `Avatar.street` → `astride`. The chassis supplies slope, bank and yaw once. Rotate and translate saddle-local points, rotate directions only. The personal trike in `src/mount/saddle.ts` is a different vehicle. A fixed seat plus a vertical bob misses the horse’s roll and yaw.

Use the horse’s actual speed and spin to drive the feet. Keep the camera-relative request in `reins.ts`. At rest orbit the camera without moving the horse, then check W into the view, S toward the camera and A/D across it from several starting headings. Turn sharply at speed and step out of a confined space. The current game uses Shift and C to move up and down a pace. These controls are local design choices. For a named reference, compare its documented steering and gait behaviour with the implemented controls before claiming a match.

### Prove the result

- Decode the packed file. At 120 Hz for four seconds per pace, ignore the first second. For each consecutive sole pair below 3 cm, measure `abs(ΔlocalZ/dt − speed)`. The existing sole proxy is `(0, 0.02−restHeadY, 0)` rotated by the hoof and translated by its posed head. `tests/horse.test.ts` requires more than ten samples and median error below `0.08 × speed + 0.05` m/s at 1.3, 2.4, 3.6, 6.2 and 11 m/s. This checks straight travel. Also look for lateral slip, worst stance drift, seam position and transition spikes.
- Check both bodies at rest, trot and maximum speed. Transform feet back by inverse saddle rotation after subtracting saddle position. Symmetry errors should stay under 2 cm, knees and feet outside about 27 and 33 cm on their respective sides, hands forward. Look from front and rear while steering and braking.
- If controls change, check `tests/riding-horse.test.ts` and the Rust course with the transport owner. Regenerate the fixture only for an intentional change. Use authorized local play to inspect starting, grazing, remount, a fast curve, stop, dismount and combat. Compare loading and renderer program count at matching views, isolate place loads from mount activity and inspect frame times. See [performance](../../profiling-performance/SKILL.md).
- When integration is requested, check the requested [local game](../../working-locally/SKILL.md) with its actual map and matching server data. Look for the single borrowable horse at its home, ride and return it. Report a stage render, offline play and a multiplayer claim test separately. A working alternate test port cannot establish what the player sees in their running game.

## Small animals and other anatomies

### Creatures with gameplay state

Choose the pack before sculpting. For an early encounter pass where animation polish is explicitly deferred, reuse a compatible motion, check scale and impact timing, and flag remaining contact issues. Save custom performance capture for a requested refinement.

- Shared species use `tools/creatures/{shapes,beasts,fish}.mjs`. `node tools/queue.mjs cpu -- node tools/creatures/bake.mjs fox` forces a fox rebuild, using cached entries for unchanged shapes and rewriting the combined `src/art/creatures/creatures.bin`. Rebuild only for model or pivot changes. In `src/creatures/coats.ts` resolve a stable coat per actor. Keep variants on shared materials. Change geometry for thinness, bristles or broken tusks. Keep foot markers ordered front left, front right, hind left, hind right.
- For a species unique to one place, use [place streaming](../../streaming-places/SKILL.md) and `src/creatures/guests.ts`. A dotted **model** such as `reed.toad` needs a registered host. A dotted **shape** such as `dog.brown` can still be a common coat of model `dog`. See `tools/creatures/reed.mjs` for `recipes` and `out`. Confirm the recipe file exists before passing `reed` to the baker, since an unknown first argument can trigger a common pack rewrite. Indices are local to each shape. The 65,535 vertex limit applies per shape.
- Load that pack through the place. Follow `src/kit/regions/reed/marsh/{guests,foes}.ts` for a bounded flock, a compatible motion or custom `act`, `stride` and `fall`, and the same model IDs in the bestiary. Rehearse every shape before calling `invite` on first update. On unload, call the returned function before disposing the flock. Check exit and re-entry. A missing host silently skips the creature in `src/creatures/index.ts`.

In `src/creatures/index.ts` advance phase by `metres / (size × unitSizeStride)`. Use smooth channels for speed, alert, graze, attack and reaction. In `gait.ts` measure stance travel from leg length times 0.9–1.4. Blend nominal support fraction 0.64 → 0.47 → 0.32 and choose stride as the larger of travel divided by this fraction and speed divided by the species’ maximum cycles per second. Actual duty equals travel divided by stride.

1. Set landing offsets in cycles. Walk uses [0.25, 0.75, 0, 0.5], trot [0.5, 1, 0, 0.5]. Use species-specific leading pairs at gallop. The fox switches sides, the ram leads both ends on the same side, the sheep bounds.
2. `carry` moves trunk, chest and head. Add characteristic action in `motion.ts` or `beasts.ts`. For a fox, sniff with head and chest, gather for a pounce and carry the flick into a delayed tail tip. Keep windup, impact and recovery distinct.
3. Set `feet` last. At local phase u in stance, sweep `travel/2 − u × stride`. After lift-off use swing fraction w, `−travel/2 × cos(πw)` forward and `stepHeight × sin(π w^0.8)` up. Include body advance in phase and blend leap targets before planting. Recheck actual contact under acceleration.
4. Use custom timing when anatomy warrants it. A rabbit loads for about 30% then pitches and lifts through flight. A pike or eel uses a traveling bend and `beatOf` in `swim.ts`. Remove ground constraints while swimming. `flock.ts` packs poses into a shared texture and skips posing when neither visible nor shadow-relevant. Keep that cost bounded.

**Check the hit at game size.** Use the server’s `impactAt` for the strike. The windup loads the hind legs, the pose reaches contact as `c.bite` crosses zero and recovery transfers weight back. Frames can skip the exact zero. Follow `thrust` in `beasts.ts` to account for target gap, body size and muzzle reach before applying the advance. Test near and far targets. A convincing unit-size charge can overshoot the player on a large animal. Check the nose clears the ground and the defeated body settles onto it.

**Review the actual poses.** In an authorized local Vite session open `/tools/creatures/stage.html`, wait for `window.stage`, then run `window.picture('strip-dog.brown')` in the page console. Use `lineup`, `faces`, `far`, `lake` and `marsh` to check silhouettes, faces, surface depth and attack timing. See `tools/creatures/pictures.js` for the sampled events. Reframe cropped strips. If fins, eyes or a tail disappear on a large swimmer, compare both detail levels and inspect the `large` distance divisor in `flock.put` before remodelling. The picture stage cannot verify a real hit, a draw budget or a server-side encounter. For palette changes check `tests/crowd-uploads.test.ts`.

### Ambient wildlife

Use `src/critters/puppet.ts` when a creature’s limb count and knee solve belong to ambient wildlife. Register pivots, upper/lower IDs, attachments, rest hip/knee/foot and walk/run offsets. `LEG = -2` marks foot-driven chains. In `poses.ts` drive `Life` from distance, turn, move, graze and act channels. Inspect `spider.ts` for hanging and `waders.ts` for shore species. Preserve reused arrays and the per-place population rules. Run `node --experimental-strip-types --test tests/critters.test.ts` for palette fit, planted feet, habitat and cost outside the habitat.

### Large walkers

For an animal-like structure on a known path, lock the number of supports and their attachment points across views before building the rig. The walking castle has two organic hen legs with small mechanical details. Bake footprints and slope with the route, then evaluate the pose from the shared clock. See `tools/strider/route.mjs`, `src/strider/{frame,course,gait}.ts` and `tests/strider.test.ts`. Hold the pad and toes in world space through stance, shift the body over support, peel the heel, curl and reopen the toes before landing. Solve the knee and hock with a consistent hinge direction and attach mechanical parts to the resulting joints. Check reach, planted toe drift and the last-to-first step on a slope. Keep the approved limb design when revising the body above it.

### Flexible arms

For a [motion study](../../generating-references/SKILL.md), isolate the approved creature in a fixed view. Mark rejected takes and exclude them from the artist’s packet. Verify any replacement by its actual frames. When commissioning the hero motion, pass the chosen clip, timed frames, dimensions and attachment limits at the requested effort. Keep the full assembly for review.

For an octopus-like silhouette, see `tools/goon/monument/bake.mjs`, functions `rigLimb`, `poseLinks`, `buildKeys`, `composeTargets`, `simulate` and `audit`. Define an arc-length centreline and transport a frame whose X follows the chord and Y faces the cups. Convert reference poses to local curvature, sideways bend and torsion. Use periodic monotone tangents, distinct delays per arm, a smaller traveling ripple and muscle targets. Run two cycles and retain the second. Resolve inter-arm, trunk and pedestal clearance while restoring chord lengths. Audit the decoded skinned vertices at both LODs across every frame. Compare arm-tip velocity, travel and cross-arm synchronization to avoid eight identical waves. This example uses authored dynamics. It provides no evidence of eight independently measured 3D tracks from one film.

Tip movement alone can pass while the whole creature looks rigid. Mark when one arm coils tightly, turns its cups toward the camera, holds and peels open. If the donor is too symmetric, use those gestures individually. Vary the lead arm, curl direction, depth and release timing. Compare `actingReport` turn ranges, bend, peak speed and tip travel after clearance. Check whether opposing arms reach their extremes together. Show a close loop where the cup relief and wet highlights turn with the skin, then a wider orbit covering hidden arms and the full silhouette.

`src/kit/regions/goon/monument/mantle.ts` decodes baked transforms. Its caller reduces update cadence at distance and switches to the actual sculpture’s static pose. Keep the silhouette, loop phase and contact surfaces coherent when detail changes.

For a moving pair above the mantle, [measure its full sweep before fitting the support](../../modeling-scenery/references/field-guide.md#fit-a-support-to-a-finished-motion). A tall collar can hide the joint and spoil the outline. When lowering is requested, move the intact pair together and fit a low web between arm roots. Preserve relative transforms and contact deformation down to the join. Check cover at both levels and from the walking path, front and rear. Show the parts moving together with lights and distortion enabled. A separately frozen diagnostic can hide intersections and unwanted screen warping.
