# From RGB to a recoverable take

[Choose a source](#choose-a-source), [prepare the timeline](#prepare-the-timeline), [run the pose solve](#run-the-pose-solve), [clean and calibrate](#clean-and-calibrate), then [export the right intermediate](#export-the-right-intermediate). Game paths are checkout-relative. For the separate editor’s temporal solver, take the source preparation principles to [the lab workflow](lab.md).

## Choose a source

Keep an immutable original. Record permission to upload, requested coverage, source hash, dimensions, rotation metadata, rate and frame count. Compare a contact sheet with playback. Mark shot cuts, repeats, edits, screen shake, hidden limbs and exact useful action ranges. If a film already exists, go straight to preparation unless a transfer is specifically needed. If the source is a playable recording with pressure, tissue or cloth already solved, first check for the [finished surface](field-guide.md#partial-views-and-recorded-contact).

### Generating an original donor

Use [generating references](../../generating-references/SKILL.md) and [worked examples](field-guide.md). Treat each video as source material for an offline solve. Avoid putting generation drafts in a game database. Check current model options, input constraints, price and approved total before each paid stage. Track the returned job and verify a decodable file. If a request hangs, reconcile the job list and charges before resubmitting.

- **Skills.** The working workflow used Higgsfield Muse 2 (`muse_video_2_0`) with the game’s own reference pictures. Frame a visible full-body performer and target on a ground plane, with space for the weapon, lunge and recovery. Record the reference camera. Ask for a single locked shot, fixed lens, one countable action, a readable pre-contact shape, a specific striking plane and a visible ending stance. Keep effects clear of the limbs during the fast movement. A reference image does not guarantee the first frame is identical. Measure it.
- **Editor studies.** Start with the supplied poses when available. Preserve the defining pose, hand placement and footwear in matched full-length pictures A and B with the same adult actor, proportions, floor and camera. Reserve synthetic test motion for rig checks. Capture the final performance from the film. One route used Kling O3 first/last-frame mode through Higgsfield for 5 s at 9:16. Keep fingers, heels and feet visible. For one-way actions such as a sit, request a settled final hold. Avoid a reverse replay of a fall.
- **Review.** Compare approved source, performer visibility and effect timing independently. Show a contact sheet with zero-based numbers and an actual video where requested. When approval is reserved, stop there. Approving a VFX concept does not establish that the feet are measurable or authorize another purchase.

A sword study can specify the landmarks in one shot.

> One adult practice fighter in a plain fitted outfit stands three-quarter view beside a fixed waist-high padded post. Full body and shoes stay in frame on a tiled floor. The camera is locked. Hold a low guard, shift weight onto the rear leg, step the lead foot and make one fast level cut through the marker. The hips lead, then the shoulders and blade. Finish with the blade trailing and both feet clear, breathe once and recover to guard. Even diffuse light, distinct blade edge and uninterrupted view.

If the showpiece needs smoke or a flash, retain both the timing reference and a clean performance. Align the two with explicit event landmarks. Do not claim identical bodies across independently generated takes. Partial substitution needs corresponding same-pose evidence. In `skills/extract.py` the Wide Swing example takes frames 0–10 from one solve then the later range from a lit variant that recovers a held silhouette.

## Prepare the timeline

```sh
ffprobe -v error -select_streams v:0 -count_frames \
  -show_entries stream=width,height,r_frame_rate,avg_frame_rate,nb_read_frames,duration \
  -of json "$SOURCE"
```

For variable-rate footage inspect presentation times too. Normalize orientation once. Use zero-based source IDs and record `corrected_index, shot, source_frame, source_seconds`. If source motion is deliberately slowed, select evenly spaced original samples between the marked first and last frames for the desired count. Preserve the contact landmarks. Account for duplicate endpoint samples. If normal speed is uncertain, preserve the original timing and separately mark a proposed game map. Do not smooth across cuts.

Track coverage through each stage per film. Record decoded source frames and timestamps, normalized input frames, submitted and returned pose frames, and retained game ranges. Join every map on its frame IDs. Count hypotheses separately. Preserve original audio before producing a silent solver input.

- **Full performance requested.** Cover the opening hold through the last frame. Retain full measurements before trimming, including alternate angles and recovery. Keep shot ranges adjacent without filtering across a cut. Use [the preparation tool](field-guide.md#prepare-a-new-take) with `--full`. It checks every frame of the marked input. Verify earlier normalization against the original separately. Flag holes, overlays and missing tracking instead of claiming those intervals were measured. A setup test on a short section never completes the job.
- **Selected moves or retiming requested before capture.** Document every exclusion and timing ramp. `tools/heroes/moves/fight/prepare.py` is a source-specific example with a strict hash check, nine timing edits, FFmpeg frame selection, a 24 Hz corrected clock, a CSV and per-frame tracking JSON. If both a full solve and a shortened version are required, keep distinct outputs. Preserve the original clock for comparisons.

### Tracking JSON

Create one square bbox per **hypothesis**, specified as centre X, centre Y and side in input pixels. Use the exact submitted raster after crop or resize. A frame with three crops of the same actor looks like this.

```json
{
  "intrinsics": [[950, 0, 640], [0, 950, 360], [0, 0, 1]],
  "frames": {
    "0": {"instances": [
      {"track_id": "hero", "bbox": [565, 385, 500]},
      {"track_id": "hero-tight", "bbox": [565, 385, 435]},
      {"track_id": "hero-wide", "bbox": [565, 385, 565]}
    ]}
  }
}
```

This illustrates one 1280×720 frame. Emit every frame. Scale focal lengths and shift principal point when cropping. Track head, pelvis, shoes and arms through the fastest frames and interpolate centres between checked marks. The fight route used widths 1, 0.87, 1.13. Keep opponent crops and IDs distinct for a selected reaction. Inspect overlays where actors overlap. Extra instances are hypotheses for the same person and can triple inference work. A single rear subject may only need one tight track. The original jump needed new centres almost every frame.

## Run the pose solve

The historical fight environment used [NVIDIA GEM-X](https://github.com/NVlabs/GEM-X) [revision `4aef145`](https://github.com/NVlabs/GEM-X/commit/4aef1452e5df171deff4f293c08e643eb450981e), Python 3.12, CUDA PyTorch 2.10, torchvision 0.25, Warp 1.19, NumPy, SciPy, FFmpeg, compatible SOMA assets and `body_s240000.ckpt`. Verify the chosen revision, model access and usage terms before provisioning. A model checkout by itself contains neither the project’s recordings nor an entitlement to all weights.

Use the specified access route as well as the host. If the owner requested the signed-in RunPod browser, a missing connector is no reason to reroute the job. A stopped pod can have lost its GPU. Check access and the approved budget for reuse or replacement before starting. The CPU command in `tools/heroes/moves/capture/README.md` and the local devices in the lab wrapper describe earlier runs only. Keep large solves and render batches off the workstation when requested.

1. Prepare a minimal run folder. Include only approved videos, source maps, bboxes, reducer and a version manifest. Use an authorized host with a compatible CUDA driver, enough GPU memory and local disk. An A40 handled the run and fight route. A 4090 handled the skill takes. Confirm current capacity and actual rate. Set an expiry inside the approved budget allowing for data return. Guard against storage that continues after compute stops.
2. Start the assigned pod and confirm healthy status, visible GPU, environment imports, known asset paths, free disk and the installed command’s help. Transfer through authorized access, retaining hashes. Use a new directory per take. Validate a few decoded timestamps and instance IDs before a long pass. Log exit status separately from process launch. Monitor files and cost. Stop on a failed input contract or when a capped retry would exceed the budget.
3. In the GEM-X environment with the approved inputs present, run the following for the historical **24 Hz fight** layout. `reduce.py` here means a staged copy of `tools/heroes/moves/fight/reduce.py`.

```sh
gem-infer pose-video --input corrected.mp4 --task body \
  --soma-assets "$MODELS/soma" --release body \
  --checkpoint "$MODELS/weights/body_s240000.ckpt" \
  --boxes tracks.json --device cuda --output fight.pt
python reduce.py
```

4. The reducer expects those exact names, 24 Hz and matching ordered track IDs. For a custom or 30 Hz job use [the general reducer](field-guide.md#run-the-body-pass-on-an-approved-gpu) and the actual input rate. Assert contiguous decoded IDs and preserve the original-frame offset. For each instance concatenate `parameters.global_orient` and `parameters.body_pose` along joint axis. Store `frames[N]`, string `actors[N]`, `local[N,77,3,3]`, `points` from `keypoints_2d` and `xyz` from `joints_camera`. N counts hypotheses, including opponents. Assert all numbers finite, rotations proper and three matching records per primary frame when using the multi-crop extractor. Store compressed `solve.npz`. The fight case had 1,980 hypotheses before fusion.
5. Bring back the portable predictions plus requested raw results, timing map and logs. Verify sizes, checksums, rates, counts, names and sample projections before releasing storage. Verify status after terminating the job’s temporary compute within scope. Keep unrelated machines untouched. If a deletion would discard work or falls outside permission, stop chargeable compute when authorized, retain data and report the remaining storage.
6. Record whether this was pose-only, pose plus smoothing or an actual sequential model with its own checkpoint. One legacy 481-frame rear take was processed locally with a body pass. The RunPod fight, rush and skill solves used pose-video. None of those facts implies the temporal refinement in [Character Lab](lab.md).

## Clean and calibrate

### Fuse before averaging

For each actor align hypothesis arrays by frame ID, slice by continuous shot, then convert local rotation matrices to XYZW unit quaternions. Angular distance is `2 acos(clamp(abs(dot(q,r)),0,1))`. Negate quaternions with negative dot against the chosen reference before summing and renormalize. Enforce temporal hemisphere continuity after averaging, repairs and conversion to local keys.

- `fight/extract.py` weights crops per joint by agreement. Sum absolute dot products to the other crops and use `exp(45 × (score−bestScore))`. Where all crops switched to the opponent, interpolate only those local joint rotations between trustworthy neighboring frames using SLERP. The historical kneeling finish repaired source frames 667, 668, 676, 678 and 680. Smooth within a shot at σ 0.66 frames. These IDs do not generalize.
- `rush/extract.py::fuse` chooses a coherent path through three crops by dynamic programming for spine/head, each arm and both legs together. Minimize framewise disagreement plus transition distances capped at 1.2 radians per joint. Backtrack, then refine with nearby hypotheses weighted by `exp(−(angle/0.22)²)`. This rejects a one-frame left/right swap with a high cost both entering and leaving it.
- `smooth` blends normalized calm and quick Gaussian filters according to local angular rate. At 30 Hz, use a smooth estimate of per-frame angle, ramping quick weight from 0 at 0.06 rad to 1 at 0.20. The run example used σ 1.2 and 0.8 frames, the fight 1.5 and 0.5. The 24 Hz skill pairs were (0.9,0.35) line, (1,0.45) storm, (0.8,0.35) bell and toss, (1.4,0.6) breath. Check wrist peak and contact time as well as idle jitter.

### Get the camera out

Use forward kinematics before discarding intermediate joints. The five SOMA index chains in these extractors are `[0,1,2,3,4,5,6]`, `[3,11,12,13,14]`, `[3,39,40,41,42]`, `[0,72,73,74,75]` and `[0,67,68,69,70]`. Compose parent world times child local. Emit joint 0 then each non-root chain entry in order except 5. The head already includes the second neck. Verify names against the installed skeleton. Do not reverse leg order by assuming left leg comes first.

The examples use camera X right, Y down, Z ahead. The player’s canonical motion faces +Z with +Y up. For a rear camera begin with `F = diag(−1,−1,1)`. Apply the measured orientation, then inspect an asymmetric foot plant and weapon hand before accepting handedness.

- **Fixed camera.** For skills, infer yaw and downward pitch from the known starting pose and target. Apply `Ry(yaw) Rx(pitch) F`. `VIEW` records degrees, e.g. 59.4 and 18.9 for line. A direction marked as picture right, up and toward camera maps through `seen` using normalized `(−r,u,−c)` then yaw and pitch.
- **Orbit.** The rush source used about 1250 focal pixels and centre (917,587). Track fixed background features outside performers, UI and effects. Estimate relative rotation from robust essential-matrix inliers, comparing steps of 2 and 3 frames. Divide each rotation vector by its step and average per interval. If `v_i = G_i v_0`, accumulate increments by left multiplication and recover `F G_iᵀ v_camera`. For negligible translation check a rotation-only fit rather than trusting a degenerate essential matrix. Save inlier counts and inspect gaps.
- **Level.** When the camera never rolls and sweeps a sufficient arc, find the smallest-eigenvalue direction of `Σ right rightᵀ`, orient it up and rotate it onto +Y. `level` asserts roll RMS under 0.6°. If the view is static or rolled, use an independent ground reference. For a run remove smoothed unwrapped heading, retaining body oscillation. For a strike preserve the spin and face the target.
- **Missing arm.** In `rush/marks.py` mark visible wrists in source pixels and blade directions separately. Project solved wrist positions back. Interpolate unreliable local arm rotations first. Intersect the wrist ray with the sphere centred at the shoulder using the measured reach, choosing the depth nearest the original solve and capping extension near 98.5%. Preserve elbow bend direction. Record ambiguity and any guessed blade twist.

## Export the right intermediate

The checkout extractors write beside themselves. Work in a controlled copy before replacing a good intermediate. Never load arbitrary untrusted pickled arrays or prediction files.

| Route under `tools/heroes/moves/` | Input and output |
|---|---|
| `capture/export.py` | Strict single-subject 481-frame 24 Hz PT. Writes `take.bin`, 22 world XYZW rotations plus lateral pelvis value at Int16 ×32767. The original track used a 600×960 crop. |
| `fight/extract.py` | A folder with `solve.npz` and the matching timeline definitions in `prepare.py`. Writes `body.bin` and `frames.json`. Rebuilds the independent review library. |
| `rush/extract.py` | Folder with `run.solve.npz`, `fight.solve.npz` and matching `run.cam.npy`, `fight.cam.npy`. Each trusted camera dictionary maps `(sourceFrame,step)` to a tuple beginning with the rotation vector. Check ranges and nonempty motion. These camera inputs are external. Source starts were 18 and 19 at 30 Hz. |
| `skills/extract.py` | Folder with `line.solve.npz`, `line2.solve.npz`, `storm.solve.npz`, `bell.solve.npz`, `toss.solve.npz` and `breath.solve.npz`. Update `VIEW`, `LAST`, `SOFT` and any substitution for a different take. |

For a single new 24 Hz skill with a fixed camera, [stage a new take](workflow.md#add-a-sixth-skill-without-losing-the-first-five) without needing the six older solve files.

Rush and skills each write their own `take.bin` and `take.json`. Their rows contain exactly 22 × 4 little-endian signed 16-bit values scaled by 32767, without the older lateral channel. Their JSON contains offset and range data plus camera or weapon marks as applicable. Continue with [retarget, bake and verify](workflow.md).
