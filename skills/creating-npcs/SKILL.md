---
name: creating-npcs
description: Design Rivetland NPCs, make a numbered roster and reusable parts boards, cast faces and professions in the NPC Lab, pack crowds, author city or village schedules, and diagnose swapped, missing or unreachable residents.
---

# Create a resident

Start with what the player needs to recognize at walking distance, where and when they can meet this person, and who needs to download them. Match the named location to its landmarks and latest approved brief. Check the requested [stopping point](../working-locally/references/workflow.md#respect-the-current-stopping-point) before opening a lab. For a design study, present the evidence and plan before any build.

1. Choose a system. A city resident lives on the city's transit clock. A named quest contact, shop, patrol, or talking prop usually belongs in village data, even inside a city. An enemy needs [combat and progression](../combat-and-progression/SKILL.md) as well. A player with interchangeable equipment belongs in [shaping bodies](../shaping-bodies/SKILL.md). Keep [local filming companions](references/field-guide.md#local-filming-companions) separate.
2. For replacements, inventory the current cast first, including [pilots](references/field-guide.md#two-pilots-who-could-be-brothers) and clerks. For a new ensemble, follow [the roster review](references/field-guide.md#choose-people-before-parts). Show one mixed numbered grid, freeze the selected IDs, then compare just those people against stock on four separate parts boards. Respect each requested review before modeling or integration. For a single approved design, start at [the job](references/workflow.md#start-from-the-job).
3. Keep the picture number, recipe filename, body kind and palette, and actor ID distinct. A recipe supplies a look. The actor has a routine and dialogue. Each player's quest state can change whom they see. Compare the [cast in character](references/field-guide.md#cast-the-role) before a crowd bake.
4. Plan the [meeting and return](../designing-quest-routes/references/gated-hubs.md) before assigning coordinates. Give residents real destinations and [schedules](references/workflow.md#schedules). Keep [crowd packs](references/workflow.md#distribution) with their [streamed place](../streaming-places/SKILL.md).
5. [Verify](references/workflow.md#verification-and-failure-isolation) the intended body, peak shift, nearest interaction, time boundaries, pack residency and return trip. Report which source rows, generated files and actual clients you checked. Treat a preview, local server refresh and release as separate operations.

Before any SpacetimeDB implementation, follow [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first. Keep saves intact and use an isolated world for changes to generated schedules or server data.

## Common mistakes

- **Same face under different hats.** Compare unadorned close-ups. Choose distinct sculpted heads, borrow individual regions, then vary brow, eye and lip drawings. Model the beard in profile. Give children their own heads and proportions.
- **A correct portrait over the wrong body.** A lineup can repeat the same lookup bug. Check the actual packed name and palette against the actor row, never a second hand-ordered list. See [fault isolation](references/field-guide.md#fast-fault-isolation).
- **One busy square, empty streets.** Count people by street and hour before increasing totals. Check homes, activities and reachable pavement in each [quarter](references/workflow.md#city-streets).
- **The village turned into a fair.** Keep the quiet yards and gaps between encounters in the approved study. Add a working trade, a conversation or a delivery before adding spectators.
- **The first visit stutters.** A steady shader count can hide a large outfit upload. Compare the [first and return visits](references/workflow.md#verification-and-failure-isolation), including staff who appear only indoors.
- **Another export after acceptance.** Once the user accepts the look and asks to wire it in, finish that work and hand over. If they reserve playtesting, leave it to them. Report any remaining export, stand-ins and unchecked motions accurately.
