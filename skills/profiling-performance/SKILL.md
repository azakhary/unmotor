---
name: profiling-performance
description: Diagnose Rivetland frame drops, stutters, late shaders, GPU overdraw, memory growth and heat. Use for code audits, local performance experiments, culling and batching changes, or checking that a faster renderer preserves the picture.
---

# Profile Rivetland

Separate four questions. Did the browser deliver a picture on time? Which work took the time? Does the machine sustain it? Does every actor move smoothly in that picture? A capped 60 FPS can hide a busy GPU. Remote players can freeze at a perfect 120 FPS.

1. Check the requested scope. For research or strategy only, compare the available evidence with this game's implementation. Give competing explanations, tools, a time and disk budget, and the result that would change the next step. Leave the machine alone. If asked to prepare the recorder and wait, stop before applying load. For a source-only audit follow the [regression review](references/rendering.md#review-a-regression-from-source). Keep a no-measurement instruction through a subsequent code pass until the scope changes.
2. For authorized measurements follow the [workflow](references/workflow.md). Reproduce the exact scene in motion, save an unchanged baseline and pick **one** probe that separates the leading explanations. Start with the largest unexplained cost. For heat rank short paired measurements first, then reserve the [sustained comparison](references/workflow.md#sustained-heat-on-macos) for a promising change.
3. Trace [rendering and first use](references/rendering.md) to the owner of the cost. Retain approved draw distance, art, weather, crowd, resolution and interactions. A diagnostic cut that visibly changes them needs a separate product decision to ship.
4. When play is in scope, validate the improvement, visual parity, startup time and first use. Compare a real fight and the reported route on the same build settings. Give raw units, scenario, sample duration, slow frames, unresolved gaps and limits of the evidence. For worked diagnoses and local analysis of a saved `perf.json` see the [field guide](references/field-guide.md).

Keep the PC frame budget of 8.33 ms on each of CPU and GPU separate from the usual 60 FPS cap. Recheck `docs/performance.md`, `src/app/pace.ts` and `src/storage/Preferences.ts` when the checkout changes. Read `docs/heat-plan.md` as experiment history.

Before changing SpacetimeDB for performance, inspect the comparable query, indexes and client subscriptions in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) and follow [networking](../spacetime-networking/SKILL.md). Record which work your measurement actually attributes to them.

For a game outside Rivetland, or a check by reading code alone, start with [Draw only what the player can see](../../docs/recipes/draw-less.md).

## Common mistakes

- **Calling a fast start a pass.** A laptop can meet the cap while spending its thermal headroom. Even 30 FPS reached high pressure in prolonged play. Audit submitted work per frame and per second early, then check clocks, watts and cadence over the reported duration. Treat other jobs and power mode as controls. They cannot explain away repeat reports on different machines.
- **Testing only the destination.** Record from the good first minutes through the real journey and return. Match the player's speed, pauses, turns and transport. If a synthetic run misses it, preserve that finding and analyze a real [player capture](references/field-guide.md#frame-gaps) before ruling anything out.
- **Accepting a cleaner counter with a worse picture.** Check the [actual problem asset](references/rendering.md#compare-the-actual-asset) and adjacent frames. A missing shader can make a scene much faster. Five clean views once missed black haystacks. A grass optimization blended shape but left a sudden change of color.
- **Trusting a probe's name.** The lab's `strike` presses item keys. Verify a hit, damage and the effect on screen. The FPS overlay's pass count is a fixed 3 or 4 based on UI activity. Trace actual passes and uploads.
- **Competing with the player.** [Coordinate heavy jobs](../working-locally/references/workflow.md#coordinate-the-machine) before starting. Have builders return code and stop. One person runs the lab at the agreed milestone. If the owner takes over testing, cancel your queued checks as well as active probes and verify your browser children exited. Give the working link, manual reload instructions and unverified items. A stop request supersedes an earlier overnight goal.

For a stall confined to remote motion see [multiplayer movement](../multiplayer-movement/SKILL.md). For shared outages [correlate the server timeline](../spacetime-networking/references/field-guide.md#correlate-the-server-timeline). Trace [storage growth](../spacetime-networking/references/field-guide.md#data-that-has-to-survive) before considering cleanup. For a download, visit or unload problem see [place streaming](../streaming-places/SKILL.md). For a new skill effect see [VFX](../authoring-vfx/SKILL.md).
