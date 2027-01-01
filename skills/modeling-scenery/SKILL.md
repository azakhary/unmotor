---
name: modeling-scenery
description: Model, import, place and repair Rivetland scenery props, moving landmarks and architectural parts with Joinery, Sculta or Blender. Use for shape and material revisions, LOD, collision, GLB import, flicker, missed blockouts or mismatches between editor and game.
---

# Modeling scenery

Identify the object by its **asset** ID, its **placement** ID and its owning place. A change to a shared recipe can alter hundreds of placements. List the intended instances and explicit exceptions before touching the model. For in-world requests, follow the [board and checkpoint workflow](../working-locally/references/workflow.md#5-verify-and-hand-off) first.

1. Read the current art direction in `docs/README.md`. Establish which drawing, parts, dimensions and approach the owner chose. Carry later corrections into the brief. If [prop studies](../generating-references/SKILL.md) need approval, show the gallery and stop before modeling. Review [sky, lighting and ink](../weather-and-light/SKILL.md) separately. For a model-only review, show the isolated model at the matched angle before registration, wiring or playtesting.
2. Read [the workflow](references/workflow.md) for choosing an authoring path, pivot and bounds, setup, bake, mesh repairs and in-game checks. Use [the field guide](references/field-guide.md) for finding old models, shaping a family, fitting moving parts, cutting a cave, building rails or locating a seam.
3. Keep local content reachable through [its place](../streaming-places/SKILL.md). For a district pass, use [city building](../building-cities/SKILL.md) to coordinate arrival routes, transport, residents and performance. Check [water, slopes and map](../shaping-terrain/SKILL.md), [surface art](../authoring-textures/SKILL.md), [furnishing](../furnishing-interiors/SKILL.md) and [interactions](../interactive-items/SKILL.md) where the object touches them.
4. For integration, deliver a real object at a reachable location with consistent near and distant shapes. Say which placement, model source, repairs and generated data changed, which checks ran and whether collision and transitions were seen in play. Distinguish a local prototype, an editor draft and the saved world. Retain an accepted imperfection when the owner closes a pass.

If a moving object needs SpacetimeDB state, first inspect the comparable world entity in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) and follow [networking](../spacetime-networking/SKILL.md). Keep render detail in the asset.

## Common mistakes

- **Building from a rejected drawing.** Freeze work on the affected parts, keep the approved pieces and replace the superseded study wherever it guides construction. Check the new design against the setting and the latest exclusions at both detail levels.
- **Polishing a box.** Hide the paint. If a forge, church and lodge now look alike, rebuild their profiles, openings and working parts before adding trim. Compare one finished specimen, its steps and supporting bank beside the reference at walking height before multiplying it.
- **Leaving the old kit in view.** Inventory placements by ground area, including paths, steps and borrowed assets. Check both the generator and saved map. A clean search for the new prefix misses the old houses.
- **Making a moving part fit by pinning it.** Keep the approved motion intact. Fit the support around its measured sweep. For rope or laundry, constrain the attachments and let the strands or fabric bend under load.
- **Redrawing detail on approach.** Locate every distant silhouette on the map and walk towards it. Leave an empty horizon where a painting invents towers. Keep identical anchors across detail levels. Simplify framing, foliage and fittings without redistributing the survivors.
- **Blaming every flicker on overlapping faces.** Repeat the same small camera move. [Separate seams, cutouts, ink and lighting](references/field-guide.md#find-a-reported-triangle-in-the-world) before changing a shared shader.
- **Treating a clean mesh scan as a clear route.** Check the first step, last lip, adjoining terrain, headroom and doors with the player's full body. A bridge can flicker or catch a foot even when every individual model passes.
