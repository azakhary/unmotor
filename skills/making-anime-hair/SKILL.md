---
name: making-anime-hair
description: Build, repair, paint and fit smooth cel-shaded hair for Rivetland players and NPCs from a picture or a written cut. Use for traced curves, hairline, fringe, parting, braids, faceting, missing scalp, shine, locks tearing or shaking, Character Lab hair controls, exports and distance levels.
---

# Make smooth anime hair

A lock is a region of a connected surface. Adjacent locks share their border until the notch, where two separate curved tips begin. The eye should follow a few large arcs from the roots to the points. Preserve the empty spaces beside the cheeks and under the tips. Keep loose accents sparse and intentional. A high triangle count alone cannot turn unrelated ribbons into that shape.

Start with the intended head, destination (NPC, editable player, baked try-on lab or character maker), permitted reference and scope of review. Read the current recipe and confirm which hair is actually loaded. Preserve saved characters, existing IDs and approved pictures. For a repair, keep a matched before view and fix the first stage at which the mistake appears.

**First draft.** Freeze one wearer and the camera grid. Name the crown, part and most distinctive tip or gap. Build a connected unpainted shell and compare the [target and current traces](references/workflow.md#measure-one-edit) before unwrapping. Move one named control, regenerate adjoining edges and recheck the protected opening in a second view. After export, [check actual scalp coverage](references/coverage.md) separately from visible backfaces at all three levels.

**Default cut only?** Check that wearer first. Show the requested angles and any relevant movement, then stop. State which changes still exist only in the editor or remain unverified in the bake. Leave other cuts out of the review and follow-up work.

**Proving a new method?** Read [the study and review procedure](references/workflow.md#choose-the-scope) first. Show one simple cut against the source and previous result. When review is required before rollout, stop there for approval. For an approved batch, show the full first pass promptly and leave refinements to the requested feedback. [Freeze the build](references/workflow.md#review) when the reviewer takes it to play.

- **New cut or large silhouette change.** Follow [the workflow](references/workflow.md) through sheet selection and the unpainted board. Use [tracing and shaping curves](references/curves.md) while writing the plan. See [the field guide](references/field-guide.md) for worked styles and practical aids.
- **Bald gap, hard corner, crossing, weak braid or bad tie.** Use [the curve guide](references/curves.md). Look in a second projection, then check the reduced mesh. For a fixed dark patch, missing ink, level-dependent noise or flat crown use [paint, lighting and reduction](references/paint.md).
- **Hair moves badly, reverts or never appears.** Identify the solver, loaded asset and level first. Follow [controls and movement](references/motion.md) and the corresponding [try-on](references/workflow.md#baked-try-on) or [maker](references/workflow.md#maker) export. A character maker icon, an editor card, a study board and a game asset are four different outputs.
- **Related work.** Use [reference generation](../generating-references/SKILL.md) for authorized sheets, [sculpting faces](../sculpting-faces/SKILL.md) for skull or expression changes, [fitting garments](../fitting-garments/SKILL.md) for hats and beards and [creating NPCs](../creating-npcs/SKILL.md) for casting.

Show the drawing and result together at matched angles, scale and crop. Name the destination checked and the biggest remaining difference. A still comparison cannot establish how a lock moves.

For SpacetimeDB changes to saved appearance, first inspect character creation and validation in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) and follow [networking](../spacetime-networking/SKILL.md). Preserve old selection IDs.

## Common mistakes

| Symptom | First check and fix |
| --- | --- |
| Random bent strips, disconnected bangs, a stripe around every lock | Hide paint and loose accents. Trace the continuous fan and its negative spaces first. Split at the notches, vary widths and curve both tip edges. Thickening a strand groom or thinning a sculpt leaves the wrong edge flow. |
| Chunky up close despite many triangles | Force the player's **near** level. Compare [silhouette and wireframe](references/field-guide.md#polygonal-edges) at portrait size. Spend rows on the turning sides and hooks. For steps confined to a painted line, check UV stretch instead. |
| Flat crown or clay-like glare | Check the painted marker, the broad round light and one broken band in [paint](references/paint.md). Keep the shared shader. A separate shine ring per lock makes the noise worse. |
| Bright patch under bangs or exposed skull | [Separate light from coverage](references/paint.md#forehead-and-scalp). Compare the same pose with the sun moved, then inspect the arch from below and the rear at the failing level. |
| Tail spikes in a turn or flickers while standing | Check actual baked parent links and weights. [Measure rest at 30 and 60 Hz](references/motion.md#smallest-discriminating-validation) as well as reversal. A clean turn can hide a branch that resets to the head every frame. |
| Hair switches but clothes disappear, selection resets or saving fails | Check the baked pair, `apart` and saved folder in try-on. In the maker trace the global wire ID, loaded file and server list separately. |
| The bake costs less but looks worse | Compare the same approved head, style and outfit in the editor and [baked viewer](references/workflow.md#baked-try-on) at LOD 0. Check the first broken contour, missing paint or motion kink before accepting a smaller budget. |
