# Work through a device with its own controls

Follow [the workflow](workflow.md) for the command map. For SpacetimeDB work first follow the [network skill](../../spacetime-networking/SKILL.md) and inspect the public BitCraft GitHub implementation. The [UI skill](../../recreating-ui/SKILL.md) covers visual design. The [place skill](../../streaming-places/SKILL.md) covers loading and rehearsal.

## Decide which state survives the visitor

| What the player does | Lifetime and owner | Example |
| --- | --- | --- |
| Watches a mechanism turn | Public use row plus actor-specific client playback | Pump handle and hands |
| Selects a control | Local dialog for this accepted use | Claw aim |
| Leaves and comes back to finish | Character state keyed to the intended scope | Cabinet collection within one venue and game |
| Takes a physical good away | Inventory transaction on the server | Water Bucket |
| Uses a good from the bag | Same item operation for bag and shortcut | Drink |

Opening a window cannot grant the good. Deciding the reward on animation completion would let a late observer, a low frame rate or a reconnect change the result. For a simple read-only prompt with no contention or action, a source on the existing interaction selector may be enough.

### Check a pickup against a shift

An E pickup can work at dawn and open a conversation at lunch. From a trusted game root on Node 22.18+, point `SKILL` at this skill. Find the display name in `data/village/places.json` and use that row's `id`. Slate uses `emerald-office`. In its `adventure.json`, Sunday Best is quest 48007. All three packets give item 48000, but each has a distinct **node** ID. Run the [read-only survey](../scripts/check-pickup-route.mjs) with those IDs or omit them to scan all authored nodes.

```sh
rg -i '"name"\s*:\s*"Slate"' data/village/places.json
node --experimental-strip-types "$SKILL/scripts/check-pickup-route.mjs" emerald-office 48000 48001 48002
node --experimental-strip-types "$SKILL/scripts/check-pickup-route.mjs" ash 1
```

The survey checks the folk source stamp and node positions, follows the compiled day every 125 ms and reports each node's closest potential speaker plus `otherCandidates` within the combined range. It uses `canTalk` for walkers and skips hidden indoor intervals. Static talking things such as boards have `ms: null`. A null speaker means no candidate was sampled. Verify the bake and draft status first. The broader worker spacing test in `tests/slate-quests.test.ts` includes even silent walkers.

`atNode` means a speaker came within 3.5 m horizontally of the pickup center. `possibleOverlap` screens the whole approach up to `TALK_REACH + PICK_REACH` (6.1 m). A speaker 4 m away can take E on the near side while leaving the center clear. The survey includes equality for caution. Both client radii are strict.

At the reported point in the schedule, check quest phase, attendance, visibility, walls and floor. The vertical limits are under 2.2 m for a speaker and under 2 m for a node. Other rosters, escorts and movement between samples can change the result. Approach from the worker and from the far side with the quest active. Press E at each packet and confirm exactly one distinct pickup per press, then turn in. Repeat after changing the route or placements.

### Two different owners on the same ground

- **Private crop.** Follow `docs/farm.md`, `src/farm/index.ts` and `server/src/objects/farm.rs`. For the Ash Mill field, shape low furrows to the terrain with a short rear rail and open sides toward the carrot beds. Remove old box solids on client and server and walk through the old footprint. Two characters see their own `my_plot`. Plant, water once, sign out and return after the server's 30 s deadline. A full bag without a compatible stack must leave the crop ripe. Grant and clear together on success. Keep the empty row and its revision to reject a repeated harvest.
- **Public request board.** Follow `src/boards/{aim,index}.ts` and `server/src/boards.rs`. Press N or 8. Check the pointer ray on a deck, wheel adjustment of distance without camera zoom, left-click placement without an attack, right-click and Escape cancellation. Placement opens the editor. Reopen with E. Another account can read the author and message but cannot edit or delete. An empty board expires after 30 s outside editing. Disconnect while editing and check that expiry resumes. In `src/ui/boards/BoardDialog.ts`, retain the charcoal field, small microphone with its larger hit area and confirmed Remove. Check live dictation separately from simulated input and read the saved message on the flat sheet in the world.

## A mail press with its own window

This is a new study. One player at a time steps up to a press, chooses **Stamp** once, then can inspect the stamped card on return. The example assumes a private mark per character and press. It does not create an inventory item. Adapt this choice if progress belongs to the whole post office or to a specific quest attempt.

