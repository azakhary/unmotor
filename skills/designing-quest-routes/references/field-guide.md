# Field guide to measuring a first road

Use this with the [route workflow](workflow.md). The calculations below can run offline with Node.js alone. Examples assume a shell variable `ROUTES` pointing at this skill directory. Checkout commands start in the game root. Figures describe the archived first-road study unless identified as a separate example.

Read the [Classic study](classic-study.md) for the source inventory, disputed prerequisites and route graph. Use this lab to answer three narrower questions. How many fights should a player budget for? How far apart should the next few targets be? Where along the actual walk can a new interaction interrupt a long empty stretch?

## Compute combat workload

Theoretical minimum for the full beginner sweep was 10 + 10 + 12 fixed kills, one named enemy, eight successful meat drops and twelve successful bandana drops. Opening eight crates adds interactions and exposure. It adds zero guaranteed kills. Model two uncertain drop sources separately using [kill-budget.mjs](../scripts/kill-budget.mjs).

```sh
node "$ROUTES/scripts/kill-budget.mjs" 33 8@1 12@1
node "$ROUTES/scripts/kill-budget.mjs" 33 8@0.8 12@0.8
node "$ROUTES/scripts/kill-budget.mjs" 33 8@0.54 12@0.57351
```

| Scenario | Minimum | Mean | Median | 90th percentile |
|---|---:|---:|---:|---:|
| Guaranteed | 53 | 53 | 53 | 53 |
| Both at 80% | 53 | 58 | 58 | 61 |
| Lower aggregate estimates | 53 | 68.74 | 68 | 76 |

These are sensitivity cases drawn from the study's [two drop datasets](https://github.com/Questie/QuestieDB/blob/5a68449a377a079b5266ded5ce8bcc132586de17/support/DropTables/classicItemDrops.lua). Actual conditional rates are unknown. Inputs are fixed mandatory kills followed by one or more count@chance pairs. The tool sums independent trials until each quota is met. It expects a maximum of one useful drop per kill and disjoint encounters. The calculator handles up to 500 combined drops and reports an error if the 90th percentile requires more than 50,000 failures. If one enemy supplies two jobs, model the joint outcomes of a single kill and stop when both counters fill. If players can trade, pre-own items, miss loot or receive party credit, add separate cases. For a time budget, multiply extra kills by measured pull, combat, loot and recovery times for that enemy. A queue for the named target needs its own observation.

Suppose a first draft feels slow. At a hypothetical 12 seconds per extra kill, the difference between the two uncertain cases at the 90th percentile is 15 × 12 = 180 seconds. Compare that with the few seconds a shortcut would save. If the player already understands the fight and only waits on the final drop, change the count, guarantee the last eligible pickup or use direct credit. The latter two need rules support. If the time is mostly spent finding enemies through foliage, a change to the drop rate addresses a different problem.

## From map pins to a local field

Try [measure-pins.mjs](../scripts/measure-pins.mjs) with [synthetic coordinates](../assets/teaching-pins.json). Then run it on a compiled camp that has an explicit home per animal.

```sh
node "$ROUTES/scripts/measure-pins.mjs" "$ROUTES/assets/teaching-pins.json"
node "$ROUTES/scripts/measure-pins.mjs" data/village/built/catalog.json 14
```

The teaching sample keeps nine pins and rejects one outside the bounds. Its median nearest gap is 30.812 yd. The checked East Gate homes span 63 × 81 m with a 22.561 m median nearest gap. Camp mode uses the camp center and a 6.5 m/s run. It includes all species in pack order. For a subset, copy just the eligible pairs into the sample format and use scale [1,1] for meters. Omit `group` to use up to seven observations. A lone target such as camp 755 returns `null` for spacing and still reports distance from the origin. Inspect the nearest other group separately.

### Reproduce the historical comparison

