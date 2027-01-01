# Tune a fight, then follow the reward home

Use [workflow](workflow.md) for source ownership and validation commands. For SpacetimeDB implementation first follow the [network skill](../../spacetime-networking/SKILL.md), including inspection of the public BitCraft GitHub implementation. For the surrounding journey see [quest routes](../../designing-quest-routes/SKILL.md).

## Run the numbers before changing encounter density

Use [encounter.mjs](../scripts/encounter.mjs) from a trusted game checkout with Node 22.18+. Set `SKILL` to the directory containing this skill's `SKILL.md`. Supply **cumulative** XP, total attack added by worn equipment, then one or more species IDs in kill order. The read-only script reads `data/village/bestiary.json` and uses `src/creatures/level.ts` for threat bands. It mirrors the growth and plain hit arithmetic in `server/src/rpg/mod.rs` and `server/src/adventure/combat.rs`. Reconcile those functions after a rebalance.

```sh
node --experimental-strip-types "$SKILL/scripts/encounter.mjs" 240 5 4 5 7
node --experimental-strip-types "$SKILL/scripts/encounter.mjs" 0 0 44
node --experimental-strip-types "$SKILL/scripts/encounter.mjs" 416540 0 4
node --experimental-strip-types "$SKILL/scripts/encounter.mjs" 5500 27 48049 48048 48048
```

The first study starts just below level 3 and assumes a successful solo kill each time. Strike is 75% power. These are the expected results with that catalogue.

| Species | Player level before | Plain hit at 85 / 100 / 115% spread | Hits at 100%, no crits | XP | Total after |
| --- | --- | --- | --- | --- | --- |
| Fox, 4 | 2 | 8 / 9 / 10 | 7 | 16 | 256 |
| Boar, 5 | 3 | 8 / 9 / 11 | 11 | 22 | 278 |
| Old Ram, 7 | 3 | 8 / 9 / 10 | 29 | 80 | 358 |

The Fox crosses 250 cumulative XP. The next fight therefore uses level 3 attack and begins after a level-up refill. The Ram and Boar both show yellow but the Ram's elite rank and 260 HP make a much longer fight. End at level 3 with 108 of 210 XP. The second command is a deliberate mismatch against Mother Below to inspect the red band and +20% XP ceiling. The third checks a grey creature at cap. Display the capped state with zero cost.

The last study starts at level 12 with +27 worn attack. Expect 6 ordinary hits for the spar and 8 for each collector, all with zero kill XP. Check the quest award separately. Test both collectors attacking together in play. Count how many attacks actually reach the player while swinging. A chase that stops after one tick or restarts its windup on every ordinary hit makes a difficult pair look harmless.

Use `creatures_last_as_long_as_their_rank_says` in `server/src/adventure/combat.rs` as a guardrail. From level 4 it compares equal-level fighters using `2 × level + 3` worn attack, unit spread and no crit. Normal creatures take 6–11 hits, elites 22–35 and bosses 60–87, except the four-player bosses 65 and 66 at 400–500. Four standard incoming hits against base armor plus `3 × level` must leave some bare HP.

The estimate excludes crit frequency from the hit count. It shows a separate single crit at unit spread. Incoming damage is a normal hit against **bare** armor. The helper holds the gear attack input constant, reports null for nonattackers, and assumes no movement, healing, special attacks, group pulls, elapsed time or quest awards. It cannot predict survival or authorize rewards. Award and credited XP differ if a grant would exceed the cap.

When changing pacing, test a grant one XP below a boundary, a grant that crosses several levels and one beyond cap. Preserve worn HP and armor bonuses. A non-leveling grant preserves current pools. Restoring a save clamps pools. Route all awards through `profiles::grant_xp` within the validating transaction and use `my_progress` for the HUD. In an isolated fixture, 259 XP from zero yields level 3, 9/210 and bare pools 130/78. Reconnect, switch to a second fresh character at zero, then return. Keep test grants out of live gameplay. A new threshold affects the interpretation of existing saved totals.

## Build a hunt with a safe approach and one clear escalation

**Try the smallest complete hunt first.** Match the requested village to its landmarks, [quest giver](../../creating-npcs/SKILL.md) and fields. In `data/village/ash/adventure.json`, start at zero XP, finish A New Face at the forge, equip the Wooden Sword and take Rabbits in the Carrots from Dorrie. With only that sword's +3 attack, run

