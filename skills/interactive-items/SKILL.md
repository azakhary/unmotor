---
name: interactive-items
description: Add or debug Rivetland's E prompts, usable props and furniture, timed rewards, cabinet controls, inventory icons, bag cleanup, shops, equipment, ground drops, fishing and cooking. Trace acquisition, use, server validation, persistence and cancellation.
---

# Interactive items

Choose the smallest existing system that owns the outcome.

- **A stack or wearable** lives in the adventure catalog. Add acquisition, [icon](references/workflow.md#3-make-the-icon-and-preserve-the-bag), visible use and disposal rules together.
- **A place to act** can be an adventure node, quest use or ordinary unreserved E offer. For a reserved slot, shared animation, timed grant or private controls use the object scripts.
- **A dialog with its own rules** can open on [accepted use of a fixture](references/field-guide.md#a-mail-press-with-its-own-window) or [an explicit item action](references/workflow.md#add-a-verb-with-or-without-a-panel). Choose which state belongs to the visitor, the character and the world before designing controls.
- **An actor that transports somebody** belongs in [transport](../building-transport/SKILL.md). For objectives see [quests](../writing-quests/SKILL.md) and for stats and kill rewards see [combat and progression](../combat-and-progression/SKILL.md).

Read [workflow and recipes](references/workflow.md) and [worked examples](references/field-guide.md) as needed. Work from the game root and inspect `docs/README.md`, `docs/objects.md` and `docs/hud/bag.md` against the live code. Keep data IDs and save compatibility stable. For any SpacetimeDB implementation first follow [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first. Use [places](../streaming-places/SKILL.md) for location ownership, [interiors](../furnishing-interiors/SKILL.md) for fixture geometry and [UI](../recreating-ui/SKILL.md) for a new panel.

## Common mistakes

- **A test grants the item but E talks to a worker.** [Check competing prompts](references/workflow.md#when-e-does-the-wrong-thing) across the worker's shift, then approach on foot and press the actual key. Keep release and exit actions available.
- **The player clicks to look and loses something.** A normal click selects. Use explicit actions, optional quick cleanup and a [review of the original stacks](references/workflow.md#bag-and-shop). Cancel a stale drag or review. Dragging outside a shop never sells.
- **A whole pile vanishes on one tap.** [Show a small name and quantity over each 3D stack](references/workflow.md#ground-drops). Mark one with E. Keep rapid manual taps independent from automatic pickup of untouched kill loot.
- **A new item is listed but missing in play.** [Verify the source, actual seller or grant, bag and worn slots](references/workflow.md#equipment-and-existing-characters) on the requested character. A prototype, an atlas entry and a developer command each prove different things. Check packed icons against the approved style in a full bag.
- **The prop passes checks but blocks its intended use.** Walk the approach before settling the shape. A [cellar hatch](references/workflow.md#when-e-does-the-wrong-thing) opens in the floor. A [garden plot](references/field-guide.md#two-different-owners-on-the-same-ground) needs a clear way onto the soil. Fit the controls, effect and collision to that shape.
- **A second visit inherits the first one's controls.** [Bind callbacks to each accepted use](references/field-guide.md). Abort listeners on unload or failed load, let disconnection end the wait and re-read private state on return.

Finish the whole player loop. Demonstrate acquisition, recognition and use, the server change, what others see and a refusal or interruption. Give the [actual local start](../working-locally/SKILL.md), landmark, control and expected result. Identify offline, test-server and saved-character evidence separately.