Use the [binding](../assets/postmark.json), [typed interaction adapter](../assets/press.ts) and [headless check](../scripts/check-press.mjs). Run from a trusted game checkout on Node 22.18+ with `SKILL` set to this skill's directory.

```sh
node --experimental-strip-types "$SKILL/scripts/check-press.mjs"
```

The check loads the actual `readKinds` parser and offline cabinet rules, plus a simulated panel and delayed receipts for the study. It exercises an observer, a visit ending mid-request, stale callbacks on a second visit to the same object, double input, wrong or malformed receipts and place shutdown. It also checks a capsule prize across closing time, claw aim and reel stops. No renderer, server, generated bindings or saved character is involved. The kit supplies the visit logic. The integrations below are required for a playable press.

1. **Find the object at walking height.** Replace `yard.post-press` with the actual placement ID. For a local prop import the definition through `RoomPack.objects`, using `readKinds`. An asset binding covers every copy. A placement binding takes precedence. For repeatable indoor furniture use `fixtures` and a real fixture type. `src/objects/placing.ts` gives the instance its ID. Its ordinal `index` is useful for ordering a display and can change. Moving a fixture can change its generated ID, so preserve a separate durable key if its records must survive a move.
2. **Check the side with the controls.** The sample uses a 0.9 m wide control face 0.35 m from center, one quarter turn from local +Z, with 1.1 m reach from the edge. Inspect `nearestPoint` and `shares`. Test the front, back, other side of a thin wall, and floor above. `src/objects/reach.ts` accepts vertical offsets from −0.5 inclusive to +1.3 exclusive. Reach is in metres. Omit `durationMs` for a visit that continues until release. An explicit zero is invalid input. Leave the existing refusal in place if the prompt has no `act`.
3. **Wait for ownership.** The E selector offers a use to `use_object`. It checks eligibility, vacancy and rights. The replicated `object_use` starts playback. Register the handler in the place's live module with `scripts.register('postmark', press(panel, play, signal), signal)`. `playScripts` can defer resolution until the room arrives. A remote visitor can drive animation with `elapsedMs`, but only the local visitor sees controls. Do not anchor the visual phase to the first frame on this client.
4. **Implement the panel.** Construct a retained `DialogContent` using `scripts.ui()` and the shared dialog host. Provide `show(onStamp, onClose)`, `hide()`, `draw(card)` and `error(message)` to the adapter. On show, clear the previous receipt, disable Stamp, bind this visit's callbacks and show the window. In `draw` reflect `marked` and enable Stamp only when available. Use the dialog close hook for both the X and Escape. Clear the visible flag and callbacks there. `hide` should close only this panel if still active. Clear held keys and drag on cancel. Dispose retained children on place unload. The adapter clears the current visit **before** invoking hide, so a synchronous close callback cannot release a later reservation.
5. **Implement the private receipt.** Under `server/src/objects/`, call `super::active(ctx, &object)` on every control. That checks the reservation and eligibility. Also require the installed kind to be `postmark` so a bed reservation cannot authorize a stamp. Derive the character from the server. Restrict actions to `read` and `stamp`. Read or initialize a private row per character and verified press. On Stamp compare revision and the unstamped flag, then advance both together. A stale revision returns the latest receipt. Keep the row through disconnect and retire it on character deletion, following `arcade::forget`.
6. **Subscribe to the result.** Follow `my_cabinet` in `server/src/objects/arcade.rs` to expose only the signed-in character's result for the active object. Regenerate bindings and include the new view alongside `tables.myCabinet` in the subscription in `src/network/index.ts`. Without that subscription a reducer can succeed while the local view stays empty.
7. **Bind `play`.** Capture `scripts.connection?.()` per request. Send only the intent, then read the subscribed view on the same still-current connection. Require the active object and a well-formed receipt. On connection loss end the wait and re-read on the next visit. Aborting a waiting client cannot reverse a committed transaction. Only a game with no connection provider can use a local implementation.

For an **inventory** device with controls, choose the actual inventory entry point instead of inventing a world reservation. Inspect `src/adventure/catalog.ts` and `src/ui/adventure/Bag.ts`. Ensure the hotbar and bag open the same flow. Keep selection and cancellation reversible. On confirm recheck ownership, usable copies after reservations, cooldown and target eligibility. Debit one valid copy together with the resulting effect. A delayed second click against a replaced slot must fail safely. Keep the item-specific UI private. Use the world-object route when standing at a fixture is part of the rules.

