---
name: combat-and-progression
description: Design, balance and implement Rivetland abilities, targeting, creature camps and bosses, dungeon encounters, reward credit, loot, XP, stats, leveling and ghost recovery. Trace combat from input and animation through the authoritative result.
---

# Combat and progression

Work from the game root. Read the applicable checkout instructions and `docs/README.md`. Use `docs/adventure.md` for the intended learning curve, `docs/progression.md` for design history and current source for numerical and behavioral claims. The old dazed recovery description has been superseded.

1. Identify what may change. For a proposal, compare the existing behavior with alternatives and stop at the requested review. For a balance pass, state the player level, gear, opponents, space, duration and outcome. Simulate a comparable encounter with the [field guide and calculator](references/field-guide.md).
2. Follow the matching branch of the [implementation workflow](references/workflow.md). Distinguish a new skill from an animation change, a new species from another camp, and a progression change from a HUD display issue.
3. Before implementing any SpacetimeDB change follow [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first. Keep combat, rewards, recovery and profile changes server-authoritative. A local playtest is useful for presentation and does not prove multiplayer behavior.
4. For implementation, verify the changed path on the [requested local build](../working-locally/SKILL.md). Check contact and damage in motion, including a refusal or dodge, then follow any reward through the bag, level strip and reconnect. Preserve IDs, existing progression and loadouts.

For timing and visuals use [VFX](../authoring-vfx/SKILL.md), [human motion](../human-mocap/SKILL.md) or [animal animation](../animating-animals/SKILL.md). For rewards and quest gating see [items](../interactive-items/SKILL.md), [quests](../writing-quests/SKILL.md) and [route design](../designing-quest-routes/SKILL.md).

## Common mistakes

- **The right effect plays on the wrong button.** Trace the saved slot through the [move table](references/workflow.md#data-learning-and-input) before editing or retiring files. The basic combo, default R and Clear the Room are three separate actions. If several fit the description, identify the intended one before replacing anything. Rebinding a slot for a demo can conceal a mistake.
- **A smaller bar loses an action.** Map the existing keys and clicks before moving them. Check the [online billboard and live cooldowns](references/workflow.md#data-learning-and-input) with chat expanded and collapsed.
- **A skill works alone and vanishes during a combo.** Hold Strike, tap Throw during the first windup, release it, then inspect the next two orders. Test deliberate aim, cancellation and a miss separately. Use the [input checks](references/workflow.md#exercise-the-controls-in-motion).
- **The sword sticks or the ring promises more hits than it delivers.** Track blade travel past contact and count server blows and HP changes for five attackers plus an idle bystander. A local flash can prove neither damage nor target count. Treat a change to combat rules separately from approval of the art.
- **A reachable camp still forces a crowd fight.** Check [overlapping camps](references/field-guide.md#diagnose-a-crowded-road), level-adjusted aggro, roam and helpers. Walk the lines between targets with starter equipment. Check the kill, pickup and hand-in after a loss or reconnect.
- **A kill fills the bag directly or E takes the whole pile.** Spawn real ground stacks, label each one and retarget after each tap. [Test delayed and contested pickups](references/field-guide.md#close-the-loop-with-two-players) separately from untouched automatic loot.
- **Ghost mode shows grass through the hero or gives away living players.** Keep the person and portrait solid. Cross the reveal boundary from both sides on two clients and inspect names, map and effects along with bodies.
