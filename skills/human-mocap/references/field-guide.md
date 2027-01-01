# Human capture in practice

“RGB to XYZ” here means estimating a body from ordinary color footage. A single camera gives uncertain depth. Keep the original pixels, the estimated 3D pose, the corrected game pose and the final skinned character separately inspectable. The preparation, reduction and staging helpers here target GEM-X **body pose-video** output. A Native77 temporal solve uses a different container and adds motion prediction and postprocessing. See [body capture](capture.md) and [temporal capture](lab.md) for the two routes. Continue to the [gameplay workflow](workflow.md) for final retargeting.

- [Untangle timing before capture](#untangle-timing-before-capture)
- [Prepare a new take](#prepare-a-new-take)
- [Run the body pass on an approved GPU](#run-the-body-pass-on-an-approved-gpu)
- [Recover a running camera and three attacks](#recover-a-running-camera-and-three-attacks)
- [Make original skill footage](#make-original-skill-footage)
- [Partial views and recorded contact](#partial-views-and-recorded-contact)
- [Diagnose a broken pose](#diagnose-a-broken-pose)

## Untangle timing before capture

**Uneven screen recording.** In a run and fight pair the recorder delivered roughly 60 Hz with jitter while the actor moved at 30 Hz. Read per-frame presentation timestamps and decode grayscale proxies with passthrough timing. Trim persistent window chrome. In this case a 458 px wide proxy and mean absolute difference above 0.6 on 8-bit pixels against the **last retained** frame separated most duplicates. Use the distribution in your own footage. Verify near-still guards and slow breathing, where a threshold can silently erase genuine motion.

Fit a 30 Hz clock to a moving stretch. With `t0` the first reliable timestamp, estimate phase as the median of `t - round((t - t0) * 30) / 30`. Inspect the increments of `round((t - phase) * 30)`. Repeated indices, gaps and motion across a pause need review. Keep a clock-index → original frame and timestamp table. The two takes yielded 530 and 361 images. A short hitch near the beginning of the fight was outside the attacks. If it covered a contact, flag that contact as inferred. Preserve true holds when rebuilding a constant-rate track.

**Coverage example.** The historical rush job sent only normalized frames 18–526 of the run (509) and 19–360 of the fight (342). The leading player overlay obscured the actor. `rush/extract.py` then kept only 34–128, 340–400, 242–274 and 116–172 respectively for slow, fast, dash and strikes. The resulting 246 rows span selected moves. Neither these rows nor the two submitted ranges cover both complete recordings. On another job update `FIRST`, `KEEP`, `SWING`, wrist marks and camera keys together. A solve starting at frame zero breaks the old offsets.

**Authored slow motion.** A separate fight reel had 721 frames with uniform 24 Hz timestamps. The slowdowns were in the pictures. Compare motion of the actor, opponent and background using forward/backward optical flow, and inspect the poses either side. In the clearest hold, the 85th percentile of tracked motion at 480×270 fell from about 14 to 1.47 px per frame. The edit kept frames 487, 492, 497, 502 and 507 from that interval. That is four intervals over twenty original intervals, a 5× speedup. The flow ratio alone would have overcorrected the action.

The full case in `tools/heroes/moves/fight/prepare.py` uses nine ramps and three shots, retaining 586 frames. It excludes a repeated exchange and a roll already in the library. Only track other actors through requested reactions. Keep combined sequences alongside the isolated actions. A cut with three impact marks requires a richer review record than one gameplay hit.

## Prepare a new take

Run [prepare_take.py](../scripts/prepare_take.py) from this skill directory using Python 3. The plan-only route needs no video tools. The render route needs FFmpeg with libx264 and ffprobe. Use an empty scratch location for output. The script creates a new directory and refuses existing ones.

```sh
work=$(mktemp -d)
python3 scripts/prepare_take.py assets/take.json "$work/plan"
ffmpeg -v error -f lavfi -i testsrc2=size=640x360:rate=24 -frames:v 48 \
  -threads 1 -c:v libx264 "$work/test.mp4"
python3 scripts/prepare_take.py assets/take.json "$work/sample" --source "$work/test.mp4"
```

This smoke test uses a pattern with **no person**. It tests timing and box export only. The [starter marks](../assets/take.json) keep frames 0–23 and 28–47. The ramp from 6 to 14 keeps 6, 8, 10, 12 and 14. Expect 40 output frames, 138 hypotheses and 1.667 s. In `timeline.csv`, input 9 must point to source 12. Input 20 starts shot 1 at source 28. In `tracks.json`, input 9 has six instances including the lead box `[229,184,235]` and the recoil actor. The three views of each person are alternate crops of that person.

For real work copy the JSON into scratch, replace every measurement, run the plan and then render to another new directory. For an uncut solve pass `--full` to both commands. The starter intentionally fails this check at source frame 7. To exercise full coverage with that same pattern, remove `ramps`, start the second shot at 24 and add a hero mark at 24. Expect 48 frames and 165 hypotheses. Mark that extra box from observation on real footage.

Use even-sized, upright constant-rate video with an integer fps. The script checks frame count, dimensions and advertised rates. Inspect timestamps separately. Preserve a source hash with the marks and join the timeline to any earlier screen-recording map.

| Input | How to measure |
|---|---|
| `size`, `frames`, `fps` | Decoded width and height, count and actual fps after cadence repair |
| `intrinsics` | Pixel camera matrix in the marked image. Subtract crop origin from the principal point and scale both the focal lengths and principal point on resize. |
| `range` | Ordered inclusive first and last frame for this shot, zero-based |
| `ramps` | Optional list of `[first,last,outputIntervals]`. Use only inside a kept shot. Preserve both endpoints. |
| `tracks` | Map actor ID to increasing `[frame,centerX,centerY,squareSide]` marks in full pixels. Hero must span the shot. Secondary tracks exist only between their own endpoints. |
| `scales` | Optional top-level `[1,0.87,1.13]` for normal, tight and wide. The skill clips used `[1,0.88,1.15]`. |

For a 1280×720 skill reference the original marks used 384 px wide thumbnails. Multiply each coordinate by 1280/384. Measure crown and sole, set center Y to their midpoint and choose a side of 1.22 times their vertical separation. Inspect the resulting strips enlarged at the wrist, heel and apex of every jump. Expand and shift a box for an overhead strike, even if the automatic detector found the torso. Add marks through rapid changes. The jump in `tools/heroes/moves/capture/track.py` needs marks nearly every frame. Recheck the lead's identity at crossings.

## Run the body pass on an approved GPU

For a RunPod request, keep compute on the approved host. Prepare material and review choices before renting. Record the accelerator, price, cap, stop time, storage and job owner. Check that the instance actually started and has usable access. Validate CUDA, free space, model files and the environment in the same shell that will run inference. Start with a short representative clip if the setup changed. A detached job needs a distinct log and a check that frames are progressing. Avoid concurrent solves until you know the measured memory headroom.

Transfer the verified `corrected.mp4`, `tracks.json`, timeline and [reduce_pose.py](../scripts/reduce_pose.py) into a fresh job directory. Use a prepared GEM-X environment with NumPy and PyTorch, the matching SOMA files and body checkpoint. Set `MODELS` and the actual integer `FPS` for the corrected video. Run there only with authorization.

```sh
gem-infer pose-video --input corrected.mp4 --task body --soma-assets "$MODELS/soma" \
  --release body --checkpoint "$MODELS/weights/body_s240000.ckpt" \
  --boxes tracks.json --device cuda --output take.pt
python3 reduce_pose.py take.pt tracks.json solve.npz --fps "$FPS"
```

The reducer expects the tensor format produced by the body job. It records `fps` and `tracks_sha256` in the NPZ. Keep the original manifest bytes with this solve. It checks frame count, fps, ordered identities, shape, proper rotations and finite values and writes a new NPZ. Keep the strict loading mode and use only trusted checkpoints. For each hypothesis the arrays hold `frames`, `actors`, `local[77,3,3]` in parent-relative coordinates including root orientation, `points` in image pixels and `xyz[77,3]` in camera space. The reference fight solve contains 1,980 hypotheses for 660 actor-frames. Divide by three crops, then separate roles.

Overlay the model's own `points` before applying camera math. If these marks match but your FK projection drifts, review transform order, crop conversion and focal length. Verify output hashes after transfer. Stop the temporary compute within its cap, confirm the resulting state and handle retained storage or termination within the authorization given. Archive the motion, configuration and mapping outside the runtime bundle.

The checkout's `fight/prepare.py`, `fight/reduce.py` and `capture/export.py` under `tools/heroes/moves/` encode specific source checks. Keep them intact. For one fixed-camera 24 Hz shot continue with [staging one new skill](workflow.md#add-a-sixth-skill-without-losing-the-first-five). For other takes adapt the matching extraction path in scratch, starting from these NPZ fields. Derive shot-specific camera estimates and cuts. The new helper does not create the `.cam.npy` files used by the moving-camera extractor.

## Recover a running camera and three attacks

1. **Separate camera rotation.** Mask the actor, HUD, glow and moving objects. Track background corners forward and backward over two- and three-frame gaps. In the 1834×1174 example the focal length was about 1250 px, center (917,587). The working test used a 31 px Lucas–Kanade window and robust essential matrix fit with a 0.8 px threshold. For small steps choose the smaller plausible rotation from the decomposition. Divide each rotation vector by its gap and compare accumulated orientation from both estimates before averaging. They agreed within about 1° in the example. Pure rotation, weak parallax or a nearly empty background can make this fit unstable. Use the known camera or a rotation-only fit when appropriate.
2. **Remove roll bias.** The camera was known to stay level. Its right axes over a sufficiently broad turn should span a horizontal plane. Use the least eigenvector of their summed outer products for up, choose the positive Y sign and rotate onto +Y. Check the residual and skip the correction if already aligned. A static camera provides too little variation for this method. `rush/extract.py` checks roll RMS below 0.6° for this recording. Use the known first pose and target projection for a locked camera.
3. **Repair short occlusions.** In `rush/extract.py`, fuse three hypotheses per limb, align quaternion signs and normalize after filtering. For a weapon hidden by glow, mark the visible wrist and blade separately. In the example a wrist more than 48 px from its mark caused that arm's local rotations to be interpolated between reliable neighbours. Cast a ray through the wrist mark, intersect it with a sphere at the shoulder with radius equal to the captured reach, capped at 98.5% of arm length. Pick the depth closest to the solved wrist. Use the captured elbow as a bend guide.
4. **Keep the run's character.** Align the slow cycle by forward reaches of the same foot at 43, 63, 83, 103 and 123. Fast cycle marks are 349, 363, 376.6 and 391. Average corresponding phases. In `rush/index.mjs` the mirrored opposite side contributes 40% half a cycle away. Preserve the observed leg swing with `keep: 1`. The earlier regularized arc raised the knee too high. Check the recorded dash from 249–265 into the first fast stride. Retain the brief load, then keep forward speed through the handoff.
5. **Separate source and game clocks.** The rush strikes use frames 119–131, 130–144 and 144–166. The contact cues are 124, 135.2 and 151. A fractional cue interpolates between sampled poses. Compare the exact interpolated frame to the elapsed game time. Refer combat scheduling to [combat and progression](../../combat-and-progression/SKILL.md). Before any SpacetimeDB implementation follow [networking](../../spacetime-networking/SKILL.md), including inspecting the public BitCraft GitHub implementation first.

## Make original skill footage

When the goal is new action design, generate the reference **before** pose extraction. Keep supplied footage intact if the task is to recover that specific performance. The skill prototypes used Muse 2 through Higgsfield, `muse_video_2_0`, 16:9, 4 s for early trials and 5 s for later takes. The later references provided 120 frames at 24 Hz. Check current capabilities and permissions before sending images or spending credits. See [generating references](../../generating-references/SKILL.md).

Start from a clean frame of the original game actor standing in a known pose. Leave visible ground on both sides and a practice target at a known position. Restrict other images to material references. Supplying a previous hit as a style guide caused the model to insert the old hit directly. For several actions vary the anticipation, weight shift, path and finish as well as the effect material. Test the set in silhouette. A recolored flash can hide five identical swings. Reject orbiting cameras, extra spins and frozen recoveries when the requested move needs one clean pass back to guard. Review the requested variants before subsequent attempts or integration where review is staged.

If the clip feels slow, make a separate labeled preview at the proposed pace. One review used 1.8×. Keep the native footage and transfer the approved contacts from original frame numbers once. Applying 1.8× again to the accelerated export would produce 3.24× playback. Check the actual game clock at 1×.

**Wide Swing sample prompt for the original body donor**

The paper effect below belongs to the earlier motion reference. In `tools/heroes/moves/skills/index.mjs` the body take has contact at 0.42 s and length 1.6 s. The current gold `skill-sunwheel` effect follows the gameplay action in `src/player/gestures.ts`, with contact at 0.36 s and length 1.2 s. Compare the same event at each clock and follow [authoring VFX](../../authoring-vfx/SKILL.md) for the active effect.

> Use Image 1 for the starting pose, actor, target, lighting and exact camera. One continuous, silent gameplay shot with both feet and the practice target visible. The swordsman gathers the blade behind his shoulder, shifts weight through a step, makes one decisive flat cut at waist height and holds the long follow-through before returning to guard. Finish in about one and a half seconds and remain ready. A narrow blue stroke opens into torn white paper at contact. Image 2 guides only the paper texture. Keep the camera fixed and the hand and blade readable throughout.

**Throw sample prompt**

> Hold the frame and three-quarter camera of Image 1. In one silent take the actor steps with the left foot, takes a seed behind the left ear and releases it over the head with the left hand. The right hand keeps the sword pointed down. Let the shoulder follow through, lift the rear heel with the toe still planted, then step back into guard. The seed grows a small bright shoot only after hitting the ground. Keep the full body visible at normal speed.

Reject a camera cut, a double swing or a changed hand. A beautiful flash that hides contact needs another clean pose source or a documented reconstruction. For Wide Swing a second solve supplied a lit version of a held silhouette. The body extractor uses the first take through frame 10 and the alternate from frame 11. Use this only where silhouettes, timing and views agree. Hand off the same source frame map to [VFX](../../authoring-vfx/SKILL.md).

## Partial views and recorded contact

**Only a limb is visible.** A full-body detector has little evidence for a pelvis. Stabilize the background and zoom first, identify anatomical sides, then trace visible knees, ankles, heels and toes through extrema. Fit the real chain with its fixed bone lengths and camera by minimizing projected error. Check rotation and depth from another view. Label manual estimates. In `docs/characters/legs.md` a small projection error still allowed a 15° error in foot tilt.

**Anatomy at close range.** Lock the reference view. Match visible sole area and ankle axes before tuning individual toe curl, lift and gaps. A 2D limb tracker can guide angles. Check the bent knee in profile through flexion and release for kneecap travel, shin contour and distinct calf and thigh motion. If the bones line up but the knee buckles, check the angle-dependent [body shapes](../../shaping-bodies/SKILL.md) before changing the solve.

For toes, compare the relaxed joints with the ankle-driven pull and springs in `characters/legs/loose.ts`. During a measured spread beat ease off automatic splay. Inspect both feet closed, opening and fully spread. Skin stretching between adjacent toe tips suggests cross-digit weights. `webs.ts` assigns the surface to its own digit in the leg study only. Check the main body independently. A rigid arch or flat unsupported pad needs a separate comparison with `arch.ts`, `soles.ts` and `pads.ts`.

**Shaking after transfer.** Compare the fitted pose with springs off and on. A curve through every noisy key can drive the springs on each change of acceleration. Fit a smooth periodic curve near the marks, give extremes more weight, use a whole number of fixed steps and check velocity and acceleration across the seam. Keep an explicit map if the performance is retimed. See `characters/legs/flow.ts`. Check the unloaded sole rounds out, compression appears at actual support and the pads recover on release. Keep authored toe motion separate from secondary splay. A lifted test floor can exercise contact absent from the recording. Label that test separately.

**A fixed loop is too heavy.** Keep the editable rig and controls in the workshop. For a separate playback page settle secondary motion for one loop, record the next and validate the wrap. In the leg study, `tools/characters/legs/film.mjs` records the physics and `bake.mjs` reduces the mesh over multiple poses and packs motion, normals and light. Rebuild both for changes to muscle shapes, even if the recording key did not change. Rebuild the bake after lighting edits. Use `/legs/?tune` for the reference and sliders. Check the new files on the clean `/legs/` page without either. Compare silhouette, contact, draw count and frame time there. For a colour break check the same pose under identical light in both views and inspect the active skin controls in `characters/legs/paint.ts` first.

**The source already solves paired contact.** Capture the finished surfaces after pressure and cloth evaluation. Re-solving each side from bones can change the gap, freeze the attachment and lose the compression. The example under `tools/goon/monument/` requires original inputs outside the checkout. Its runtime tests illustrate the contract without that authoring environment.

1. In `motion-capture.mjs`, read `press.target` and `warmers.targets[3]` together on the source clock. The example has 499 motion frames at 24 Hz and 1,248 surface samples over the **same** period. Sample time is `k × (499 / 24) / 1248`. Do not round the duration to a new 60 Hz clock.
2. Check which surface you captured. A raised clothing hem painted as skin made a 4.5 mm ridge nearly 19 cm high at 42× scale. Compare silhouette, normals and paint independently. Exclude unintended shell displacement at the source of both the geometry and appearance bakes. Reject frames with the wrong layer enabled. Keep intentional accessories and approved contact triangles.
3. Use one constant transform for both sides, all frames and all vertices through the cut edge, as in `surface-form.mjs`. Fit the support to the swept volume. Move the pair as one object when placement changes. Pin independent samples at both ankles, heels and attachment rings during a press and a release.
4. Check opposing triangles after simplification and compression at each moving detail level, including edges, intermediate poses and the seam. Two meshes can share vertices while one bridges a pressed fold. Keep dense contact faces, simplify elsewhere and confine residual corrections to the contact patch. See `pressure.mjs`, `tests/goon-surface.test.ts` and `tests/goon-statue-levels.test.ts`. These focused tests sample known risks. Sweep the decoded loop again when rebaking.
5. Compare rendered positions at fractional samples with the offline decoder. GPU interpolation error can exceed the contact gap even when stored keys agree. Use one shared pair of indices and fraction, and blend at full precision. Show the contact close up, the moving join from below and the whole loop in context. A still of a different moving part proves none of these.

## Diagnose a broken pose

| Symptom | Controlled comparison and repair |
|---|---|
| Run slips only on braking | Brake at 24 phases of the cycle. Compare each stance with walk. One version landed about 15 cm farther back, dragging the foot during blends. Align the footprint before changing the lock threshold. Make a skimming foot descend more steeply with the gait's `drop`. |
| Arm looks broken through the target | Compare raw pose, retarget and live IK at the same frame. Preserve reach, elbow side and exit arc. Check the rear shaft against the ribs as well as the tip against the target. A correct donor can be damaged by runtime IK. |
| Throw appears to leave the palm early | In `skills/index.mjs`, frame 8 maps to 0.33 s. Compare the projectile origin with the left hand at that moment, then correct the wrist relative to the head. Check free-hand opening immediately after release and rear toe contact. |
| Planted sword drifts during a kneel | The storm clip loses the body in darkness. Its full turn is authored. Hold one floor point, solve grip orientation from the desired blade line, subtract the rotated grip offset to obtain the wrist goal, then solve reach. Alternate orientation and reach before the final wrist limit and second-hand grip. |
| Wings intersect a bowed back | In Second Wind the deepest early sink precedes the wings. Reduce lean only during the later enclosure. Refit hands against the chest after moving the spine. Inspect with a shield, from behind and while blending out of a run. |
| Old defect persists after an apparently successful correction | Confirm the bake completed and the render command actually executed. Compare the rendered bundle hash or modification time. A failed earlier command once left plausible stale comparison frames in place. |

Deliver source beside the skinned actor, with matched framing and speed, plus alternate views at contact and recovery. Label cropped limbs, estimated depth, corrected poses and reconstructed intervals. Distinguish capture quality from runtime validation and say which clips are review-only.
