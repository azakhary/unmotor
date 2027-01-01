---
name: animating-animals
description: Capture a nonhuman performance with a color-coded clay rig and synthetic training, retarget it to a finished animal, plant feet and animate a mount, wildlife or articulated creature in Three.js. Use for gait, hoof slip, rider alignment, creature action and animation cost issues.
---

# Animating animals

Start with the action and the animal’s anatomy. Record which limb lands first, what supports the body, where the centre of mass travels and how the camera moves. Define the actor frame in metres. Keep the same limb IDs from the reference through the packed motion and contact test.

- **Existing horse or other rigged mount** — Follow [the game workflow](references/workflow.md) for GLB structure, baking, stride, seat and validation. Read the packed clip list before promising an action. Riding input and ownership belong to [building transport](../building-transport/SKILL.md).
- **New performance from film** — Start with [source selection and review gates](references/capture.md#agree-on-the-source-and-sequence). Follow the [capture recipe](references/capture.md) for the colored proxy, training, constrained fit, jitter removal, loop cutting and transfer to another body. The recipe explains how to rebuild the authoring lab. The game checkout starts with an animated GLB. Use the [field guide](references/field-guide.md) for practical examples and companion tooling.
- **Small ambient or combat creatures** — Use the [procedural routes](references/workflow.md#small-animals-and-other-anatomies). Add the gait and support constraints to the owner already drawing this population. For humans use [human mocap](../human-mocap/SKILL.md).
- **Calls and hits** — [Trace the sound to its recording and trigger](../integrating-sound/references/workflow.md#weather-and-moving-bodies). A packaged file can contain synthesized audio. Preserve good takes and compare alternatives at the same action cue.

If a mount needs a SpacetimeDB change, first inspect the comparable movement or ownership code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) and follow [networking](../spacetime-networking/SKILL.md). Keep per-frame joint motion local.

## Common mistakes

- **A convincing sample from the wrong film.** Confirm the exact authorized file, action list, full time range, tool and compute location before starting. Resolve blocked inputs before any substitution. When the full transfer comes first, submit it with the approved clay image, confirm the jobs exist, then do independent work. Respect separate approvals for the proxy, training, rereading and game integration.
- **A small test ties up the workstation.** If the user chose a remote GPU, [run even the renderer pilot there](references/capture.md#train-on-known-poses). A temporary local folder is just a place to keep the scripts.
- **Sculpting one take into compliance.** Compare [four stages of the same frames](references/field-guide.md#keep-four-views-of-the-same-event). Regenerate a bad proxy interval with handles. Fix recurring detection errors in the renderer, training or solver and score a held-out take. Reuse the reader for a corrected clip of the same proxy. A different anatomy needs new joints, training examples and contact rules.
- **A smooth but weightless gait.** [Filter jitter before cutting](references/field-guide.md#run-the-adaptive-smoother), preserve reach and contact times, then plant again after retargeting. Check [each foot during playback](references/workflow.md#measure-the-packed-result-without-a-rebake). A good median can hide a skimming hind hoof.
- **A rider who clips through one side.** Check standing yaw, then follow the animated back with position and rotation. Compare [both legs in saddle space](references/workflow.md#saddle-and-rendering) throughout the stride. A wider fixed pose can still fail on a turn.
- **The chase stalls among trees.** An accessible spawn can still be surrounded. [Sweep the paths between homes](../designing-quest-routes/references/workflow.md#lay-out-an-encounter) against placed and wild trunks before changing the run or attack.
- **Arms that sway together.** For [flexible limbs](references/workflow.md#flexible-arms), use the selected take for individual gestures, keep rejected takes out of the handoff and stagger each curl, hold and release. Check the silhouette after collision correction and show both parts moving at the join.

Deliver a loop over a marked moving floor, a real-speed side and oblique comparison and the playable result when integration is requested. Report what was inferred, what was derived from another gait, which clips actually ship, residual slip, capture limitations and compute cleanup. A low image error can coexist with a floating hoof.