```sh
node --experimental-strip-types "$SKILL/scripts/encounter.mjs" 20 3 1 1 1 1
```

The four shy rabbits can come from Carrot Beds or Back Meadow. Each gives 6 XP and cannot hurt the player. Expect 44 cumulative before returning to Dorrie and 84 after her 40 XP and two buns. The four kills count even if no random loot drops. Check both the quest counter and the bag. Further out, let the fox retaliate and the boar initiate. Keep an avoidable elite legible and repeat a close fight with the same loadout after a loss.

**Start from Deep Pines.** Camp 6 in `data/village/ash/adventure.json` has six boars of species 5. Its center is (1970, 2684), radius 34 m and per-home roam 3 m. The western home at (1942, 2672) leaves about 0.54 m of spare margin after roam. Moving that point one metre farther west would fail. The creature is wild, has 7 m base aggro, 24 m leash, 900 ms windup, 2800 ms period and 26000 ms respawn. Contrast Fox Glade's proud fox with zero automatic aggro. Use the distinction to let a player learn a route before introducing a forced response.

1. Choose the camp role, target level, approach and escape lane. Start with an existing species when the attack, rewards and appearance all fit. To make a new one pick a stable unused species ID, set model or person body, temper, rank, dimensions, attack, territory, XP, pennies and percentage loot. Check that each item exists and has a recipient or use. Compare real rows, especially the gentler early species. The generic formulas in `docs/progression.md` are starting points.
2. Add the camp to its owning adventure file. Expand `packs` in order. For individual homes give one [x,z] pair per creature and a common `roam`. Every home must satisfy `distance(center, home) + roam <= radius`. Keep the roam envelope out of protected village cores and check actual water depth for aquatic species. `tools/village/check.mjs` validates the data, including a shorter windup than attack period. A successful check can still report quests held back. Inspect those reasons.
3. **Walk the attacks as well as the approach.** A prior survey found paths to all 53 homes around Ash Mill while tree trunks interrupted 8 of 15 direct paths between fox homes and 11 of 15 between boar homes. Walk between neighboring homes, retreat out of aggro, circle at melee distance and approach loot from both sides. A graph route around the woods does not tell you whether a player can see the next target.
4. When vegetation is the cause, inspect `data/clearings.json`. The four affected fields use `homeRadius: 6` and `pathWidth: 5` plus targeted circles for specific old trees. The repair removed 87 obstructing trees and kept others as a boundary. Preserve unrelated scenery. Rebuild and inspect the generated placements a second time to catch procedural regrowth. Reconcile client and server collision before accepting the lane.
5. Check actual alert behavior. The `packs` list controls spawn counts. A species' nonzero `pack` controls calls for help. `rally` in `server/src/adventure/mod.rs` selects up to two nearest idle creatures with the same pack value in the same camp or dungeon run, strictly under 9 m. An otherwise lethal first hit can still cause a call. Assess a pull when the animals wander together as well as at their original homes. Check target loss, return to territory, inability to farm a returning creature and eventual respawn.

### Diagnose a crowded road

First overlay **every** neighbouring camp across place boundaries. Two East Gate centres were 2.24 m apart. Widening a single spawn circle still allows bunching. Compare removing duplicates, a broader circle and separate homes with small roam. Preserve intentional social packs. Measure nearest neighbours, seconds between fights, the worst approach from each direction and a clean escape.

Compare groups of equal size. A reference pin is a possible position and says little about simultaneous population. In `docs/research/first-road/wow-spacing.md` the typical seven wolf pins span 74 × 87 yards. Their 25.9 yd median nearest gap takes 3.7 s at 7 yd/s, about 24 m at a 6.5 m/s run here.

After village data is built, run `node docs/research/first-road/measure-spacing.mjs` from the game root. The East Gate study shifted median nearest distance from 3.6 to 21.9 m across 1,000 seeded first spawns. The script compares fixed camp IDs with the frozen map using current obstacle masks. For another field, adapt the IDs and baseline first. Walk the route during roaming and respawn.

