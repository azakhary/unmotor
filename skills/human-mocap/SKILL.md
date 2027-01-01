---
name: human-mocap
description: Create human animation from footage or Higgsfield donors with GEM-X Native77 on RunPod, retarget to Character Lab or game rigs, transfer recorded skin contact and diagnose foot slide, timing or weapon contact in Three.js.
---

# Human motion capture

Identify the destination before selecting a solver. In this workflow “RGB to XYZ” means estimating a 3D skeleton from ordinary video with NVIDIA GEM-X and SOMA. The camera measures pixels. Depth, hidden joints and many prop directions are estimates.

- **New performance** — Follow [donor and capture](references/capture.md) from approved video or matched key pictures through tracking, compute, raw solve and camera correction. Use [the field guide](references/field-guide.md) for examples and preparation tools.
- **Player, NPC or attack clip** — Follow [the gameplay workflow](references/workflow.md) from preserved body channels to the compact 52-bone pack. Gameplay captures used body pose inference with multiple crops on difficult shots, followed by offline repair and contact fitting. Existing takes can be rebaked without renting a GPU. For one new locked-camera attack, [stage the 24 Hz solve](references/workflow.md#add-a-sixth-skill-without-losing-the-first-five) alongside the previous five.
- **Character Lab pose, walk or expression** — Use [the lab workflow](references/lab.md). For final movement capture the requested performance from footage, starting from the supplied key pictures when making a new film. This branch runs a temporal motion model and contact postprocess and writes editor JSON on a different skeleton. Its JSON cannot replace a gameplay binary.
- **Partial body or an existing contact simulation** — [Fit a partial view or transfer the final surface](references/field-guide.md#partial-views-and-recorded-contact). A bone track alone loses pressure and cloth deformation.
- **Nonhuman anatomy** — See [animating animals](../animating-animals/SKILL.md). For a mounted rider, solve against the moving saddle.

Preserve source, time map, unedited predictions and the previous good pack. Follow the requested capture host, source and approval boundaries. Do not switch a requested RunPod job to a workstation, substitute a shorter take or send private references to another provider. Start only authorized paid work. Report which model stages actually ran, duration covered, what was inferred or repaired, spend and resource cleanup.

Keep gameplay authority in [combat and progression](../combat-and-progression/SKILL.md). Share the same event map with [VFX](../authoring-vfx/SKILL.md) and [sound](../integrating-sound/SKILL.md). Follow the requested review boundary. For motion review show [matched playback](references/workflow.md#verification) and separate measurements from visual judgment. For research or code only, stay within the [local work limits](../working-locally/SKILL.md). When the owner accepts the motion and asks for control changes, preserve those clips and exercise the new transitions against them.

If a new action changes SpacetimeDB timing, first inspect the analogous action in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) and follow [networking](../spacetime-networking/SKILL.md). Keep dense pose samples in the animation pack.

## Common mistakes

- **Assuming matching weights mean the same solve.** The body pass and the temporal predictor use separate checkpoints. Verify the actual stages in the job log. If the requested host is blocked, prepare the tracks and resolve access or ask before switching.
- **Calling a highlights reel a full capture.** [Check coverage](references/capture.md#prepare-the-timeline) before renting. Retain the requested full performance independently of selected game cuts, timing edits and review clips.
- **Promoting a rig test into the clip library.** Hand keys or text-to-motion can isolate a rig fault. For Character Lab keep these tests out of final exports. Check the [pose pair and capture](references/lab.md#recover-a-temporal-sequence) behind each clip.
- **Fixing the wrong stage.** A hanging foot across several moves suggests camera tilt. An arm that folds only with targeting suggests IK. A stiff indoor gait can be a different clip entirely. Compare the same frame in the source, solve, fitted body and [actual game branch](references/workflow.md#trace-the-clip-that-really-plays) before changing the motion. For a deformed silhouette compare the same pose in base layers and in the actual [outfit and shoes](references/lab.md#inspect-the-dressed-body-in-motion).
- **Reviewing yesterday's bake.** A failed command, cached picker or fallback can leave a convincing old render. Check the fresh pack, selected action and actual served bytes before comparing. See [diagnostics](references/field-guide.md#diagnose-a-broken-pose).
