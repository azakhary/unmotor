---
name: designing-quest-routes
description: Research and design MMORPG starter journeys, returns to gated hubs, hunting grounds, roads and city handoffs. Use for WoW Classic pacing studies, travel and combat budgets, reference map comparisons, or diagnosing a misleading quest trail in Rivetland.
---

# Follow a new player from spawn to the next decision

Pin the start condition, destination, edition of the reference and scope of the request. Read the project's brief and its progression and adventure rules. In Rivetland these are `docs/README.md`, `docs/progression.md` and `docs/adventure.md`. For a feasibility question, return a [data and feature breakdown](references/workflow.md#scope-the-work) and stop there. Keep map, script and art approvals separate when requested. A local build carries no permission to release.

- **Reverse engineer a route.** Use [the Classic study](references/classic-study.md) for finding quest records, resolving conflicting links, counting repeated work and converting measurements. Reuse the method with a different setting, cast, problems and solutions.
- **Measure an existing area.** Use the [read-only surveys](references/route-survey.md) to freeze the current map and count playable contacts. The [field guide](references/field-guide.md) covers sampling, kill budgets and travel estimates.
- **Propose a journey.** Draw the shortest, ordinary and thorough paths through one ledger. Show the first thing a player can see, each decision, its cost and the invitation waiting on return. Include the player who went to town first. Offer a comparison map when space or timing is the design question. When mapping the player’s experience in a familiar settlement, compare [the approach, scale and changing access](references/gated-hubs.md) on paper first.
- **Build an adopted journey.** Take the ledger to [writing quests](../writing-quests/SKILL.md), [creating NPCs](../creating-npcs/SKILL.md) and [combat and progression](../combat-and-progression/SKILL.md). Check [discovery and guidance](references/workflow.md#check-discovery-and-guidance) in each state. Respect owner-led playtesting and identify any unwalked legs. For any SpacetimeDB work start with [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first.

## Common mistakes

- **The player arrives with no reason to stay.** Write the prior town’s invitation, what is at risk, why this contact helps and what the player earns beyond entry. Make that reason survive skipping all optional questions.
- **The guide is visible from the wrong gate.** Before moving buildings, [align both approaches](references/gated-hubs.md#work-from-the-walk-in) from the main entrance to the inner checkpoint at one scale. Mark the guide’s post, home and arena separately. Check the return after their shift or quest phase changes.
- **A finished camp still has nothing to do.** Match promised activities to enterable rooms, staffed posts, working interactions and rewards. Keep future job ideas out of the playable count. Trace [what happens on entry, exit and defeat](references/workflow.md#check-the-way-back), including the way out before the boss.
- **The animals are evenly spaced but the hunt is miserable.** Search neighboring areas for duplicate flocks. Sweep between homes, along the approach and out again. Protect exposed planting plots before removing trunks. [Repeat the field check](references/field-guide.md#change-the-world-and-check-the-right-number) on regenerated ground.
- **The trail is a flat ribbon or comes back after stopping it.** Use thin, hovering yellow 3D dashes. Clear the chosen route and pending search. Test another accepted job and a late result during the fade. Hiding the dashes in Settings leaves the quest tracked.

## Handoff

Return the starting directions, route choices, calculations and evidence for what changed. Label unknowns. A run with teleports proves little about what a newcomer notices, and an XP calculation cannot establish a session length.
