# From a world object to an inventory action

[1. Identify the owner and design the transaction](#1-identify-the-owner-and-design-the-transaction) · [2. Add a real item](#2-add-a-real-item) · [3. Make the icon and preserve the bag](#3-make-the-icon-and-preserve-the-bag) · [4. Bind the physical controls](#4-bind-the-physical-controls) · [5. Time an animation and grant a reward](#5-time-an-animation-and-grant-a-reward) · [6. Build a custom dialog or minigame](#6-build-a-custom-dialog-or-minigame) · [7. Extend fishing and cooking](#7-extend-fishing-and-cooking) · [8. Validation sequence](#8-validation-sequence)

For a new item read 1–3. For a fixture read 1 and 4–5. For bespoke controls use 6. For fishing or crafting read 7. Finish with 8. Paths refer to the game checkout.

## 1. Identify the owner and design the transaction

Write one success case and one interruption case before adding data. For example, filling a container takes 2.4 seconds, costs no currency and yields exactly one stack unit only if the pump remains reserved and the bucket still fits. Drinking consumes one even when full because the catalog explicitly opts in. A player leaving early receives nothing.

| Need | Existing ownership |
| --- | --- |
| Sell, equip, eat, drink, use a tool or acquire an item | `src/adventure/types.ts`, `catalog.ts`, `server/src/adventure/{orders,items,record,gear}.rs` |
| Replenishing resource or personal quest pickup | `nodes` in `data/village/<place>/adventure.json`, `nodeReady` and `gather` |
| Quest lever, one-time chest, inspection or passage | `uses`, `tools/village/check.mjs`, `src/adventure/fixtures.ts` and `server/src/adventure/orders.rs`. Check dungeon and scripted branches. |
| World prompt without a reservation | Offer through `src/interact/index.ts` or the local `PlaceWorld.offer`. Omit `act` on refusal. |
| Lock a specific object's controls, animate nearby players, sit, sleep, pump or operate a cabinet | `src/objects/`, `tools/objects.mjs` and `server/src/objects/` |
| Recurring state per owner at the same physical plot | Inspect `server/src/objects/farm.rs` and `src/farm/`. Keep persistent crop state separate from the current user of a prop. |
| A player places something others can read | Trace the preview, ground ray and cancel path in `src/boards/`, the editor in `src/ui/boards/BoardDialog.ts` and account ownership in `server/src/boards.rs`. |

A held quest use in seconds and a timed object use in milliseconds have separate semantics. Inspect the reducer before choosing. For a generic timed grant with an authoritative deadline use `object_timer`. Do not hand out a second reward from a parallel quest offer. For a quest use with `prop` and local `at` coordinates the compiler transforms them by yaw and scale. Missing scenery can leave the use and dependent quests waiting. Check its resolved position. Repeatable `uses[].gives` need a quest gate, `once` or unsellable unique loans.

### When E does the wrong thing

1. Trace `interact.add` and `interact.bind` in `src/main.ts`. For ranked offers, `src/interact/index.ts` selects the highest rank, then lowest distance plus facing penalty (up to 2 m), then first registration. Ordinary fixtures use 0, ground loot uses 1, and `ENGAGED` (10) protects actions like getting up. The capture listener consumes the winning action and stops propagation. A refusal without `act` can win the prompt and leave E to another listener. Aboard, only engaged offers survive and E stays captured. Check typing, modal input, board placement, teleport and dungeon gates. Keep the underground exit reachable beside loot.
2. Check the candidates **before** ranking. `src/places/index.ts` and `src/places/at.ts` each forward their first available local offer. Keep local ranges distinct or resolve competing candidates at the source. `src/village/index.ts` offers a tap use only if strictly closer than the speaker. When E remains free, its key listener handles held actions and conversation. In `src/village/uses.ts` check `sharesKey` and the alternate job. A release under 0.3 s can talk or switch jobs. Holding commits the selected work. Test release, blur, unmet objectives and both jobs.
3. A **gather node** is separate from ranked ground loot. In `src/creatures/index.ts`, check quest demand, `nodeReady` and terrain readiness. In `src/creatures/hunt.ts` check the shown fraction (at least 0.4) and nearest eligible node. Gather runs after the key listeners only if `defaultPrevented` is still false. A nearby worker can take E even when the player stands on a packet. A click or direct `gather` call skips that conflict. [Screen the walking routes](field-guide.md#check-a-pickup-against-a-shift), move an obstructed pickup clear where possible and repeat E at the problem time. Avoid another key listener or a global priority change for one placement.

For a cellar entrance, match the village use's `dungeon` to the plan in `data/dungeons/`. Follow `src/dungeon/{format,portals}.ts` and `src/dungeon/look/portal.ts`. Omitting the entrance shape gives a floor hatch. Its leaves reveal a small horizontal effect only after opening. Reserve `round` for an upright mouth. Walk through the actual house door at night, find the closed lid and E prompt, open it, confirm descent, check camera clearance and return. Rehearse the concealed effect and the inside exit with real draws.

## 2. Add a real item

1. Find the owning ID range in `data/village/places.json`. Append a free permanent item ID in `data/village/<place>/adventure.json`. Keep shared items in `data/village/bestiary.json` and fishing items in `data/fishing.json`. Do not edit `data/village/built/catalog.json` or generated Rust directly. Avoid renumbering existing quests or items. Search references in sales, objectives, drops, outfits and scripted grants before changing a meaning.
2. Copy the closest valid row and set every numeric field, including zeros. This existing Ash Mill row is a schema example. Choose a new ID and icon for a different item.

```json
{
  "id": 38, "name": "Water Bucket",
  "detail": "Drinking uses one bucket, even at full health.",
  "icon": "water-bucket", "kind": "food", "action": "drink",
  "whenFull": true, "rarity": "normal", "stack": 5, "level": 1,
  "attack": 0, "armor": 0, "hp": 0, "heal": 15, "buy": 0, "sell": 0
}
```

3. Check `tools/village/check.mjs` for constraints. The current ordinary kinds are junk, quest, ticket, food, weapon, armor and trinket. Rarities are normal, fine and rare. Stack is 1–999, level 1–60. Attack, armor, hp, heal, buy and sell are integers from 0 to 100000. Sell cannot exceed a positive buy price. Only food, including drink, has positive healing. Quest goods cannot be sold. Tickets require a positive price, zero sell, no slot and ordinarily their own icon. Unique items use `unique: true` and stack one. Verify ownership in both bag and outfit.
4. `slotOf` defaults weapon to main, armor to chest and trinket to trinket. Wearable items stack to one. Match slot and hands in `data/village/wardrobe.json`. Two-handed main equipment conflicts with off hand. Verify that displaced pieces fit the bag before committing a swap and recalculate stats. `glide` values skis and skates require feet.
5. Make the item obtainable. Add stock to a real NPC's `shops` row and give it a positive buy price, add it to a legitimate quest or creature drop, register a node or grant it from a server script. A unique quest reward can block hand-in for an existing owner and fails validation. For a new or moved seller update `folk.json`, its role and route, and refresh `npm run village:folk -- <place>`.
6. Respect ownership and capacity. `record::add` and `record::take` operate on bag stacks. For a multi-step trade work on a copy, take inputs, fit outputs against the resulting capacity, recount quest progress and save only on success. Check unique ownership, reserved goods and currency through the relevant domain helpers. A bag with all 20 slots occupied can still fit compatible partial stacks.

### Equipment and existing characters

- For [garments](../../fitting-garments/SKILL.md), start from **every approved family and dye** across the older game set and newer lab set. Compare that list with the packed meshes, wardrobe looks, catalog IDs and actual acquisition. Starting from the game catalog alone hides an omitted collection. Starter lists apply to new characters. Compare the worn model on each affected body in the selector, portrait and world.
- For a requested development button, `src/dev/GiveCheatCommand.ts` calls `give_item` for the active character's bag. `give clothes` selects one per missing garment family. Filtering can select several colors. Try the button and equip from B.
- For an authorized **named local character** grant, go straight to the requested local module, character, worn slots and spare bag space. In `server/src/adventure/orders.rs`, `give_to` requires both `playtest-cheats` and keeper access. Send only missing wearable IDs already in that module's catalog. `gear::receive` fills empty worn slots first and can silently skip unknown IDs and overflow. Re-read **both** stores and report any IDs still missing. Preserve existing possessions and never repeat the whole batch blindly. Installing a button alone changes no character.
- Before removing a look, trace rewards, stock, the renderer and old saves. `Hero::tidy` in `record.rs` can remove unknown stacks and clear weapon, armor and trinket. `Outfit::tidy` in `gear.rs` can clear the other slots. Preserve IDs or agree on replacements or compensation before cleanup. On a disposable legacy character compare worn and carried items before and after reconnect, then render the result. Report code inspection separately if the old save was never exercised.

For a purchasable activity, start at the seller as an eligible first-time player with enough pennies. For example, trace `data/village/skeld-lake/adventure.json` from the shops to the boots slot (`feet`), buy the skis or skates, equip with B, ride on the appropriate surface and check duplicate refusal. A display rack or an inspector grant skips the step the player needs to find. For a [ferry ticket](../../building-transport/SKILL.md), match the configured departure seller and direction, refresh the prompt when the bag changes even while standing still, and verify no charge on early exit and exactly one ticket consumed at departure. Free trams need no ticket. Lake admission uses its own booth and permanent character permission.

### Add a verb with or without a panel

`src/adventure/catalog.ts` resolves `actionOf`, giving gear Equip and food Eat unless overridden. `tools/village/rust.mjs` generates `ItemAction` entries from that same resolver. Use `drink` for a drink. Leave `whenFull` absent for ordinary food. The 20-second cooldown for food and drink is shared during combat in cooldown slot zero. `snackRefusal` and `snackUntil` should agree with `items.rs::consume` at full health and when combat ends.

For a new verb, update the Item type, validator allowlist and allowed source/kind combination, action resolver if necessary, Rust enum in `server/src/adventure/data.rs`, dispatcher in `items.rs`, `src/network/adventure.ts` and `src/adventure/fake.ts`. The current `hold`, `bait` and `open` actions are fishing-specific. Do not repurpose them for general goods without extending their server dispatch. Keep the intent minimal. For a simple use the caller supplies only the item ID. For a choice panel open the preview locally, then send only the chosen operation, stable target and applicable revision. Recheck ownership and preconditions when committing. Avoid consuming a unit twice by treating preview as use.

Wire the label, refusal, detail, busy state, success feedback and shortcut eligibility through `src/ui/adventure/Bag.ts`, `ItemMenu.ts` and `kit.ts`. Recheck selection before acting. `src/ui/action/ItemRow.ts` consolidates duplicate food stacks by ID, sorts by healing then ID and shows at most four. A new item absent there may simply rank fifth. Inventory and shortcuts must call the same operation. Never expose an unsupported action solely because the detail panel has room for a button.

### Example — let the player read a quest letter before handing it in

Give the letter a `kind: "quest"` row with zero sale price, its own node and one [quest](../../writing-quests/SKILL.md) objective with `kind: "gather"`, `personal: true`, the letter item ID as target, a label and count one. Follow `Hero::gather` in `server/src/adventure/record.rs`. A personal collect objective instead requires ordinary goods and can put the pickup solely in the quest basket. Verify the actual stack on receipt.

For a read-only panel, keep the letter's `action` unset. In `Bag.ts` expose a local Read choice for the selected letter in single-stack mode. Route both the button and the context menu to one handler. Recheck `selection.sync(hero)`, item ID and current possession, then open retained dialog content. Check `ItemMenu.ts` before adding choices because it has two rows. Close or invalidate the panel if the item disappears. Do not dispatch `adventure.use` on open. The existing validator rejects a custom `action` on quest goods and `open` is a fishing action. `cleanup.available` measures disposable copies, so it returns zero even for a readable quest letter.

Leave removal to `Hero::finish_with_bonus` and `drop_leftovers`. Test read, close, reread, abandon, reacquire, hand in once and revisit. If a reply changes quest progress, give that choice a server operation checking the current character, active objective, ownership and previous decision. Send the choice on confirm only. Keep a required hand-in copy until the quest consumes it.

## 3. Make the icon and preserve the bag

For original inventory art use the game's [Nano Banana workflow](../../generating-references/SKILL.md) unless directed otherwise. Inspect the current masters and row-major names in `tools/hud-village.mjs`. Supply a labelled layout for identity and a finished, approved sheet for style. If the whole look was rejected, use the old sheet only for subject, order and identifying details. Pilot the cleaner anime finish on a small set beside neighboring items at bag size before repeating it. Check the requested scope across supplies, clothing, weapons and quest goods.

Save the square master as `docs/hud/village/inventory/<name>.jpeg`. Add a unique list entry such as `["inventory/copper-flask", "copper-flask", 1]` for one cell. Default five-column sheets require 25 names. Match explicit widths on other sheets. Preserve existing icon keys. The cutter processes the whole list even in item-only mode.

Example brief for an original icon sheet

> Place one object centered in each square of a five-by-five layout, ordered left to right then top to bottom according to the supplied list. Use a uniform pure magenta background including the holes in handles. Leave a generous unbroken gap around every object. Omit grid lines, text, frames and cast shadows. Draw clean dark contours, simple readable silhouettes, bright local colors, hard cel shadows and small controlled highlights. Avoid magenta on the objects. Preserve each object's distinguishing material, shape, species and color.

Check every cell for semantic substitutions. A bright red toadstool is a poor match for a brown edible mushroom even when it reads well at thumbnail size. The tool rejects empty or edge-crossing silhouettes, keys the background and centers a 116 px maximum extent inside a 128 px PNG. Repair clipping at the master and check for internal magenta or missing highlights. Run

```sh
node tools/hud-village.mjs --items
npm run build:atlas
```

Inspect `assets/raw/ui/items/<icon>.png` and the final atlas in the dark bag, hotbar and merchant window. Compare authored icon keys with the merged catalog after regeneration. `tools/village/check.mjs` can substitute a similar picture when one is missing. Preserve the shared penny and bag art, check unaffected aliases and keep unrelated wardrobe masters intact.

### Bag and shop

For a question about throwing things away, check the current `Bag.ts`, `ItemMenu.ts` and `clear_bag_items` first. In the ordinary bag press **B → select a disposable stack → Drop → review quantity → confirm**. This puts goods on the ground where another player can take them. A protected or fully reserved stack has no disposable copies.

For a requested interaction study, use the game's four-by-five grid, live figure and item art with disposable state. Compare selection and optional quick cleanup on the same inventory. A standalone HTML study ends there until integration is requested. Leave its reset, undo and merchant switch out of the game.

1. Enter with **B**, then try **E → merchant → Show me your wares → Sell**. `src/ui/adventure/Shop.ts` reuses `Bag.ts` for selling. Click only selects, right-click offers valid actions, and explicit buttons execute or review them. Use `bag/Buttons.ts`, which scales the selector's `src/ui/lobby/Plate.ts` for actions, quantities and confirmations. Keep its metal corners, hover and disabled states. Round action buttons were rejected here.
2. In `bag/BagSlot.ts`, Pixi can send pointer-up to the destination before pointer-up-outside to the source. Only the original slot and pointer may finish the gesture. Check drag onto matching worn gear, worn gear back to grid, wrong slot, cancel and drag outside the ordinary bag for **Drop** review. Neither the destination's old item nor a second click should run. Use panel coordinates at reduced scale.
3. Ctrl/Cmd toggles and Shift selects a range. Quick cleanup replaces the figure with a quantity list. Select junk skips raw fish and usable tools, lures and boxes. Try seven stacks across pages and a stack of seven with three reserved. Four are disposable, freeing zero slots. Check quantity edits, proceeds, slots freed and cancellation. Escape backs out of drag, review, cleanup or selection before closing.
4. `selection.ts` tracks original indices, including duplicate item IDs. `Selection.sync` invalidates on changed stacks, worn gear or disposable counts. Recheck before use or submit and clear stale carries, menus and reviews. HP or purse changes alone should leave selection intact. `src/adventure/cleanup.ts` protects quest items, tickets, gated gear and the earliest copies needed after counting personal pickups. Keys and worn gear are separate.
5. Send the original slot, expected item and requested count per stack. In `orders.rs::clear_bag_items` and `record.rs::clear_slots` reject duplicate slots, stale IDs, invalid counts, protected copies and overflow before compaction. One invalid row cancels the batch. NPC zero drops on firm ground for no proceeds. Sales require a real nearby merchant and positive sell values. Recheck stock, funds, uniqueness and capacity for purchases. Try a departed merchant, refusal and reconnect.
6. Opening B or J should free the pointer immediately. In `src/main.ts` and `src/ui/UiLayer.ts` use `dialogOpen` for cursor access and `modalOpen` for blocking movement. Walk with the ordinary bag open, switch windows, close by button and shortcut, and verify previous camera control and the next attack.

**Housing keys** come from `src/housing/keys.ts` and `src/ui/adventure/KeysPane.ts`. Try **B → Keys → Show on map** with blue viewing and gold home keys. Walk to the street door and follow the indoor floor map to the flat. Check expiry with the blue key's menu open. A landlord's gold key cannot override a tenant's rights. Keep letters at the office. Follow the [property book example](../../recreating-ui/references/field-guide.md#5-a-book-that-turns-without-resizing) for the fixed spread, curved pages and plain plan. Measure mid-turn frames, idle rendering and return to play after damage or displacement. Simulation must continue while background drawing rests.

### Ground drops

Confirmed drops and creature loot create real expiring stacks. Follow `server/src/adventure/drops.rs` through `src/adventure/{drops,pickup}.ts`, `src/creatures/{dropModel,loot}.ts` and `src/ui/adventure/DropNames.ts`. Check the model chosen by icon, including the generic fallback. Show a small rarity-colored name, quantity and a single E on the nearest eligible visible stack. Avoid a second panel of icons.

| Origin | Manual pickup | Automatic pickup |
| --- | --- | --- |
| Bag | Public immediately within 3 m | Never |
| Ordinary kill loot | Owner within 12 m. Others within 3 m after 15 s | Untouched owner loot within 8 m from 1.2 s until just before 15 s |
| Quest kill loot | Owner only while needed | Same owner window, recheck need |

Expiry is 120 s. Exclude pending IDs and advance the highlighted target immediately. Three quick taps with a 400 ms reply delay should claim three distinct stacks. Leave the rest of a manually started pile for further taps. A new kill can still fly in automatically.

Race two players. The server checks claim, run, floor height, sight, doors and room per stack. Transfer the whole stack and remove its row in one transaction. Leave what cannot fit on the ground. A full bag can still fit a matching partial stack. Animate flight only on `drop_taken` to the winner. Expiry and streaming out remove the model quietly.

## 4. Bind the physical controls

Use `data/objects.json` for general kinds. For a place-specific interaction follow `skills/adding-to-a-place/SKILL.md` and put `readKinds(...)` in the local `RoomPack.objects`, as in `src/places/goon/rooms.ts`. The exporter reads all packs under Node. Keep browser UI out of the data module.

For a hypothetical two-pump installation with existing map placements, extend the **existing** pump definition. The relevant fields would be

```json
{
  "right": "anyone", "reach": 1, "front": true, "durationMs": 2400,
  "placements": {
    "courtyard.pump": { "turn": 1 },
    "garden.pump": { "turn": 0, "half": [0.45, 0.5] }
  },
  "words": {
    "use": "Pump water", "leave": "Stop pumping", "thing": "Pump",
    "taken": "Pump in use", "refused": "You cannot use this pump"
  }
}
```

- `assets` covers all instances of a model, `placements` overrides for a map ID, `fixtures` names furniture in room plans. Prefer one binding on an asset when appropriate. Do not introduce overlapping scripts for the same control. Keep object ID separate from the local fixture index. Moving furniture changes its derived ID, so plan how persisted state will continue to resolve.
- In `src/objects/kinds.ts` reach is 0.4–2 m from the edge. `front` gates the control side. `turn` is quarter turns from local +Z, `half` is control half-width and center-to-face distance, `y` is foot elevation relative to the model base, `swims` permits swimmer access. Use the actual handle side, not the bounding center. Verify the same values in `placing.ts`, `reach.ts` and Rust `within_reach`. Probe one storey above, behind, around the corner and while swimming.
- Rights can be anyone, visitor or resident. Respect `src/housing/standing.ts` and `server/src/housing/rights.rs`. A tenant can sleep in the rented home, its owner cannot while it is let. Visitor access alone does not confer resident rights. A standing interaction has one slot. Only seated or lying furniture uses explicit `places`. Match x as a fraction across the width, z from the back edge and y above the floor. Check pillow, length, foot direction and clearance for each berth. `src/objects/rest.ts` poses the rendered actor while the authoritative player remains on the floor.
- For an open-ended interaction **omit** `durationMs`. Explicit zero fails the input validator. Timed interactions require a positive integer. `nearby.ts` populates nearby bitECS usable entities. Route accepted state through `src/network/objects.ts` and `src/objects/using.ts`. Reuse `createObjects` offers instead of listening for E separately.

For beds, check both sides by the wall, the observer's pose and the local view past posts and walls in `src/player/bedside.ts`. Verify E to wake, movement afterward and eviction on a rights change. Sleep alone gives no stat reward. For per-character plots and public boards [check the different ownership and expiry rules](field-guide.md#two-different-owners-on-the-same-ground).

## 5. Time an animation and grant a reward

1. Register a `Handler` under the same kind on the game's `ObjectScripts` with an abort signal. Common scripts register in `src/main.ts`. Local ones register through the place's live module. Never store the current user in a single shared variable for multiple animated objects. Use the individual `Interaction` and stable object ID. A prompt may refine an allowed offer but must respect a missing action.
2. Use accepted `object_use` time for `begin(use)`, `update(use, elapsedMs)` and `end(use)`. `src/objects/pump.ts` passes the same elapsed time to mechanism and `src/player/interaction.ts` hand placement. Drive water, stroke and grip from this one phase so a late watcher joins mid-stroke. Offset the rendered actor only. Remove the grip and reset the mechanism in `end`. Prepare all meshes and draw all variants during loading or place rehearsal.
3. In `server/src/objects/mod.rs` add the handler variant and `HANDLERS` names and implement begin, complete and end. `use_object` checks the player, geometry, rights and vacancy **before** `begin`. That hook receives the proposed row before insertion. Calling `active` there will fail. Follow `server/src/objects/pump.rs`. Call `can_grant_item` at start, then `grant_item` on successful completion. Use a server-owned item ID and quantity. For a shared constant follow `WATER_BUCKET` from catalog through `tools/village/rust.mjs` to server exports.
4. `server/src/objects/timer.rs` matches connection, object and start timestamp and checks eligibility again. Completion can refuse and still commit cleanup. Validate all inputs before any write. Do not use a client timeout to grant items. Release reservations and stop effects on explicit leave, movement, mounting, travel, combat, disconnection and rights changes. Inspect `commands::stop` and `objects::recheck` for new interruption paths.
5. Keep local playtest checks and rewards behind `Handler.offline` and `src/objects/local.ts`. An online connection temporarily unavailable is still online mode. Falling back to a free local grant during reconnect will desynchronize inventory.

Two failures can surface only on the next attempt.

- **Duplicate script on re-entry.** `ObjectScripts.register` accepts one handler per kind. Pass the place visit's `world.signal` to registration and listeners. Trigger an unload during asynchronous entry and a failed load. Both must retire partial registrations before retry.
- **Player frozen after a lost reply.** Follow `ObjectLink` in `src/network/objects.ts`. Flush pending steps before use and sync the use row again when its character appears. Drop the connection between E and the reply. The SDK call can remain pending forever, so detach must reject the wait and clear the local use. Verify movement, a fresh use and the absence of a second grant after reconnect.

## 6. Build a custom dialog or minigame

Follow the cabinet across `src/places/goon/live.ts`, `src/ui/arcades/{index,Cabinet,service,game,rounds}.ts` and `server/src/objects/arcade.rs`. New local features should be reached only through their owning place. Use the shared Pixi dialog kit at 1080 logical height, atlas assets, preloaded fonts and existing feedback. Keep developer controls off the stage.

- Open only from local accepted use. `scripts.ui()` supplies the dialog host and kit. Reuse a window per visit. Save the particular interaction, choose its stable object and game and show it. Remote players animate without opening a local dialog. Disable gameplay input that conflicts with a focused panel and prevent the E press that opened it from also submitting a move.
- Treat submit as an intent with an expected revision. While pending, disable repeat submission and show a useful busy state. On the server call `active(ctx, &object)` for each control to check the current reservation, rights and position. Validate game, phase, revision, legal move, opening hours and any cost. Persist outcome and rewards atomically. Keep hidden choices and private progression out of the public use row.
- Follow `playCabinet` and `myCabinet` for a [private result and subscription](field-guide.md#a-mail-press-with-its-own-window). On return check the signal, same connection, same object, game and valid phase. A stale move should recover current state without paying or granting again. Finish an existing cabinet round after closing time, but only allow new rounds during 20:00–04:00 game time. Cabinet prizes stay in their own collection. Other gifts should use their proper inventory transaction.
- On close, clear the active reference before `use.leave()`. On `end` close only if the session matches. Cancel listeners and outstanding work on place abort. Restore input, cursor, camera, sound and any temporary pose. For an item-only dialog with no physical reservation, validate bag ownership and pending revision at commit instead of inventing an object.
- Test opening twice, Escape while pending, another interaction before the first response, disconnect and late reconnect, remote observers, a forged reward, wrong object, stale revision and full inventory. Compare server state with what the panel reports.

## 7. Extend fishing and cooking

Inspect `docs/fishing.md`, `data/fishing.json`, `tools/village/fishing.mjs` and `server/src/fishing/`. Use the existing waters, ranks, rods, lures, junk, schools and loot definitions. Check source IDs against the merged catalog. A simple current recipe has the following shape.

```json
{ "id": 1, "name": "Pan Trout", "raw": 2100, "dish": 2200, "known": true }
```

Create both obtainable raw input and healing dish with distinct icons. Use a fresh recipe ID and link gated recipes to the appropriate unlock, card or bottle. Confirm the fire's asset or fixture is listed in `fires`. `src/fishing/fires.ts` and `src/ui/fishing/Kitchen.ts` offer cooking, `server/src/fishing/kitchen.rs` checks proximity (4 m and vertical difference under 1.8 m), knowledge and batch of 1–20. One raw fish makes one dish. Test a full bag where consuming the last raw stack frees the only slot and another where the unfinished raw stack prevents output. Failure must preserve all inputs.

For a new catch, trace `src/fishing/{hold,view,rules}.ts` and `src/network/fishing.ts`. The rod stays owned, holding it routes the next cast, and a hit or skill interrupts it. Check solid footing or a still boat, unobstructed water, depth and bag room. A public line can show the float while the server keeps the bite time private. On bite the server exposes a limited reel window. The last school catch is shared. Verify simultaneous anglers, a missed bite, inventory filling mid-cast, skill cap, lure expiry, opening a container and logging a new best. Render results from authoritative events.

Start once as a beginner. Learn, buy, hold, left-click to cast, watch the float go under, click or press E within 2.5 seconds and cook the first usable fish. If timely attempts keep escaping, check the water selected **at the float** and the skill deficit in `server/src/fishing/rules.rs`. Orra's first 40 m from shore need skill 1 and open water needs 100. A veteran catch can hide a broken introduction. Reeling early brings nothing. A refused addition leaves the fish hooked until the deadline.

## 8. Validation sequence

Use Node 22.18+ from the game root. Confirm world and village assets match the checkout. Select checks by branch and avoid parallel world regeneration.

- `npm run db:adventure` validates sources and writes the merged client and server catalogs. Review warnings for missing art, stale folk or unresolved placements. For changed world fixtures `npm run db:geometry` includes scenery and catalog work. A local module and binding refresh via `npm run db:bindings` includes that chain. Regenerating bindings does not update a running database. Keep the client origin, active module and bindings matched while preserving saves.
- Run relevant checks, for example

```sh
node --experimental-strip-types --test tests/objects.test.ts tests/object-bindings.test.ts
node --experimental-strip-types --test tests/pump.test.ts tests/farm.test.ts tests/boards.test.ts
node --experimental-strip-types --test tests/bag-actions.test.ts tests/bag-cleanup.test.ts tests/bag-selection.test.ts tests/action-bar.test.ts
node --experimental-strip-types --test tests/fishing-client.test.ts tests/drop-pickup.test.ts tests/ground-drops.test.ts tests/ferry-tickets.test.ts
```

- For changed Rust use `npm run db:test` with fresh geometry or a focused `cargo test --locked --manifest-path server/Cargo.toml objects` if generation is already current. For place changes run `npm run places:check`. For new scenery run the repository mesh check and review applicable repairs.
- With matching local module and bindings and authorization for disposable local tests, select `node --experimental-strip-types tools/objects-online.mjs`, `node --experimental-strip-types tools/farm-online.mjs` or `node --experimental-strip-types tools/orra/online.mjs fishing`. For a new script add equivalent fixture coverage. Keep the player's regular database intact.
- For visible changes check the actual game from the intended origin. Compare two clients, one competing for the same slot and another operating a different instance. Verify clean cancellation, reconnection and one successful grant, inspect inventory before and after use, and verify no first-use shader growth or conspicuous frame during interaction and a subsequent fight. Report which steps ran and what remains unverified.
