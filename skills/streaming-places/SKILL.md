---
name: streaming-places
description: Package Rivetland content for one location, add a new place or scripted room, stream distant LODs and nearby resources, or investigate unexpected downloads, arrival hitches, unload leaks and places check or budget failures. Use before adding even a single place-specific prop, effect or file.
---

# Stream places in Rivetland

When a player starts in Ash Mill, keep Goon City's detailed models, residents, shows and room scripts out of the first download. Its tiny visible horizon has a separate cost. Route every place-specific dependency through `src/places/<place>/`. A model recipe or interior planner can live beside others of its kind if only its place imports it.

- **For an audit**, state that you are investigating and whether any files have changed. Trace [downloads and resident costs](references/field-guide.md#why-did-ash-mill-download-a-city), including workers. Separate measured sizes, estimated growth and proposed changes. Keep implementation separate until requested.
- **For code only**, carry the [testing limits](../working-locally/references/workflow.md#respect-the-current-stopping-point) into follow-up optimizations. If parallel work is requested, split by pack and give one owner the shared registries. Defer bakes, checks and play until the agreed milestone. If the user takes over testing, stop your runs and give the exact unverified route.
- **Before authoring**, read `skills/adding-to-a-place/SKILL.md` in the game checkout. Find the real placement, asset owner and nearest example. [Choose an owner](references/workflow.md#choose-an-owner) and [register the pack](references/workflow.md#register-the-pack). For construction see [cities](../building-cities/SKILL.md), [scenery](../modeling-scenery/SKILL.md) and [interiors](../furnishing-interiors/SKILL.md).
- **For behavior**, [check the anchor](references/field-guide.md#work-a-room-from-placement-to-teardown), then use the [room lifecycle](references/workflow.md#give-one-room-behavior). Build hidden, rehearse every state, update without first-use creation and dispose on departure or aborted load. For shared outcomes or an instance transfer start with [networking](../spacetime-networking/SKILL.md) and inspect the relevant [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) source first.
- **For streaming failures**, trace [the arrival path](references/workflow.md#trace-what-loads-and-when), [instance transitions](references/workflow.md#changing-worlds) or [distant scenery](references/workflow.md#bake-the-distance). For hitches use the [actual travel route](references/field-guide.md#travel-proof) and [performance tools](../profiling-performance/SKILL.md).
- **Before handoff**, run only the permitted [ownership, budget and travel checks](references/workflow.md#verify-the-result). Give the pack name, when it downloads, what stays resident, what is freed and what remains unverified.

## Common mistakes

- **Small bundle, expensive city.** Count the worker copy, deferred binaries, character bodies, texture layers and uploads. Compare startup and the visit separately. Never add to `data/places/lent.json` to silence the checker.
- **A room works in the editor alone.** Draft Playtest loads all models and rooms. Check the published cell and skyline, both ID prefixes and the browser registry. Put the script import inside the room builder.
- **A shop looks flat until the door opens.** Check [closed glass](references/field-guide.md#street-windows) from across the street. Rank rooms by their visible panes' screen share and blend each room in as soon as its own visible sections are ready.
- **A roof or flower bed changes shape on approach.** [Compare both levels](references/workflow.md#check-a-visible-swap) at the same camera position. A repeatable seed can still produce two layouts. Check older placements as well as new models.
- **Towers appear over empty land.** Check the bearing against the map. Every silhouette needs a reachable object, even when filling a gap would match the concept.
- **A first turn hitches far from the change.** Turn through 360° from a distant overlook. Trace the new program or upload to its actual mesh, including reflections. Rehearse the real far material before it is seen.
- **A fast teleport masks a slow ride.** Repeat the player's route and return to the same view. Separate travel, first visible use and the period after cleanup. A peak during the retention interval cannot establish a leak.

`docs/places.md` explains the architecture. Resolve drift against `src/places/contract.ts`, `index.ts`, `at.ts` and `nearby.ts`.