## Compare with two working implementations

### Cabinets — a retry is a read

Start with real furniture. In `src/interiors/goon/gc03/machines.ts`, `gcReel`, `gcClaw` and `gcCapsule` map to `reel`, `claw` and `capsule`. Supply an explicit `face`. The plan survey defaults a missing face to zero while `src/objects/placing.ts` skips that fixture entirely. Compare the placed machines with the exported objects using `tests/object-bindings.test.ts`. Inspect level, placement yaw and duplicates. Try E at the front and back of each kind and verify its venue name and theme.

Follow `src/places/goon/rooms.ts` → `src/places/goon/live.ts` → `src/ui/arcades/index.ts` → `Cabinet.ts` and `service.ts` in that directory. One window per visit to the loaded place serves several machines. `choose` rebinds the target. The service selects online play from the existence of the connection provider. The review-only HTTP branch has a different trust model. Keep it out of gameplay.

On the server, `server/src/objects/arcade.rs` derives the venue and game from the installed object. A character can resume at another machine of the same game in that venue. Free souvenirs have no resale, payout or inventory effect. The first read supplies `board`, `now` and `open`. The client aligns reveal time with `now - performance.now()` and plays reward audio on a revision advance.

After E opens the window, Space, Enter or another E invokes the displayed action once per press. Use A/D, arrows or drag to aim. Escape leaves. Send only the verified target ID, revision, normalized aim and `read`, `start`, `stop` or `collect` intent. Resolve elapsed reel stops before comparing revisions. Return the resulting board on stale input.

| Input sequence | Expected evidence |
| --- | --- |
| Aim between prizes, then aim within 0.071 of a server target on the next round | First a miss, then pickup. Collect only after 2340 ms, exactly once |
| Stop reels at 100 ms and 101 ms, then repeat that second request | First ignored, then one drum stopped. A duplicate cannot stop another drum |
| Start a capsule round while open, try Collect at 1539 ms | Still waiting for pickup |
| Collect at 1540 ms after the venue has closed, then repeat the same revision | One addition to collection and one win |
| Start a fresh round while closed | Plays unchanged. The opening interval is 20:00 to 04:00 game time |
| Leave spinning reels and read them after 5900 ms | The three stops resolve from elapsed time at 2800, 4350 and 5900 ms, even without per-machine timers |
| Play from a second character | Independent record, with the physical machine still exclusive |

The constants are in `src/ui/arcades/game.ts`. Check `rounds.ts` offline and keep client coordinates and proposed prizes out of the online decision. `tests/goon-arcades.test.ts` covers the isolated review desk. For a multiplayer claim exercise authenticated players on a disposable server with `tools/objects-online.mjs` and report which side of closing ran.

### Pump — an animation and a real bag transaction

The Ash Mill pump uses `extra.pump`, `turn: 1` and 2400 ms. Approach the handle side. One clock drives the mechanism, water and hand target in `src/objects/pump.ts`. Only the rendered character steps toward the grip. The Rust begin hook checks room for item 38. Completion checks again through the grant path. Test a free slot filled by another action mid-stroke and a nearly full stack with no empty slots. Cancelling, walking away, losing the reservation or reconnecting must not complete an old timer. `server/src/objects/timer.rs` matches connection, object and start time.

In `data/village/ash/adventure.json` the **item** 38 is food with `action: "drink"`, `whenFull: true`, stack 5, heal 15 and no sale value. The node numbered 38 is unrelated. Check that Drink warns about consumption at full HP, spends one copy, and leaves ordinary food's refusal intact. Test from a full bag as well as a shortcut. For art, judge the icon on the actual bag at final size. The first isolated bucket looked out of place. Use neighboring vessels to match silhouette weight, flat cel shadows and contrast. Inspect the meaning of each cutout too. A vividly colored poisonous mushroom can read clearly while still being the wrong food.

When validating on a local server, first identify the actual checkout, atlas, scenery revision, bindings and module served there. A passing isolated preview did once coexist with an older module on the normal play port. Retain saves and distinguish the preview evidence from multiplayer evidence.
