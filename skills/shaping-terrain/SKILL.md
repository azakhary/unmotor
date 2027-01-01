---
name: shaping-terrain
description: Build or repair Rivetland's streamed landscape, from grayscale survey and world editor to roads, rivers, swimming, biome scatter, grass, map tiles and matching server collision. Use for terrain seams, distant vegetation, stale bakes or an impassable route.
---

# Shape the playable land

Start with the affected X,Z in metres, an approach direction and the desired change at walking height. Establish what the player should see, where they should stand and where they can leave. Record which checkout, world, scenery, fields and map editions the player actually sees. Keep the accepted survey, drafts and other authors' placements intact.

For a critique, identify the visible problem and competing causes in the supplied view. For a proposal, inspect the named reference when available and explain the trade-offs. Stop there when that is the assignment. If [studies](../generating-references/SKILL.md) or a lab come first, show the requested alternatives from the same camera before implementation. Leave approved features and work assigned elsewhere alone.

1. Read the [workflow](references/workflow.md) for the choice of source, bake order, terrain format, streaming and client/server checks. Use the [field guide](references/field-guide.md) for worked examples and inspection tools.
2. For a route, bridge, river, frozen lake, editor export or road material, use [water and roads](references/water-and-roads.md). For an ecosystem, tree model, crop, clearing or distant detail, use [planting](references/planting.md).
3. Change the smallest responsible source. A projected road, a bridge deck, a pathfinding link and a map stroke have different owners. For every distant silhouette, find the map position and follow it into the near model. If the skyline exists only in the reference painting, leave that horizon empty. The [lobby valley](../recreating-ui/references/lobby.md#one-opening-through-entry) has its own ground and camera.
4. Rebuild the affected outputs in dependency order, then traverse the change in both directions. Include one boundary, check local geometry against the authoritative one and distinguish data checks from an actual walk. Coordinate one shared bake and one focused visual check. If the owner reserves playtesting, give the exact route and what to watch for. Stop at the agreed handoff.

## Common mistakes

- **The climb disappeared but the walk still passes.** Specify the intended rise, low point and landing height before grading. Check those in the final metre posts and compare the [generated server samples](references/field-guide.md#take-a-survey). A matching revision alone can hide a missing grade.
- **A dry village lost its rain.** Separate floodwater, surface wetness and weather. Check the [settlement, approach and coast](references/field-guide.md#check-the-land-and-weather-together) in automatic weather by day and night.
- **Grass looks right in a demo and wrong at the well.** Check that exact patch in the served build with blades visible and hidden. Trace its field kind, soil, wind and wake through the [active renderer](references/planting.md#diagnose-grass-in-motion). A still misses a dead wind or a one-frame colour jump.
- **A crossing looks finished from above.** Check uphill road edges as the mesh changes, each shoulder on foot and wheels, the space under the deck and a swimmer's exit. [Check the separate surfaces](references/water-and-roads.md#walk-and-drive-the-approach) before changing movement limits.
- **Bronze patches look like bad puddles.** Isolate [sign reflections, relief and puddle shape](references/water-and-roads.md#make-a-wet-street) before repainting the road. Compare the asphalt between pools too.
- **The same patch of water, sand or grass keeps coming back.** Look from far away and from above, then [hide the repeat](../../docs/recipes/repeating-textures.md) in every layer.
- **A lake looks like metal or hides the swimmer.** Compare shallow and deep water in motion. Check [reflection, refraction and camera controls](references/water-and-roads.md#water-looks-metallic-or-swallows-the-swimmer) separately before changing depth.
- **Map markers float on blank paper.** Fetch the [current index and a visible sheet](references/workflow.md#fix-a-stale-or-blank-map) from the same origin. Check the revision and development server before rebaking terrain.
- **Removed trees grow back.** Put the exclusion in the [scatter bake](references/planting.md#edit-the-scatter-without-breaking-physics) and check dormant plots, placed trunks and server collision. Verify small targets remain visible in the grass.

For local assets follow [place streaming](../streaming-places/SKILL.md). For urban plans see [cities](../building-cities/SKILL.md), for climate see [weather and light](../weather-and-light/SKILL.md), and for public routes see [quest routes](../designing-quest-routes/SKILL.md) and [transport](../building-transport/SKILL.md). Before implementing any SpacetimeDB changes, follow [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first.
