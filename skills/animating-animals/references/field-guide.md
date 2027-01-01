# The bay horse, from a reference clip to a clean stride

[Keep four views of the same event](#keep-four-views-of-the-same-event) · [Make a usable proxy with Muse 2](#make-a-usable-proxy-with-muse-2) · [Decide when another training round is justified](#decide-when-another-training-round-is-justified) · [Run the adaptive smoother](#run-the-adaptive-smoother) · [Cut loops and preserve contact](#cut-loops-and-preserve-contact) · [Replace the clay skin](#replace-the-clay-skin)

Use [the capture recipe](capture.md) for the rig and training equations. This case shows which artifact to fix at each stage. Use [the game workflow](workflow.md) once the finished GLB exists.

## Keep four views of the same event

Start with a left-facing horse. Mark the frame the near hind toe reaches farthest forward, the instant it bears weight, the last push, the feet gathering under the belly and the next suspension. Preserve those original frame numbers. Review a strip of each event, including the neighbouring frames.

| Pair to compare | What to conclude from a mismatch |
|---|---|
| Original → colored proxy video | Wrong lead, limb colors switching, premature stopping and camera edits live in the generated footage. Rework that piece. |
| Proxy video → projected landmarks | Heatmaps can jump across occluded legs or put the muzzle inside the neck. Review crops, labels, training distribution and checkpoint. |
| Landmarks → rig viewed from the side **and** in front | A low pixel error can hide a sideways torso or twisted hocks. Review depth, camera model, anatomical limits and contact. |
| Clay rig → production rig moving over stripes | Check scale, new bone lengths, weight leakage, ground speed, phase and packed interpolation. Replant on the finished proportions. |

Compare at native speed as well as frame by frame. For a real-speed gait the ground should run backward beneath the in-place body. Track one stripe with one planted toe. Keep the camera and stripe velocity identical for the two rigs. This exposes skating even when both silhouettes look convincing.

## Make a usable proxy with Muse 2

The working path through Higgsfield used `muse_video_2_0`, `generate`, a video reference and one or two image references, 16:9. A video-edit trial duplicated a red leg. A loose motion request produced a convincing **different** canter. These examples are new prompts for the successful setup. Use an authorized source, verify the model schema and review the approved spend and number of attempts before submitting. See [generating references](../../generating-references/SKILL.md).

**Gaits.** Render the image from the exact profile, with separated limbs, clear hooves and the clay rig already in the correct stance. Supply one continuous 6 s source excerpt for a 5 s usable range.

> Restyle the existing action in @Video1 using the smooth cream clay horse in @Image1. Start at its first pose and follow each stride and hoof contact on the same frames. Fixed left profile with a light gray floor and backdrop. Near foreleg red, far foreleg blue, near hind leg green, far hind leg yellow. Black hooves, dark mane and tail. Each leg keeps its color even behind another leg. Keep ears and feet inside the frame throughout. One silent shot without tack, text, cuts or blur.

**Idle, pawing and grazing.** Match the *starting* poll height, shoulder angle and spacing of the front legs in the still. If an idle begins by lowering the head too soon, replace the still with the head held up. If the foreleg moves before the pawing cue, start with the feet bearing weight. Keep the prompt short enough to make the actor and timing unambiguous.

**Rear into a fall.** Supply the standing pose first and the rear second. Describe these as poses of the same actor.

> Restyle @Video1 in place. @Image1 shows this clay horse on all four feet and @Image2 shows the same horse rearing. Follow the timing of the original lift, roll, landing and stillness. Keep the same fixed side view and gray ground. The nearer legs are red in front and green behind, the farther legs blue in front and yellow behind. Maintain those identities during the roll. Silent continuous shot.

Preserve the returned media separately from the uploaded references. Verify a provider job and an active or queued state before saying generation has started. A local upload or price lookup can hang for an hour without submitting anything. Bound those requests, check job history and charges before retrying a stalled submission, and follow each confirmed job through download and content verification. Apply this to the 3D model as well.

### Repair the 5 s transition

The 24 Hz reel kept 55 s of movement, 1,320 frames, after excluding the static fade. The first proxy eased toward a standstill just before 5 s. Smoothing the joint path could hide a snap but could never reconstruct the missing stride. After the replacement piece was approved, keep frames 0–119 of its 144 frames. Next keep 96 frames from the 5 s piece. The 9 s piece then starts at assembled frame 216. Reuse the existing reader and run the continuous fit again. Check frames 114–126 and 210–222 across **all** views. For a new edit, count decoded frames and adapt the overlap to the recorded speed. Keep the excluded ending in the source archive.

## Decide when another training round is justified

For the actual horse, the first system needed different join and fall settings for this reel. The reusable version inferred the camera, contact and upright state. A held-out canter provided a test of another take of this same proxy. A second animal or a new joint topology still needs new supervision.

| Observation | Useful next experiment |
|---|---|
| Random validation improves while the head fails in the real idle | Add a deeper jaw, ears, arched neck, irregular paint edges, hanging-head poses and grazing angles to the renderer. Compare projected muzzle and poll against the held-out strip. |
| Head folds back as self-training continues | Revert to a verified intermediate checkpoint. Freeze that checkpoint as teacher. Resume the student with a smaller learning rate and include reliable prior poses plus synthetic labels. Compare both candidates over complete clips. |
| Forelegs average to a point between them | Suppress peaks outside a slightly expanded foreground mask. Use a weighted centroid within ±3 heatmap cells of each winning peak. Lower confidence on a weak or cropped peak. |
| Body yaws in a straight canter or floats during a fall | Reduce side-to-side freedom while upright. Release that constraint during the roll. In a fall bring the sampled skinned surface to ground using root height. An excessive floor penalty through every joint can twist the body. |

The later fit was roughly 2–5 px from the detected proxy landmarks on these clips and about 2 px on the unseen canter. Treat this as a fit residual in image space. It compares neither to measured 3D joints nor directly to the original horse. The cropped jump landing remained uncertain. Retain raw readings and confidence when filling the gap.

## Run the adaptive smoother

Use [smooth_pose.py](../scripts/smooth_pose.py) with Python 3, NumPy and SciPy from this skill directory. It runs offline without PyTorch, a renderer or private weights. It reads one **continuous**, uniformly timed take before loop selection. Split unrelated shots. Preserve the raw solve.

```sh
python3 scripts/smooth_pose.py raw.npz smooth.npz --pixel-scale 9
```

Supply a new output filename. The NPZ contract uses numeric arrays and optional string labels, without pickled objects.

| Field | Meaning |
|---|---|
| `fps` | Scalar sample rate, 24 in the example |
| `ang[T,J,3]` | Unwrapped rig angle channels in radians, in the rig's fixed order |
| `root[T,3,3]` | Proper rotation matrices, one per frame |
| `rp[T,3]` | Root translation in metres |
| Optional `err[T,K]` | Per-landmark reprojection distance in original pixels. Use a comparable fraction of subject length for `--pixel-scale` when resolution changes. |
| Optional `con`, `belt`, `G0`, `names`, `clip` | Contact observations, ground-speed estimate, floor reference, labels and piece index carried forward |

The new file holds corrected channels and a `weights` vector. Derived world transforms and projected landmarks would be stale. Recompute them with forward kinematics, then perform foot locking. Keep the original observations available for comparison. Run a synthetic example in an empty scratch directory with the script path adjusted to its location.

```python
import numpy as np
n = 120
t = np.arange(n) / 24
a = np.zeros((n, 3, 3))
a[:, 1, 0] = .4 * np.sin(4 * np.pi * t)
noise = np.random.default_rng(1).normal(size=a.shape) * .008
noise[56, 2, 0] += .22
err = np.zeros((n, 7))
err[56] = 80
np.savez('raw.npz', ang=a + noise, root=np.repeat(np.eye(3)[None], n, axis=0),
         rp=np.zeros((n, 3)), fps=24., err=err)
```

The helper fits the whole curve with a penalty on third differences. At 9 px mean error a frame has half weight. At 80 px the neighbouring frames dominate. The synthetic example reduces the mean third difference from about 3.57° to 0.85° while the swinging channel still spans about 0.83 rad. This angle measure is useful for regressions at the same sample rate. On the real rig also measure mean third differences of FK landmarks in millimetres, peak adjustment, hoof excursion, apex height and the timings of touchdown and lift. Excessive smoothing can improve a noise score by removing the movement.

## Cut loops and preserve contact

At 60 Hz after resampling, search the following **example** windows in seconds. The length column is a candidate interval for one repeat. Choose one with matching velocities and support, including the far legs.

| Motion | Search window | Length |
|---|---|---|
| Walk | 0–3.1 | 0.95–1.2 |
| Trot | 3.5–5.9 | 0.7–0.9 |
| Canter | 6.1–7.7 | 0.50–0.66 |
| Gallop | 7.9–9.95 | 0.46–0.60 |
| Idle | 15.9–21.6 | 3–4.5 |
| Low idle | 25–29.4 | 2.4–3.6 |
| Grazing | 38.2–42 | 2–3 |

Keep separate one-shots for jump, stop, neck stretch, head toss, paw, head down, head up, rear and fall. The neck stretch near 14 s is named `neigh` and supplies no vocal recording. In the fall, inspect the folded forelegs for tangling once the horse lies down. For a clean transition into grazing, join head down → grazing loop → head up at the same neck height and pitch. Check mounting partway through a graze.

For a loop, use cyclic padding to close contact gaps over five samples, then remove contact runs shorter than four samples at 60 Hz. Start with contact probability above 0.3 and toe height below 6 cm. The stricter 0.5 rule missed brief canter and gallop support. Report counts per hoof. Zero qualifying samples means **unmeasured**. A near hind hoof can appear to skim even with an excellent aggregate score.

For each continuous support segment minimize the variance of `hoofX + travel` and `hoofY` and penalize height above or below ground in Z. At the wrap add the entire stride to travel. Taper the weights over up to four samples at either end. Preserve joint limits and penalize large edits and curvature of the corrections. The example relaxed the smoothness penalty for fast legs by scaling the allowed second difference by `1 + abs(speed) / 2`. The original clay walk went from about 0.31 to 0.02 m/s slide and trot from 0.57 to 0.05 in this offline segment measure. Report runtime slip separately using the shipped rig, which runs at different sampling rates and uses a different test.

## Replace the clay skin

When a specific animal is selected, stop generating alternative breeds. In the Nano Banana design pass, assign the animal photo to identity and markings, the artwork to rendering style and the clay image to stance and camera. Keep those roles explicit. Check the resulting full design with hair and tack, then draw a bare-body turnaround of that same animal. Correct the neck, barrel, fetlocks and proportions from the actual animal. Copying the proxy silhouette can make the finished body look like the training model.

Separate mane, forelock, tail, tack and blanket so they can bend or be hidden in the source. The working multiview request used Tripo H3.1 via Higgsfield, `tripo_h3_1_multiview_to_3d`, front, left, back and right in that order, `quad=true`, `face_limit=7000`. Verify current parameters and actual output topology. Inspect file signatures. A quad file arrived with a GLB suffix but contained FBX. Convert only after confirming axes, scale and actual mesh content.

Compare both ears and legs before mirroring a clean half. Preserve asymmetric markings. Project one authoritative facial blaze from the front and mask it out of the side projection. Check that forelock roots sit on the head and inspect rein kinks at the largest head toss. Replant the finished horse at fixed travel. Reject a rig whose impressive side profile conceals crossing forelegs from the front. Read the GLB back with Three.js GLTFLoader. After baking, use `unpack` on `horse.bin` and compare the packed playback.

Check the coat, eyes, markings and outline in the game material as well as the design view. Studio light and toon shading can be preview-only. The current pack merges the four pieces for drawing. If removable tack is required at runtime, preserve separate index ranges through simplification, packing and rendering.
