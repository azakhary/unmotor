# Implement a fight and its consequences

[1. Set a budget in player terms](#1-set-a-budget-in-player-terms) · [2. Add or change a player ability](#2-add-or-change-a-player-ability) · [3. Enforce the hit on the server](#3-enforce-the-hit-on-the-server) · [4. Author species and place encounters](#4-author-species-and-place-encounters) · [5. Instance branch](#5-instance-branch) · [6. Reward and ground loot](#6-reward-and-ground-loot) · [7. Death, recovery and rest](#7-death-recovery-and-rest) · [8. Select the proof](#8-select-the-proof)

Start with 1 for leveling or balance, 2–3 for player abilities, 4–5 for enemies and dungeons, 6 for credit and loot and 7 for death. Use section 8 to test the changed path. Paths are relative to the game checkout.

## 1. Set a budget in player terms

Record cumulative XP, equipment, available skills, player count, enemy level and rank, simultaneous pulls, terrain, travel time and expected healing. Choose a target number of successful hits and a tolerable number of enemy windups. Count lethal circles, escapes and time spent moving separately. Compare a starter, an expected equipped player and someone returning overlevelled. Use [the encounter calculator](field-guide.md) to check arithmetic before play.

### Where the numbers live

- `server/src/rpg/mod.rs` derives all 60 levels. Let `n = level - 1`. Cost to advance is `(5+n) × (20+5n)`. The first factor approximates minutes of active play and the second XP per minute. Entry XP is cumulative. Level 2 starts at 100, level 3 at 250, level 6 at 1100 and level 60 at 416540. Level 10 costs 910 to advance. A five-minute objective at level 10 budgets 325 XP including any compulsory kills. Subtract earned combat XP before setting a quest-only payout.
- `server/src/profiles.rs` stores cumulative XP and current pools. Read `Progress::equipped` and `grant_xp`. Restore clamps pools to equipped maximums. A grant that crosses one or several levels refills both pools once and retains equipment bonuses. Within-level gains preserve HP and mana. Cap progress and handle zero `xp_to_next` without division. Grant XP from the earning transaction. A client sends the action, never a reward amount.
- In `src/network/profile.ts` the committed progress snapshot feeds the portrait and `src/ui/action/XpLine.ts`. Keep listeners current after reconnect. `src/adventure/fake.ts` has its own progression mirror for offline play. If altering the curve, update that mirror and docs, and decide explicitly how already-earned total XP translates to levels. Inspect old saves on an isolated copy before any migration. Never reset player data to test a level boundary.

For each level, Strength and Intellect are `10 + 2n`, Agility `8 + 2n`, Stamina `10 + 3n` and Spirit `8 + n`. Bare max HP is `50 + 5 × Stamina`, max mana `12 + 4 × Intellect + Spirit`, attack power `2 × Strength + Agility`, spell power `2 × Intellect + Spirit`, armor `Stamina + Agility` and resistance `Intellect + Spirit`. A fresh bare character has 100 HP, 60 mana, 28 attack power and 18 armor. Starting gear can change the observed totals. HP and armor bonuses are included on the profile. Attack from gear is added in the hit calculation. Count it once. Current strike damage uses attack power even for an ability with spectacular visuals.

If progression reserves a cosmetic range, distinguish the creation cap from stored values. For example, `FIT` in `src/player/hero/looks.ts` and `server/src/adventure/gear.rs` limits new muscle to 50. Keep the endpoint 100 reachable in the lab and preserve existing appearances. Verify any later training separately.

### Follow the arithmetic in `server/src/adventure/combat.rs`

Let `d = creatureLevel - playerLevel`. Player level multiplier is `clamp(1 - d × (d > 0 ? 0.08 : 0.04), 0.3, 1.2)`. Enemy level multiplier is `clamp(1 + d × (d > 0 ? 0.10 : 0.06), 0.4, 2)`.

- A player hit before rounding is `(attackPower/4 + gearAttack) × power/100 × playerMultiplier × spread × critFactor × 50/(50 + creatureArmor)`.
- Incoming damage before rounding is `creatureAttack × enemyMultiplier × abilityPower/100 × spread × 100/(100 + playerArmor)`.
- Spread takes integer percentages 85–115. About one player blow in ten gets a 1.6× critical factor. Round at the end with minimum one for an actual damaging hit. Server damage to a creature is capped at remaining HP. A dodge and a harmless actor use separate paths. For deterministic tests supply fixed rolls to the pure functions. Don't try to reproduce server RNG with the client.
- Grey threshold `g = min(13, 5 + floor(max(0, playerLevel - 4)/4))`. Award `round(worth × (1 + 0.05 × min(d,4)))` for d ≥ 0 and `round(worth × max(0, 1 + d/g))` for negative d. `src/creatures/level.ts` mirrors bands. Yellow spans −2 through +2, orange +3 or +4, red +5 and above, green below yellow until the grey threshold. Grey yields zero XP. Rank is a separate visual and mechanical attribute. Check displayed color, rank and actual award separately.

## 2. Add or change a player ability

### Data, learning and input

For a control change based on a reference, inspect the requested implementation when available. Trace one input through target choice, movement lock, contact, cancellation and the next accepted action. Mark which timings you could verify and which are local choices. Keep approved clips and effects fixed while testing the controls.

1. Reproduce the reported key and button in the affected build, origin and character. Follow `src/ui/adventure/AdventureHud.ts` press **and release** through `src/ui/action/ActionBar.ts`, `src/adventure/loadout.ts`, permanent ID in `data/village/bestiary.json`, `own` in `src/creatures/hunt.ts` and the registered show. Record level, actual slot, ID, move, effect, sound and expected targets. Preserve the saved bar. Compare a fresh character separately.

| ID | Skill | Move | Baseline |
| --- | --- | --- | --- |
| 1 | Strike | `nextStrike` chain | 75% power, 400 ms, free, can swing at air |
| 2 | Wide Swing | `line`, Sunwheel | 210%, 6 s, 12 mana, 3.4 m area |
| 3 | Throw | `toss` | 130%, 5 s, 8 mana, 14 m range |
| 4 | Knock | `bell` | Level 3, 70%, 14 s, 10 mana, 2 s stun |
| 5 | Second Wind | `breath` | Level 5, 25% max HP self-heal, 60 s, 22 mana |
| 6 | Clear the Room | `storm` | Level 7, 130%, 9 s, 18 mana, 3.4 m area |

2. Copy the nearest row for a new skill. Example proposal, with a candidate ID that must be checked for availability and an icon that must be provided

```json
{
  "id": 7, "name": "Hammer Tap", "detail": "Interrupt a nearby foe for one second.",
  "icon": "hammer-tap", "level": 4,
  "range": 2.6, "cooldown": 8000, "power": 90, "mana": 8, "stun": 1000
}
```

3. `tools/village/check.mjs` currently allows IDs 1–16, range 0–30 m, cooldown 200–600000 ms, integer power 0–2000 and mana 0–1000. Keep Strike free. `tools/village/rust.mjs` defaults level to one and area, stun and heal to zero. Inspect `src/adventure/types.ts` and `server/src/adventure/data.rs` when adding fields. Some optional values need semantic checks beyond the compiler, such as a nonnegative integer stun in milliseconds or sensible healing percent. Include their checks if extending the schema.
4. Default Q/R/F selects 3/2/4. Keys 1–4 use food and drink in combat. K opens `src/ui/adventure/SkillBook.ts` to rearrange three distinct non-Strike IDs stored per character in this browser. Clear the Room unlocks at level 7 and has no default slot. X is a placeholder. Test duplicate swaps, level locks, stale IDs, reload, list overflow and descriptions. The server allows every learned skill.
5. Supply a matching `assets/raw/ui/skills/<icon>.png` or update the skills master and crop list in `tools/hud-village.mjs`. Its `--items` branch exits **before** skill crops. Inspect the other master dependencies before a full `node tools/hud-village.mjs` pass, then rebuild `npm run build:atlas`. Check both book and bar. Use a plain icon key compatible with both. Match mouse, keyboard, remapping and focus rules in `src/player/Controls.ts`, `src/storage/Preferences.ts` and `src/creatures/hunt.ts`.

For a [HUD change](../../recreating-ui/SKILL.md), check each old command against the proposed layout before painting it. In an online session, use the round button above chat's top left and N to enter board placement, then cancel. Check both chat sizes in `src/ui/boards/BoardHud.ts`. Watch hover, press, low mana, level locks and cooldown recovery on the skill buttons. `ActionBar.update` suppresses a separate countdown for the brief shared cooldown.

### Timing, movement and effects

For new footage start with [human motion](../../human-mocap/SKILL.md). Track the intended actor through crossings, correct slow motion before solving on the requested host and retain the full take. [Split combinations](../../human-mocap/references/workflow.md#cut-and-fit) at hand reversals and body turns. Keep one contact per attack, separate reactions and the existing locomotion and roll. Respect review of the cuts before wiring. For a new effect follow [the reference and review sequence](../../authoring-vfx/SKILL.md) before generating motion. Approval of timing leaves the choice of skill and damage rules separate.

1. Trace `pickFoe` in `src/creatures/aim.ts`, the current target and Tab ordering, then `strike`, `gesture`, `direct` and the event listener in `hunt.ts`. Distinguish ordinary click, held attack, queued skill, tap Throw and held Throw. A nearby candidate found before a lunge must still be in range at contact. A missing powered target is valid only for plain Strike at air. Zero-power self actions have a separate path.
2. Register the gesture mapping in `own` if a dedicated show is needed. Verify `shown` and fallback motion. Without a registered show an unrecognized skill may inherit a leap. In `src/player/gestures.ts`, check the clip selected by `attack` for the actual weapon and counter state. With the one-handed pack, ordinary combo hit two is `back → wideCut`, default R is `line → lineCut` and skill 6 is `storm → stormCall`. Define contact, settle, free and length in seconds. Match the weapon socket, foot plant and release to those moments.
3. `hunt.ts` schedules the outgoing order near `(contact + flight) × 1000 - LEAD` with current lead 70 ms. A toss has at least 0.12 s of travel, otherwise distance divided by 24 m/s. Log press, gesture serial, queued time, dispatch, visual contact, accepted victim IDs and recovery. A sent request can still be refused.
4. Route movement through controls and normal prediction. Do not teleport into melee on a client. Keep local animation time separate from server timestamps for cooldowns. `src/network/adventure.ts` overlays pending cooldowns over the saved hero, emits a local swing, sends `strike({skill,target})` and clears the ticket on resolution. Authoritative blow events control the actual hit, crit, kill and heal. Suppress a duplicate local swing without losing remote effects or secondary-target feedback.
5. For a new visual follow [VFX](../../authoring-vfx/SKILL.md) and `docs/character-fx.md`. Inspect `src/vfx/skills/index.ts`, `show.ts`, `troupe.ts` and `src/vfx/character.ts`. Compare Wide Swing's golden ring (`line`, contact/free 0.36/0.80 s) with Clear the Room (`storm`, 0.90/1.45 s). Test default R first, then bind the storm on a test character and replay both, including sound and the normal combo. Before approved cleanup, trace consumers and keep a recoverable copy of the exact superseded assets. Rehearse and draw every retained variant in `src/game/WorldView.ts` during `prepare`. Compilation alone misses first draws.

### Exercise the controls in motion

- **Aim.** Put a calm creature beside an attacker. Try a direction key, no direction and Tab. `pickFoe` weighs distance, angle, aggression and current selection. Tab considers shown live candidates up to 32 m, selection can drop beyond 30 m, and the plain melee search reaches 4.6 m before the lunge. None guarantees a legal hit. Test a turn during windup and a target moving out of reach.
- **Chain.** One input beat owns one contact, even when a reference clip contains several. Test `cut → back → chop` on hold and single clicks. A gap of 1500 ms between starts resets the chain. For `cut`, contact is at 250 ms. A skill can follow at 310 ms once the order has left. With no continuation, stepping or jumping from 400 ms can release the feet and retain the chain. The next Strike is free at 500 ms.
- **Queue.** With an enemy in reach, hold Strike and tap default Q 50 ms into the first swing. Expect the first two skill IDs to be 1 then 3, each once, before repeated Strike resumes. In `ask`, repeated Strike must leave the queued skill intact. Allow 380 ms for an early Strike or cooldown and 900 ms for a skill waiting on a blow. Retries retain the original timestamp. Test expiry after the extra 60 ms, insufficient mana and releasing the attack button.
- **Throw.** A tap prefers the selected live target in range, otherwise auto-selects. Hold at least 200 ms with no pending order, queue, dash or recovery lock. Walk slowly in the shoulder view, aim at the farther of two targets, then release. Expect the nearest unobstructed target under the reticle within 14 m. A 300 ms slow tap over empty space can still auto-select. Release an active empty aim after 400 ms for no cast or cost. Repeat behind a wall, then cancel with Escape, right-click, focus loss, mounting, defeat, dash or another skill. Key-up must never fire a cancelled throw.
- **Dash.** Try before and just after dispatch. `direct` processes due orders before `footwork`. Dash clears unsent work, lunge and chain. Keep dispatched results. Check both soles in the [three frames before launch](../../human-mocap/references/workflow.md#transitions-and-supports). If one floats, compare camera level, raw pose and the run blend before changing IK. In `src/ecs/dash.ts` the 0.10 s load at 2.6 m/s leads into 0.20 s at 11.5 m/s. Compare frame displacement and foot slide through the first sprint step, the 0.25 s ease to 10.4 m/s with Shift held, release and a second burst.
- **Dodge.** Compare [predicted and accepted movement](../../multiplayer-movement/SKILL.md). `server/src/motion.rs` limits speed in `hurry` and tests a recent burst in `dodging` (speed above sprint + 0.3, sample under 400 ms old). A sustained sprint or boat speed should confer no dodge. Swimmers and boat pilots can strike without rooting or lunging. Check refusal on other rides.

### Reproduce a swing that sticks at the target

Keep the attack clock moving through contact. In `src/player/gestures.ts`, `confirmHit` can mark a matching swing once, from 150 ms before to 120 ms after its contact. A miss outside that visual window must still preserve the server result. In `hunt.ts`, follow the original target up to contact even if Tab changes selection, then carry the weapon through the last point.

Match side views, scale and contact frame with the approved motion. Compare both rigs against high and low targets at windup, contact, 60 ms later and recovery. Measure shoulder, elbow, wrist and tip separately. A correct tip can hide a bent arm on the [second combo hit](../../human-mocap/references/workflow.md#diagnose-a-strike-in-motion). Compare the base pose with aim IK off and on before editing the source. Look for elbow flips and pinning on either side of contact. Take a hit during windup, counter and fall. Check directional recoil, attack continuity and down-state priority.

Use the cut in `tests/fight.test.ts` to separate pose timing from network delay. Start at 1000 ms, contact at 1250 ms. A different target's confirmation at 1250 should leave the flag clear. Confirm the intended target at 1300, then again at 1320. At 1340 the attack should be 0.34 seconds into its follow-through. Rewinding to contact or restarting on each area hit makes the attack stick. For remote duplicates inspect `land` in `src/network/adventure.ts`. It groups nearby hit events from the same attacker into a single swing within 200 ms while retaining each victim's hit.

## 3. Enforce the hit on the server

Follow `server/src/adventure/orders.rs::strike` and `aim` in order.

- `actor` resolves the active connection and a living hero. `beside` permits the boat exception. Check riding, swimming and other movement rules for both peers. Validate the learned level, target, mana and cooldown. Send a skill and target ID only. A zero-power self heal is a percent of max HP capped by missing HP. It can still cost mana and cooldown at full health under the current rule. An air strike preserves the previous combat deadline.
- Reject a downed, returning, hidden quest target or obstructed target. Server horizontal primary reach is `skill.range + 0.6 × size + 0.9` m, height difference at most 3 m, with `ai::in_view`. The normal client margin is 0.4 m. Preserve this deliberate tolerance for motion in transit. Test behind a wall, on another floor and during retreat.
- Area hits are centered on the **player**. The primary is followed by at most three other eligible, visible mobs in the sampled cells within `area + 0.9` m and 3 m vertically. They must already be fighting (`CHASE`, `WINDUP`, `SLAM` or `DAZED`), possibly against another player. Strike also uses a forward cone toward the primary, dot threshold 0.2 times the vector lengths. Other areas sweep around the player. Secondary victims have no nearest-first guarantee.
- For an “all nearby” request, establish which idle and engaged enemies qualify and whether the cap should change. Report the current limit explicitly. `SWEPT` is shared. Scope any exception to the intended ID and recheck cell coverage, cost, damage, cooldown and text. Use five fighting targets, an idle bystander, a target behind the player, a wall, a second floor and a cell edge. Compare per-ID HP and `Blow` rows with visible impacts. `src/adventure/fake.ts` applies a primary hit only. Injected flashes cannot validate a sweep.
- `combat::charge` allows 80 ms clock tolerance and writes the per-skill ready time. Non-Strike skills impose 500 ms on other non-Strike skills without shortening existing waits. Index zero belongs to the 20 s food/drink timer. Active combat normally persists 6 s. Keep `src/adventure/catalog.ts` and prediction consistent. A damaging attack forfeits post-recovery grace, and orders interrupt other actions such as fishing.
- Apply the result once, record each wound, provoke or daze a survivor and emit a `Blow` per struck mob. Damage can interrupt a non-boss's windup when the selected ability stuns. Bosses ignore stun. A kill transitions to down and awards credit once. Keep the special mob-zero event for healing or an air swing. A creature's zero-damage event can represent a dodge. Do not count those as extra kills or real wounds.

## 4. Author species and place encounters

### Add the smallest change

Use another camp for an existing species when only placement differs. Use a new species when difficulty, aggression, loot, visual identity or quest gating differs globally. For a new origin, check `data/village/places.json` for allocated IDs, the grade and water survey, walkable approaches, safe village cores, quest route and escape route. A difficult elite should be legible and avoidable by a newcomer.

A compact camp proposal below illustrates the relationship between pack order and homes. Replace the example ID and coordinates with a surveyed free site and allocated ID. Existing species 4 is the fox.

```json
{
  "id": 98, "name": "Orchard edge", "x": 2170, "z": 2740, "radius": 12,
  "packs": [{ "species": 4, "count": 2 }],
  "homes": [[2167, 2740], [2174, 2742]], "roam": 2
}
```

1. Define species in `data/village/bestiary.json`, camps in the place's `adventure.json`. Set model or person body, size, temper, rank, level, HP, attack, armor, aggro, reach, leash, walk, run, period, windup, respawn, XP, pennies and loot. Use milliseconds for combat times, metres for ranges and percentages in `(0,100]` for drop chance. Windup must be positive and shorter than period. Rank is normal, elite or boss. Actual HP, attack and rewards come from the numbers entered. Never count a design multiplier twice.
2. Inspect `server/src/adventure/ai.rs` before assigning shy, calm, proud or wild. Test discovery and provocation separately. `pack: true` groups with its species ID, a numeric pack can join a related species. In `mod.rs::rally` at most two nearest idle helpers sharing that pack within 9 m and the same camp or run respond when initially struck, even on an immediate kill. Include helper pressure in the difficulty estimate.
3. Radius is 2–60 m, count 1–40 per pack and total at most 255. Optional individual homes require a home per creature in expanded pack order and roam between 1 and radius. `tools/village/rust.mjs` generates `camp.id × 256 + index + 1` as mob identity. Preserve order and append additions to avoid silently reassigning existing mob identities. Check all anchors for village safety and actual collision. Swimmers need 2.2 m of water across the sampled area. Test shallow edges and bank access after water changes.
4. `server/src/adventure/mod.rs` wakes nearby camps via generated cells and a 200 ms creature timer. Above-ground activation checks 110 m plus camp radius. Avoid one timer per monster or a global per-frame spawn scan. Inspect `populate` and the wake cells on a cold approach. Follow `ai::step` through roam, flee or chase, windup, impact, retreat, healing and respawn. Test losing a target, changing floors, hiding behind geometry, leaving the leash, returning later and moving out before impact.
5. For a boss, study the Sexton's `slam` with radius 3.4, power 250, windup 1800 and period 11000. Set `around: true` for a mark at the attacker, otherwise the target position is recorded at warning time. Draw the ground warning at those fixed coordinates and end at server `impact_at`. Test walking out, dashing through, an observer joining mid-warning and defeat before impact. `server/src/motion.rs::dodging` uses recent burst speed and a timestamp. A moving boat cannot claim a dodge from its speed.
6. For a quest ambush set `encounter` to a quest with an earlier objective and matching subsequent kill step. Keep pack members compatible. Compare Rust `Species::engages` with `src/adventure/encounters.ts`. The next unfinished objective must be a kill for that species. Refresh conditional visibility on hero changes even when stationary enemies send no fresh rows. Verify an ineligible bystander cannot target, include them in a sweep, draw aggro, receive an in-flight blow or claim credit. Two eligible players still participate in the shared world.

**Try the two Slate triggers.** Compare `src/places/emerald/story/dirtywork.ts` with `tests/slate-fight.test.ts` and `tests/slate-choices.test.ts`. Reading both replies costs nothing. Paying eight pennies and refusing are exclusive. Refusal opens Kipp’s salvage job. Acceptance alone leaves the fight hidden. Opening the cache reveals two aggressive collectors (48048). Pip’s spar (48049) waits for the player’s first hit after the signal. Check the optional warning, pursuit beyond one tick, return damage, abandon clearing the target, reacceptance and the final kill count. Check stale hand-ins and repeat attempts. Pay the quest once.

### Assets and motion

Existing shapes live in `tools/creatures/{shapes,beasts,fish}.mjs`. A recipe returns sculpt, face budget, options and pivots. Compare `tools/creatures/bake.mjs` and `src/creatures/{pack,rig,motion,gait,beasts,swim}.ts`. Preserve bone order and check foot anchors, size and forward axis at all distances. Match a charge or bite so its contact lands at bite time zero. Person foes require valid body data. Verify all coats and models for close, far and dead states.

`node tools/creatures/bake.mjs` rebuilds the shared binary. A separate recipe module can provide `recipes` and `out` as in `node tools/creatures/bake.mjs reed`. Inspect its target before writing. The binary has a little-endian u32 header length, JSON header, interleaved vertices and shape-relative u16 indices. Keep local assets behind [place loading](../../streaming-places/SKILL.md). `tools/creatures/stage.html` is a pose review surface. Inspect `shoot.mjs` dependencies before using it because the current browser launcher can rely on a machine-specific package location. The actual fight is the final motion check.

## 5. Instance branch

For a dungeon follow `docs/dungeons.md` and compare `tools/dungeon/recipes/{catacombs,drowned}.mjs`. Allocate a new permanent lot, rooms, level span, spawn groups, bosses, chest IDs 1–31 and exits. Register the door in `tools/dungeon/doors.mjs` and matching `use` in the owning adventure file. Survey its real placement and outside return point. Walk to it from the street. For the Catacombs, interaction 690 belongs inside `sour.cellarhouse`. Check the closed floor hatch, E to open, the horizontal whirl and the entry panel. The Drowned Works use a different entrance at `reed-marsh.station` (5699). Verify the authored entrance instead of accepting a fallback marker.

Generate the intended plan with `node tools/queue.mjs cpu -- node --experimental-strip-types tools/dungeon/index.mjs <id>` and review proof, picture, generated server plan, reachable gates and chest rewards. Omitting the ID also refreshes doors and Rust plans and can generate missing recipes. Check the affected files first. Never reseed an occupied run. For new visuals inspect `src/dungeon/catalog.ts`, `format.ts` and `look/`. Warm the exclusive company behind the transition veil.

Trace `server/src/dungeon/{mod,runs,guests,space}.rs` with `adventure::spawn_run`, `alive` and `clear_run`. Lairs and drops are run-specific. Defeated enemies do not respawn within that run. Test one through four guests and refusal of a fifth, two simultaneous runs, reconnect, voluntary departure, last-player cleanup, exterior death return and re-entry. Try each gate before and after its boss. Check an early exit as well as the final one. A chest awards each guest directly once per run. Reject a full bag without setting the claim bit, make space, collect and try again after re-entry.

Show the approach, occupied room, attack warning, escape and exit. Explain what each boss actually does. A warning and a larger health pool establish no additional phase. Time a real party if claiming duration or difficulty. Label staged shots, fixture travel and layout estimates. If the owner reserves playtesting, supply the requested entrance and interior views and leave the route and its unverified cases ready for them.

## 6. Reward and ground loot

1. Inspect `wound`, `reward` and `combat::shares`. A living eligible contributor with an active session within 60 m receives full credit if they dealt at least 20% of maximum HP **or** landed a blow in the previous 8000 ms. Test both inclusive boundaries, a disconnected player and a participant just outside range. No last-hit monopoly. Assert pennies, kill objective progression and level-adjusted XP once per qualifying player.
2. Roll loot per contributor into `drops::place` even when the bag has space. Check quest-item need before spawning and again on pickup. Disconnect before a kill and after a drop separately. Wounds track the connection while the saved claim belongs to the character. In `server/src/adventure/drops.rs`, ordinary kill loot becomes public after 15 s. Quest loot stays private. Ground stacks expire at 120 s. For discards, `orders.rs::clear_bag_items` with `npc == 0` validates the selected stacks and footing, then places public, manual-only drops in the same transaction as bag removal.
3. `collect_drops` accepts 1–32 IDs, checks each independently, requires the same run, sight including blocked doors, vertical difference at most 3 m and legal capacity. Manual owner reach is 12 m, public reach 3 m. Automatic pickup is owner-only from 1.2 s until just before 15 s within 8 m. Keep `src/adventure/pickup.ts`, `src/creatures/loot.ts` and `src/ui/adventure/DropNames.ts` in sync. Show names and quantities over individual 3D stacks, with one E hint. [Each tap advances immediately](field-guide.md#close-the-loop-with-two-players) while earlier transfers are pending.
4. Test two players racing for a public stack, blocked sight, claim rejoin, a full bag with room for only part of one stack (leave that whole stack on the ground), expiration and unload. Confirm only a successful pickup produces a flight to its winner. See [interactive items](../../interactive-items/SKILL.md) for item acquisition and consumption.

## 7. Death, recovery and rest

For an options request, start with `docs/research/death/README.md`. Check the requested games and versions against their sources. Compare return routes from the same deaths, including a dungeon wipe, an unsafe pack and a walk beyond the 15 s loot window. Distinguish eligible destinations from map sightings and timed walks from distance estimates. Rescue and extra loot protection in that study remain proposals. For a requested visual review, compare the same bell design at matching viewpoints and weather across sites before wiring death rules.

- Follow `bite` and `hurt` through `server/src/adventure/recovery.rs`. Zero HP sets a nonzero down marker, releases incompatible activity and records one private return point. A dungeon or moving castle uses its outside death exit. The nearest cemetery receives the ghost. Check `my_recovery` after connection loss or instance expiry. Death is not a timed automatic stand-up.
- `src/adventure/recovery.ts` derives bell openings from `data/cemeteries.json`. The 0.69 m sideways offset puts feet through the opening. For a site change inspect `node --experimental-strip-types tools/cemetery/coverage.mjs` in report mode before changing placements. Distinguish visible landmarks from eligible destinations. The nearest opening by horizontal distance can require a long detour. Sample actual defeat points and dungeon exits. Measure walkable routes around trees, slopes, water and enemy packs. Check the feet spawn clear and the route, map and return prompts agree. For a new bell design compare one recognizable silhouette across local settings with regional ground cover and snow. Resolve appearance and recovery rules separately.
- `src/adventure/spiritSight.ts` filters presentation while movement stays replicated. Living players do not see ghosts. Ghosts see ghosts. Living targets reappear near the player's return point when both ghost and target lie within its 30 m horizontal radius. Check nameplates, chat bubbles, map pins and creatures as well as meshes. Unknown fighter state should not flash a body. On two clients move the ghost and the living target independently from 30 to 31 m and back. Verify both perspectives through death, rejoin and revival, including hidden effects.
- Trace `ghost.amount` from `src/main.ts` to the world colour pass in `src/game/style/Contours.ts`. Keep the player, visible spirits and portrait opaque against grass, in snow and at night. For holes through the silhouette, compare `presence` in `src/player/Players.ts` and `src/player/Avatar.ts` at the same camera distance alive and dead. Preserve normal camera clearance.
- `stand_up` requires grounded clear space within 15 m horizontally and 6 m vertically. It restores half maximum HP rounded up. `wake_at_bell` finds the current bell nearest the saved return point, even if the ghost has walked elsewhere, and restores full HP. Both preserve mana, clear the record and give 6 s grace. Confirm `RecoveryBar.ts`, `RecoveryPins.ts` and `wayHome.ts` in `src/ui/adventure/` match the actual options. Walk back after reconnect and use E for real. Try the wrong floor, a second recovery request and the bell alternative. Verify ghosts cannot fight or loot and that bag, gear and quests survive.
- The one-second rest timer skips ghosts, adds ceiling of maximum HP divided by 25 outside combat and ceiling of maximum mana divided by 40 even during combat, capped at maxima. It stops when nobody needs it. Check grace ending and deliberately attacking before the grace period runs out.

For other lethal events, test the exclusion before applying damage. Compare `src/transport/plane/physics.ts` and `server/src/drive/plane.rs`. Taxiing needs speed under 20 m/s, height above ground under 2.5 m and absolute vertical speed under 3 m/s. A bump then causes no wreck even above the 14 m/s lethal **wreck** threshold. Compare just inside and outside those limits. Follow an actual lethal impact through `server/src/drive.rs`, release of controls and a single recovery record.

## 8. Select the proof

From the game root with Node 22.18+ and matching world data, select relevant commands. `npm run db:adventure` regenerates the merged catalog and Rust definitions. `npm run db:test` includes geometry and catalog generation. For already-current assets use focused Rust tests, for example `cargo test --locked --manifest-path server/Cargo.toml adventure::combat` or the `rpg` and `recovery` filters. `npm run db:bindings` includes a local module build. Avoid running several bake chains in parallel.

```sh
node --experimental-strip-types --test tests/fight.test.ts tests/aim.test.ts tests/throw.test.ts tests/dash.test.ts tests/skill-sunwheel.test.ts
node --experimental-strip-types --test tests/adventure.test.ts tests/slate-fight.test.ts tests/slate-choices.test.ts tests/first-road.test.ts
node --experimental-strip-types --test tests/drop-pickup.test.ts tests/ground-drops.test.ts
node --experimental-strip-types --test tests/offline-recovery.test.ts tests/recovery-guide.test.ts tests/spirit-sight.test.ts
```

`tests/fight.test.ts` includes an older `spin` case. Test current `line` on R as well. `tests/throw.test.ts` observes requests through a stub. Verify the accepted results on a matching local module with current bindings. Inspect the disposable test fixtures before running the authorized subset. Check starting gear and level before drawing conclusions about balance.

```sh
node --experimental-strip-types tools/village/online.mjs ghost
node --experimental-strip-types tools/orra/online.mjs creatures
```

In the game compare predicted contact, a server refusal, an observer’s hit and kill credit. For a mid-fight disconnect, separate the initial interruption from later returns to the menu. [Check the old gameplay socket](../../spacetime-networking/references/field-guide.md#an-occupied-slot) against the failed joins and eventual re-entry. Reproduce session transfer after the first hit in an isolated world. Verify the old client loses control, the new one can finish, and a further reconnect preserves committed rewards without replay. A recovered session alone cannot explain the original interruption.

Compare loading time and `renderer.info.programs.length` before and after the change. Check the first and second fights for new programs and frame spikes independently. Use `npm run build:vfx` for effect bindings and `npm run places:check` for location changes. Record test level, gear, enemies, actual attack and reward results, recovery branch and unverified cases. A successful local animation or an offline damage roll cannot establish authoritative area damage or multiplayer credit.
