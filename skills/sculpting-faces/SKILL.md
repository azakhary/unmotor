---
name: sculpting-faces
description: Match an original or supplied face to Rivetland’s animated topology, tune a Character Lab preset, build feature-specific anime paint and lighting, or diagnose likeness, eye, mouth, neck and baked portrait failures.
---

# Sculpt and paint a face

Read [the workflow](references/workflow.md) for source choices, fitting, paint, export and testing. Use [the field guide](references/field-guide.md) for worked comparisons and tools.

1. Identify the actual target. A single saved character can use feature overrides. A reusable preset needs a face descriptor. A different skull or profile can require a new fitted head. A [crowd face](../creating-npcs/SKILL.md) uses a reduced representation. For a design study, document the present geometry, paint, controls and proposed bake, then stop before construction.
2. Separate the supplied likeness, inferred views, generated guide sculpt, shared animated topology, feature maps, moving details, drawn paint and scene lighting. Verify which of these exist locally. Use [reference generation](../generating-references/SKILL.md) only when authorized.
3. Align camera, tilt and scale. Compare clay first, then a realistic neutral portrait, then anime treatment and [hair](../making-anime-hair/SKILL.md). Show the first fit beside its source early. If the reviewer wants to approve clay before colour, stop there. Once a likeness is accepted, keep further edits to the named features.
4. Verify the saved person, face/hair pair, baked model and actual destination separately. Keep [body](../shaping-bodies/SKILL.md) and neck compatibility. Preserve the prior version. Respect requested limits on testing and stop at the requested review point. Report missing, inferred or locally restricted materials and any untested stages.

A reusable process does not grant rights to redistribute its inputs. Keep private sources, derived heads and local video experiments separate from sharable instructions.

If a choice changes the SpacetimeDB character record, first inspect character creation in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) and follow [networking](../spacetime-networking/SKILL.md). Keep the sculpt and portrait data in their asset owners.

## Common mistakes

- **The fit is drifting.** Start from the supplied head or a fresh scripted fit to that portrait. A generic donor can fit its scan closely and still look like the wrong person. Show the first neutral comparison promptly. Report a stall or an unexpected extra pass before investing in it, separating actual solve time from queueing and styling.
- **Everyone has the same face.** Compare a bald clay lineup first. Use [distinct fitted profiles and interchangeable marks](references/workflow.md#npc-variants) for crowds. If only the anime versions converge, compare each head's own relief with its registered paint before touching the fit.
- **The body study changed the face.** Keep the approved head and card when changing the figure, pose or clothes. Exclude a redrawn face from the body fit. Verify the original identity in the same framing before presenting the new body.
- **The score improved but the mouth bent.** Compare the donor, untouched fit and refinement in the same clay. Check the seam from the front and the upper lip angle in profile. A match in clay with colour bleeding onto the chin calls for a mask fix. [Isolate the first difference](references/field-guide.md#isolate-the-first-difference).
- **The open eyes look fine.** Check the actual reduced mesh through a blink. Frozen lashes, dark folds and a bright dot halfway down have different causes. [Check the newest bake](references/field-guide.md#faults-that-appear-after-baking) before reducing its cost.
- **The lab shows the right card but the wrong head.** Check the loaded geometry, optional drawing and baked pair on the reviewer's origin. Try the swap, reload and return from another body before reporting that it sticks.