In `server/src/adventure/ai.rs`, `notice` scales ordinary wild aggro by `clamp(1 + 0.1 × (speciesLevel − playerLevel), 0.5, 1.4)`. An 8 m radius at level 4 reaches 10.4 m against level 1. Add roam before measuring how much of the road is exposed. Grey normal world mobs ignore passersby. Shy and quest-triggered creatures use base notice. Check with a fresh player as well as a returning one.

## Make a dangerous attack readable

Trace `strike` and `aim` in `server/src/adventure/orders.rs`. An air Strike uses target 0 and preserves the earlier combat deadline. A real hit requires an eligible target, range, vertical separation at most 3 m and sight. Sweeps include at most four targets total, with eligible secondary targets already fighting. Strike's secondary targets must also be in its forward sector. Test the intended victim with a passive bystander, one attacker behind, a wall and a second floor. Animation alone can succeed on an air swing. Inspect accepted blows and changed HP to prove contact.

A new skill also needs its own cooldown, resource check, input and effect timing. `combat::charge` starts shared cooldown for skills other than Strike. Slot zero is used by food. Keep recovery, animation and effect timing distinct from the server's damage transaction. See [authoring VFX](../../authoring-vfx/SKILL.md) for loading rehearsal and impact presentation.

**Two boss variants in the Catacombs.** Read `docs/dungeons.md`, species 43 and 44 and `server/src/adventure/ai.rs`. The Sexton marks the target position at windup, radius 3.4 m for 1.8 s every 11 s. Mother Below uses `around: true`, radius 7 m for 2.6 s every 13 s. The first slam is scheduled on a half-period. Show the mark at its stored coordinates. Moving the decal with the player after windup would erase the escape opportunity. `caught` uses a forgiving edge 0.3 m inside the drawn radius and a vertical difference below 3 m. Test standing still, stepping out before impact and skirting the edge.

The original room review showed the real dungeon and warnings, but those two patterns alone did not establish multi-phase boss AI or a measured completion time. For a new dungeon demonstrate the occupied approach, locked gate, first clear opening the intended route, final exit and death return. Check with another player in a separate run at equivalent local room coordinates to expose leaking interactions.

## Close the loop with two players

* **Share credit.** For the Ram's 260 HP, 52 damage meets the one-fifth rule. With 51 damage, a hit in the final 8000 ms still qualifies. Compare a contributor just beyond 60 m, a downed character and a character who cannot engage that species. `reward` checks these conditions in addition to `combat::shares`. Each eligible player receives XP scaled to their own level, pennies, kill credit and a separate loot roll. A needed quest drop can advance a collection on pickup, separately from kill credit.
* **Try a full bag.** The Ram has two 100% loot rows, a useful deterministic test. Verify a persistent ground stack when no valid slot fits. Keep the claim and inventory transfer in the server path. A full-bag message without a ground row used to lose the item. The winning pickup causes the flight animation. Expiry and streaming out do not.
* **Try a delayed pickup.** Show a small colored name and quantity per 3D stack and one focused E. A large group panel and one-press bulk pickup were superseded. In `src/adventure/pickup.ts` exclude pending IDs, advance selection immediately and use visibility for manual targeting. With three rapid taps under 400 ms delay expect three distinct nearby stacks. Once manual picking begins, leave the rest for further taps. Untouched eligible loot can fly to its owner after 1.2 s within 8 m. Ordinary loot becomes public after 15 s and ground stacks expire after 120 s. Quest items remain private. A deliberately dropped bag item is manual from the start. See [interactive items](../../interactive-items/SKILL.md).
* **Try a loss.** The older five-second daze description in `docs/progression.md` predates Quiet Bell. Use `server/src/adventure/recovery.rs`. Die outside and inside a dungeon. The latter must record the exterior return point. Reconnect midway to prove the target survives. Retain an opaque character in ghost view. Living players do not see ghosts. In `src/adventure/spiritSight.ts` the ghost can see living players near the body when both are within 30 m of it. Check a safe, clear grounded return within 15 horizontal and 6 vertical metres for half HP rounded up, or wake at the bell for full HP. A successful revival preserves mana, clears the recovery and grants six seconds of grace. Initiating a damaging fight can end that grace.

Useful focused regression examples are `tests/first-road.test.ts`, `tests/ground-drops.test.ts`, `tests/offline-recovery.test.ts` and `tests/recovery-guide.test.ts`. Separate offline demonstrations from two-client evidence and record which players, distances and outcomes were actually observed.
