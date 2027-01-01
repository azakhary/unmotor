---
name: furnishing-interiors
description: Open a Rivetland building, generate apartments and room layouts, model and fit furniture, repair doors, stairs, lifts and window views, test Interior Lab seeds or reconcile physical homes with the housing catalogue.
---

# Build the room behind the door

Read the latest requirements for the actual building. Identify the **placement**, exterior **asset**, interior **plan key** and any persistent **door or unit IDs** separately. A travel name, façade, catalogue listing and sleepable home can describe different things. Preserve approved addresses and occupied homes.

Before adding a place-specific file, read `skills/adding-to-a-place/SKILL.md` in the game and [choose its pack](../streaming-places/SKILL.md). For parallel work, [set the stopping point](../working-locally/references/workflow.md#respect-the-current-stopping-point) before starting workers. Keep an approved camera repair separate from floor plans still under review.

- [Planning, fitting and validation](references/workflow.md) covers the source map, seeded plans, unusual shells, circulation, prop recipes, Interior Lab and the release boundary.
- [Street views and streaming](references/windows.md) covers real rooms through windows, far views, camera, lighting, worker jobs and visual fault diagnosis.
- [Homes and ownership](references/housing.md) covers counting, listings, office geometry, review exports and address migration risks.
- [Field guide](references/field-guide.md) includes concrete planner examples and offline helpers for finding rooms and checking lift openings.

For an exploration, show measured blueprints, the current prop library and a proposed look from the same cameras before building. Keep any requested approval point between a pilot and a batch. For a repair, start with the reported door, floor, viewpoint and distance. Check the shared recipe and one other affected address before treating the defect as local.

Use one pure plan for the shell, openings, floor supports, furniture placement, interaction coordinates and server collision. Start with one actual unit-scale site. Check the smallest usable floor, tallest layout, public and private entrances, and one deliberate exception such as an empty lease. Preserve the walking path from outside through the door to the first useful object and back. A convincing cutaway is only one view.

## Common mistakes

- **Counting only places that already open.** Start with the intended buildings on the map. Reconcile each with the registered plan, actual street entrance and usable furnishing. Check [upper entrances and open exceptions](references/workflow.md#1-select-one-actual-building).
- **Trusting a label.** Inspect the returned purpose, wealth, bed and trade pieces. A failed fit can give you a different household. Compare [the same room across seeds and tiers](references/field-guide.md#from-one-camera-to-nine-seeds).
- **Fixing every door as a texture.** A ghost arch, speckled leaf, false room in a glazed door and solid wall over a lift have different owners. Use the [door and lift checks](references/field-guide.md#doors-and-lift-landings) before repainting.
- **Judging windows from the doorstep.** Compare across the street, moving sideways and looking back after entry. Check [which glass path and which room are ready](references/windows.md#2-know-which-glass-path-is-running). Keep balconies visible.
- **Widening a room to fix a camera.** [Measure the clear passage and camera arm](references/windows.md#5-walk-the-failure) through the tightest turn. For a report from inside, [frame the actual floor](references/field-guide.md#from-one-camera-to-nine-seeds) before showing the street.
- **Equating an empty lease with a missing room.** [Check the venue schedule and actual fittings](references/field-guide.md#check-a-venue-against-its-use), independent stairs, key and [resident rights](references/housing.md#follow-one-key-to-its-bed). Leave reserved spaces unoccupied.

## Related work

Work with [city building](../building-cities/SKILL.md) on the site and aperture contract. Use [interactive items](../interactive-items/SKILL.md) for working fixtures and [networking](../spacetime-networking/SKILL.md) before server changes, checking the corresponding [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) code first. Distinguish a visual review, local geometry rebuild, isolated multiplayer check and live migration in the handoff.
