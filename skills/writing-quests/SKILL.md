---
name: writing-quests
description: Write, critique and implement MMORPG quests, NPC conversations, board postings and branching choices. Use for distinct voices, dialogue edits, information and continuity checks, journal copy, quest state, Rivetland folk and adventure data, or diagnosing why a quest cannot be offered, tracked or finished.
---

# Write the job a player can actually do

Start one encounter before the job. Why would a player who can leave at any time come here? Name the person under pressure, the action the player can take, the clue they can see, the cost of helping and what the next meeting will be like. Read the project brief and current game rules. In Rivetland, check `docs/README.md`, `docs/adventure.md`, `docs/npcs.md` and one comparable authored job.

1. **Design or rewrite.** Use the [writing room](references/writing-room.md) for the cast, scene, response matrix and dialogue passes. It maps exact narrative and anti-slop skill names to self-contained techniques. If asked for dialogue first, deliver the complete script with branches for review before implementation.
2. **Check the premise.** Use the [field guide](references/field-guide.md) for a read-only dependency check and examples from the pie tins and Slate. Remove facts a speaker cannot know on a valid path. Read the shortest path again without optional questions.
3. **Implement or debug.** Follow [the workflow](references/workflow.md) from authored records to the compiler, server, conversation panel and journal. Choose ordinary topic branches or explicit orders. Preserve saved IDs, objective positions and choice outcomes. For SpacetimeDB changes start with [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first.

For timing and field placement, see [designing quest routes](../designing-quest-routes/SKILL.md). For an actual character, post, hours and movement, use [creating NPCs](../creating-npcs/SKILL.md). For items with behavior, see [interactive items](../interactive-items/SKILL.md).

## Common mistakes

- **An NPC has a pitch and the camp is marked complete.** Match every promised job to its authored and compiled ID. A `later:` note, a working door and a conversation can all exist without a playable quest. [Check the cast](references/workflow.md#open-the-cast) and follow each job from its public start through the reward. Report any shortcuts through travel or combat.
- **The first contact is just a job dispenser.** Ask a new reader who sent them, why this stranger would help, and what remains at stake after admission. Put the missing cause upstream. Give walk-ins directions to that lead.
- **A short rewrite loses the plot.** Compare changes side by side. Restore missing antecedents, evidence handoffs and distinctive dry turns. Cut the repeated explanation at the next desk.
- **A choice lives only in the text.** Write what changes on refusal, acceptance and leaving. Check the next conversation and journal for each outcome. Keep questions and jokes free of side effects unless the choice clearly says otherwise.
- **The catalog compiles but the conversation fails.** Try the important replies, services and hand-ins on the actual dialogue path. Verify that the intended interaction wins near other speakers and moving workers.

Hand back the starting level, prerequisites, first contact and a landmark from the correct approach. Separate draft, compiled records, button checks, multiplayer results and observed travel. If the user takes over playtesting, leave the requested local start ready, say which paths remain untried and stop automated play.
