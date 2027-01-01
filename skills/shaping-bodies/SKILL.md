---
name: shaping-bodies
description: Build or change Rivetland Character Lab bodies, controls, sculpt-derived morphs, rigs, tissue behaviour, saved people and playable figure exports. Use for a new build, topology decision, draft recovery or lab-to-game mismatch.
---

# Shape a body

Start with [the target and source](references/workflow.md#establish-the-target). For research or diagnosis only, report evidence, uncertainties and the next comparison. Honour approval gates before editing, generating or baking. If asked to finish without testing, deliver the requested work and identify what remains unverified.

- Locate the target surface first. Character Lab edits the dense source. Hero Lab draws baked assets. Character creation exposes a small set of baked endpoints and wire IDs. [Crowds](../creating-npcs/SKILL.md) have their own frame and build recipes.
- Preserve the neutral shape, approved recipe, visible base garments and current draft. Give experiments their own slug and isolated output. Compare the same camera, heel height, pose and light. Declare any view inferred from a single reference. If approval is staged, show matched clay front and profile first and wait for approval before the painted view with hair. Keep accepted parts fixed.
- Choose the [representation](references/workflow.md#choose-the-representation) the request calls for. An exact saved export keeps its chosen mesh. A new physique can fit the existing vertex order. If the supplied sculpt itself must become the base, bind that sculpt in its original pose and plan the downstream rebuild.
- Inspect rest and motion, clothed and in the automatic base layer, from both sides. Compare the dense body to its baked result and, if requested, the actual game. Report which stage was reached and what remains unverified.

For new [faces](../sculpting-faces/SKILL.md), [hair](../making-anime-hair/SKILL.md), [garments](../fitting-garments/SKILL.md) or [motion](../human-mocap/SKILL.md), use the matching procedure. Before SpacetimeDB implementation follow [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first.

## Common mistakes

- **The front matches, the profile fails.** Compare the actual donor, cleaned skin, standing rest and posed result in aligned side and back views. Inspect the lumbar curve, neck length, rib depth and ankle taper again after posing or replacing feet. A front landmark score tells you nothing about depth.
- **The body looks stronger but the person changed.** Keep the selected face, hair and clothes through the comparison. Check rib width separately from belly depth. Label donor studies and compare the actual portrait at both endpoints before changing an accepted face.
- **A good rest shape breaks when the arms rise.** Check rig weights before sculpting smaller ribs or smoothing a thigh. A true T pose once exposed thigh skin attached to fingers. Use the [deformation checks](references/field-guide.md#trace-a-deformation) on both bodies.
- **A clean surface hides broken physics.** Compare skin profiles before and after smoothing. Check the [Full cage](references/field-guide.md#check-the-resting-cage) for inverted cells and neutral recovery. For a clothed turn, measure the garment itself.
- **The editor looks right but refresh or export loses the change.** Exercise a real drag and reset on the intended origin. Distinguish [draft, preview and Save](references/workflow.md#editor-state-and-persistence). Verify the exact baked folder, selected face and worn pieces before blaming the renderer.
- **The bake meets budget with visible damage.** Compare the dressed result to its source in motion before optimizing. [Trace a broken outline, blink, hand or seam](references/field-guide.md#locate-a-baked-mismatch) to its first failing stage. Fix the shared exporter when it introduced the defect.
- **A study looks right in stills.** Compare the [full loop](references/field-guide.md#check-a-leg-study-in-motion) in the requested viewer. Watch the transitions into contact and back to rest. Label still-only comparisons.