1. Read the [Classic NPC table at the study revision](https://github.com/Questie/QuestieDB/blob/5a68449a377a079b5266ded5ce8bcc132586de17/data/Classic/classicNpcDB.lua). In NPC rows 299 and 69 take only the spawn coordinate pairs under map 12. Use the map key inside the spawn table. A route, patrol path or nearby map can contain plausible-looking pairs too. Work from data without executing downloaded Lua.
2. Make three copies of the teaching input outside the skill. Replace the synthetic pins with the numeric pairs for each species and for their concatenation. Change the label each time. Preserve percentage points like 48.92. The inclusive crop is [43,25,59,53], ordered west, north, east, south. [Map dimensions](https://github.com/cralor/TomTomVanilla/blob/master/Astrolabe/Astrolabe.lua) give separate east and south factors of 34.7083 and 23.1458 yd per point. The origin is McBride [48.92,41.61]. Run speed for the study is 7 yd/s.
3. Run the tool on each file. Expect 21 and 26 eligible observations, 47 combined. For another region recalculate the bounds, scales, anchor and speed. If counts differ inspect map, revision, crop, exclusions and identical positions before changing the proposal. The tool preserves coincident observations and flags extras.
4. For each observation, the tool finds its nearest other observation. It also forms an overlapping local group from the point and its six closest neighbors. It computes width, depth and median nearest distance **within each group**, then takes each statistic's median across groups. A change to the group size changes the question. Never use the combined region's bounding rectangle as one spawn circle.

The archived result in `docs/research/first-road/wow-spacing.md` was 25.4 yd median nearest, a typical seven spanning 74 × 87 yd, and 25.9 yd median nearest within those sevens. That suggests 25.4 / 7 × 6.5 ≈ 23.6 m between nearby targets here. A denser group near the mine gave roughly 11 yd, or 10.2 m at the same time scale. Pins show possible locations. Simultaneous population, actual idle spread and passages between underground positions remain unknown.

### Change the world and check the right number

The old gate had two camps just 2.24 m apart, each with seven sheep. Check overlaps across place boundaries. A one-area count missed the second flock. Keeping seven animals in one circle still let them bunch. In the archived geometry experiment, removing the extra seven gave a 5.2 m average of median gaps. Widening the remaining circle from radius 15 m to 35 m gave 12.2 m, with 25% of sheep still within 8 m of a neighbor. These are design trials without collision. Compare at equal counts with the same seeds, drawing angle uniformly and radius as `R × sqrt(U)`. Follow the nearest unvisited target from the first readable animal to the last required one. Report target-to-target travel and close pairs separately from the initial approach and combat. The implemented camp 14 uses four homes on one side of the trail and three opposite, each with 4 m idle roam. The large radius bounds the camp. Using it as the idle roam would erase the change.

From a baked checkout run the original comparison read-only.

```sh
node docs/research/first-road/measure-spacing.mjs
```

That script compares the frozen `snapshot` in `compare.html` against `data/village/built/catalog.json`. It pools nearest gaps from 1,000 seeded initial layouts per area under the checkout's obstacle and settlement masks. The East Gate changed from 3.6 to 21.9 m. The static 22.561 m above uses only home centers. Record the current checkout and masks, since a new obstacle can even move the simulated baseline. The archived sampler hard-codes one camp exception and skips water suitability. For another area follow `free` in `server/src/adventure/ai.rs` and `ai/swim.rs`. Check up to 24 draws against species depth and resting height, collision and the settlement core rule. Log fallback to the home center separately. A bad fallback can recur on every respawn. Measure wandering and competition independently.

Next draw the full roam buffers against the trail edges and quest props. At the historical level differential, a sheep could notice a newcomer from 10.4 m. A home 20 m from an edge with 4 m roam leaves 5.6 m of margin before adding other uncertainties. Two detection discs can overlap while both animals are outside each other's detection radius. Walk both directions, try the first pull, fight through the fifth, test a second player dragging a sheep past the sign, and test the retreat. Keep deliberate dog pairs close enough to assist. Report static geometry, simulated spawns and observed play separately.

Read the [hunting-ground report](../scripts/hunting-grounds.mjs) even after a successful exit. `paths` counts straight home pairs tested. `blocked` includes occupied homes and tree hits. `other` lists the first non-tree obstruction on a crossing. `conflicts` reports trees inside protected clearings. In one East Gate survey, all seven homes were clear and the tool tested 21 pairs, yet the line from home 1 to 6 met a hay bale. Walk the detour before deciding whether the obstacle spoils the hunt. A shared circle with zero pairs needs a separate sample of actual spawns.

### Keep clear paths after regeneration

1. Run [the hunting survey](route-survey.md) before moving a tree. Record placed IDs, active procedural plots and hidden plots separately using `treesIn` from `tools/village/ground.mjs`. A placement can mask a wild tree. To preview removing a placement, compare the same plots with that placement omitted in a disposable copy. Count newly exposed trunks separately from trees already visible. Check the full approach beyond the camp circle.
2. For an open hunt set `{ "id": 5, "homeRadius": 6, "pathWidth": 5 }` in the `camps` array of `data/clearings.json` as an example of the shape. Reuse the actual camp ID, avoid duplicate entries and choose widths for its animals. `homeRadius` must cover `roam`. The path runs half the stated width to either side of every home pair. This rule is clipped to the camp circle. Protect exposed plots outside the lanes with narrow named `circles` in world metres. Remove only agreed placed IDs from `data/placements.json`.
3. Verify the final planting pass calls `clearTrees` in `tools/biomes.mjs`. Keep the exclusion in the bake so the collision and visible forest change together. A regular circle clears trunks while leaving grass. Only add `grass` and `soft` for a separate visibility problem. Rebuild affected owners following [the delivery order](workflow.md#deliver-and-check), compare the actual removed IDs and plots, and resurvey on fresh ground. Check client and server collision over the same area.
4. Interpret each result narrowly. In the four-field repair 30 placed and 57 visible procedural trunks were removed. Another 17 hidden plots risked emerging. All 42 direct home crossings became tree-free, yet one Back Meadow line still crossed a rail. Fox Glade retained 23 visible trees. Keep the forest edge and check the hunt, including visibility of small targets in high grass. A clear path can still have a poor sightline.

## Carry the result into the journey

The original south road measured 2,092 m on its centerline versus 1,561 m straight. At 6.5 m/s the difference is 82 seconds. At the first hairpin only 217 m separated the player from the gate in plan view, yet 524 m of road remained. Project each stop onto the traveled polyline, add lengths to that projection, record the lateral offset, then walk the detour. For stacked roads check height and connected approaches. A nearer point below a cliff can be unreachable.

For each nonzero segment from A to B and interaction P, set D = B − A and compute `t = clamp(dot(P − A,D) / dot(D,D), 0, 1)`. The candidate road position is `A + t D`. Add `t × length(D)` to the cumulative length at A. Retain the shortest offset among walkable candidates. A closed loop may have two valid arrival times. Pick the one consistent with the current leg of the itinerary.

For a synthetic bend through [0,0], [60,0], [60,80], a post at [68,30] projects to [60,30], 90 m along the road and 8 m off it. At 6.5 m/s that is 13.8 s along the road plus at least 2.5 s out and back. If a fence forces a detour, draw the detour or measure the walk. Keep the original 90 m projection as a map reference.

Use a comparison map with shared landmarks, identical scale, synchronized view and a visible count per layer. A blank city on the original side can mean no quest givers, even while its buildings are present. A timeline selection should reveal the exact giver, field, recipient and earned opportunity. Pick a field job and a walk-in route, follow every selection through the map, then test a manual jump backward. The same ledger should explain why an offer is locked and how an unguided visitor can still enter town. See [writing quests](../../writing-quests/SKILL.md) for preserving that distinction in dialogue.
