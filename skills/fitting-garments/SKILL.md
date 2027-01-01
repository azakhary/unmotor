---
name: fitting-garments
description: Build, fit, dye, bake and repair editable Rivetland clothes, armour, footwear, hosiery, hats, beards and worn accessories from pictures or a cut. Use for procedural families, clipping, layering, deformation, ink, cloth shaders, game wardrobe exports and lightweight NPC outfits.
---

# Fit a garment on the intended wearer

First identify the wearer, latest approved reference, actual overlap stack and requested endpoint. Preserve real base garments, saved looks and approved versions. Pass the same scope and any change of plan to everyone working on the set. In this workflow pictures guide the cut and Python builds the mesh. Keep image-to-3D services out of a modelling-only trial. For code only, skip generation and play.

For changed geometry, [draft one cut on its wearer](references/construction.md#draft-one-cut-on-its-wearer) before reading folds, painting a map or multiplying styles. Record three defining edges, their source views and one gap to preserve. Move a named measurement, regenerate its attached parts and compare the same views plus a stressed joint. [Draft one sweatshirt](scripts/draft_sweatshirt.py) in a fresh scratch directory when the family and body match. For trim or hardware, [sample the finished panel](references/construction.md#attach-trim-to-a-cut) after each edit. Skip geometry work for a dye alone.

- **A new cut, family or dye.** Start with [the workflow](references/workflow.md). Reuse the closest generator under `tools/characters/clothes/`. A dye changes colour, a style row changes a known cut and a new family is for genuinely different construction.
- **A reference-matched player piece.** Measure the garment on the right base, review a coarse net, match the unfurled silhouette in three views, then add folds and finish the light net. Use [construction and deformation](references/construction.md) for the source format and pose faults.
- **An NPC, uniform or many outfits.** Begin with [NPC families and budgets](references/npc.md). Build for three-metre readability from the outset. Judge the assembled actor, including hair and automatic underlayers. See [the field guide](references/field-guide.md) for worked examples and practical aids.
- **A black rim beneath cloth, bad cut-outs, heavy texture or a dye that disappears.** Trace [paint, ink and materials](references/materials.md) through to the packed wearer before changing geometry.
- **Hands inside a skirt, tights with bulky toes or cloth twisting on turns.** Compare the same pose in both labs. Follow [the fault to its owner](references/construction.md#find-where-a-deformation-fails) before re-exporting anything.
- **A piece is missing.** Check the [baked chooser and game item](references/workflow.md#6-integrate-only-to-the-agreed-boundary) separately. [Trace an approved cut and dye](scripts/check_wardrobe.py) to every matching item and its packed components.
- **Adjacent work.** [Body shaping](../shaping-bodies/SKILL.md), [hair](../making-anime-hair/SKILL.md), [NPC assembly](../creating-npcs/SKILL.md), [reference generation](../generating-references/SKILL.md) and [interactive items](../interactive-items/SKILL.md) cover their own parts of the job.

For SpacetimeDB equipment or dye changes, first inspect the item and inventory checks in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) and follow [networking](../spacetime-networking/SKILL.md). A successful fitting says nothing about ownership.

## Common mistakes

- **A convincing front hides an invented back.** Label painted guesses separately from the supplied views and actual renders. Compare front, side and back on the same body at the same scale. Inspect folds, openings and silhouette independently. For a [dropped hood](references/field-guide.md#watch-uniform), check the jaw gap and rear projection before painting details.
- **A batch grows while the first cut is still unproven.** Show the numbered choices, honour cuts and cancellations, then take one representative garment through the requested bake before scaling a new method. Include queue time and fit corrections in the estimate. At the first overrun, show the whole set so far and mark what is missing.
- **Polish continues after the decision.** For export as is, stop fixes and extra checks across the batch immediately. Export every requested variant, including imperfect ones. Reconcile successful outputs against the list and flag known flaws and failed jobs. Leave visual review to the requester.
- **Every shirt gets a fix for the same pose.** Put another top in the failing pose from the same angle. Check the [shoulder and sleeve separately](references/construction.md#find-where-a-deformation-fails). A shared failure belongs with the common fitting, layering or motion code.
- **The lab card is treated as delivery.** A picture, a baked piece, an item in the catalogue and an equipped item are different results. Start from all approved families, including earlier ones. Check the target character's saved bag and worn slots for a grant. Respect a requested review before wiring.
- **A good silhouette loses its detail in town.** Check the [final night blend and low sun](references/materials.md#preserve-the-painted-crowd-look-at-different-times-of-day) before adding maps. Keep broad cel-shaded folds and quiet weave. Inspect cut-out ink on the garment itself.

For visual review show the reference beside the result, one challenging pose and one gameplay-sized view. If a decision is needed, lead with that one question, your recommendation and its tradeoff. Otherwise lead with the biggest remaining mismatch. State the export tier, dyes and combinations actually checked.
