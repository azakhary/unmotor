---
name: authoring-textures
description: Author or repair stylized game textures with Nano Banana, UV layouts and calibrated PBR maps. Cover seamless swatches, painted atlases, normals, bump, roughness, height and masks through Rivetland Three.js baking, streaming and in-game review.
---

# From reference paint to a working material

Check the requested stage first. A source-only audit ends with findings and unmeasured risks. If concepts need approval, show the [prop gallery](../generating-references/SKILL.md) with scale, reuse and proposed budgets before modeling or painting maps. Separate [sky and outline comparisons](../weather-and-light/references/lighting.md) from material work. Preserve accepted features and leave other owners’ work alone.

Trace a visible face to its mesh, UV convention, shader, loader, packed channels and authoring source before generating anything. Separate a material problem from missing geometry, lighting, LOD or postprocessing. Reuse an existing finish with the right tint and scale when it matches.

1. Use [the production workflow](references/workflow.md) to choose scenery, terrain, character or unique art. Record the physical period, orientation, expected distance and which channels the renderer consumes. Consult the project instructions and brief. For a place-specific finish follow [streaming places](../streaming-places/SKILL.md) before making files.
2. Take a dry, evenly lit color swatch or registered views from authorized references. For new art use [reference generation](../generating-references/SKILL.md) and the [map prompts and UV recipes](references/materials.md). If the user wants Nano Banana art, get a representative painted set before scaling up. Use code for exact layouts, registered masks, physical derivatives and packing. Keep the selected color immutable. Distinguish a painted stain from a physical recess.
3. Check seams, registration, channel ranges and normal direction before packing. [The field guide](references/field-guide.md) gives practical examples and tools. Bake only the relevant family into scratch first. Confirm the runtime importer, shader and geometry agree on row order, units, orientation and color space.
4. Respect the requested review stage. For a pre-integration inspection, show the matched reference beside the isolated shaded model, topology, UVs and individual material maps. Wait there if approval is required. Keep model-only reviews out of the game. For a game pass, inspect the encoded result close up, at playing distance and in motion under changing light. Check first arrival, reuse and memory. Report what was actually rendered and which views remain untested.

Keep maps in the asset pipeline. If a dye or finish adds persistent SpacetimeDB state, first inspect the corresponding item path in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) and follow [networking](../spacetime-networking/SKILL.md).

## Common mistakes

- **More detail made the scene busier.** Carry a game frame, the approved palette and exclusions into each new batch. [Check the silhouette and simplify repeats](references/workflow.md#1-trace-the-consumer) from the player camera before adding another surface.
- **A seamless swatch still makes a checkerboard.** Look for repeated stains in a long view. Repair the master first, then use [hex tiling and macro variation](../../docs/recipes/repeating-textures.md). For stains that slide as the camera moves, [check the projection](references/field-guide.md#5-breaking-repetition) independently of the bond.
- **A sharp source looks blurry or flat.** Confirm the actual build, near mesh, full layer and light path before enlarging the image. Check [arrival and sampling](references/workflow.md#7-acceptance-and-diagnosis).
- **Gold patches on wet asphalt or the wrong color under grass.** Isolate the mirror or blades at the same camera before changing a dry tile. Inspect damp asphalt between pools for glitter. Follow [roads and fields](references/field-guide.md#6-roads-and-fields).
- **Generic lids, stains on skin or a disappearing hem.** Compare clay, unlit paint and the reduced mesh in motion. Alpha can encode coverage, roughness or an anatomical mask. Use the [character checks](references/field-guide.md#7-skin-and-cloth).

For shape and motion see [scenery](../modeling-scenery/SKILL.md). For a location see [cities](../building-cities/SKILL.md), [interiors](../furnishing-interiors/SKILL.md) or [terrain](../shaping-terrain/SKILL.md). For costume fitting see [garments](../fitting-garments/SKILL.md). For screen sprites use [UI](../recreating-ui/SKILL.md). For effect masks use [VFX](../authoring-vfx/SKILL.md).
