# From Classic records to a new route

Use this when the request is to recover how an opening works or to match its pace. The worked numbers reproduce the archived study in `docs/research/first-road/{northshire,elwynn,stormwind,wow-spacing}.md`. They are a reconstruction with sources and assumptions. Re-check the records for any new edition. Never assume a live population, retention rate or time to finish from a database.

## 1. Define the cut before counting

The specimen is an ordinary new Alliance Human warrior, solo, empty bags, Classic Era. Start at Northshire Abbey. Stop after the first independently useful errand inside Stormwind. Include the intervening village and the roads you can take instead. Keep a second list for class alternatives, later returns, special entitlements, repeatable barter and other eras. Different starting letters are mutually exclusive. A catalogue spanning six classes will overstate the number of choices for one player.

Collect four views of the same content.

| Question | Evidence and extraction |
|---|---|
| Which jobs exist? | Start with the [Wowhead Classic zone list](https://www.wowhead.com/classic/quests/eastern-kingdoms/elwynn-forest). If the list needs JavaScript, enumerate [ClassicDB's category](https://classicdb.ch/?quests=0.12), then check individual Classic entries such as [quest 60](https://www.wowhead.com/classic/quest=60/kobold-candles). Keep ID, edition and evidence URL per row. Search by giver, ending contact, starting item and destination to catch jobs filed in other zones. |
| What is actually required? | Pin [QuestieDB Classic](https://github.com/Questie/QuestieDB/tree/5a68449a377a079b5266ded5ce8bcc132586de17). Join `data/Classic/classicQuestDB.lua` by numeric ID and inspect `src/corrections/Era/classicQuestFixes.lua` for changes. Use the schema for that revision. Distinguish “all”, “one of”, breadcrumb, mutually exclusive and optional referral. Check class, race, minimum and nominal levels separately. |
| Where is the work? | Join giver, taker, kill and loot-source IDs to `classicNpcDB.lua`, objects to `classicObjectDB.lua` in the same folder. Check map IDs, faction and levels. Expand a required item to all eligible sources. Inspect `support/DropTables/classicItemDrops.lua` for provenance. Use `support/QuestXP/xpDB-classic.lua` consistently, stating full-credit assumptions. Read item choices for the next fight. |
| In which order might someone do it? | Compare a [player itinerary](https://warcraft.wiki.gg/wiki/Elwynn_Forest_questing_guide) against the graph. Mark bundling, skips, early weapon detours and convenient returns. Guides tend to optimize. To claim a common order or typical time, obtain observations of comparable players. |

Record facts in your own words. A spreadsheet or JSON ledger with separate rows for quests, objectives, locations and route visits avoids multiplying rewards by the number of pins. Key the last by scenario and step. Give each uncertain field its competing readings and a test that could settle it.

For example, the [Milly referral](https://classicdb.ch/?quest=3903) lists 18 and 33. The [Era correction](https://github.com/Questie/QuestieDB/blob/5a68449a377a079b5266ded5ce8bcc132586de17/src/corrections/Era/classicQuestFixes.lua#L2728-L2735) uses 18 and makes 3903 optional for the field job. For a safe sweep, finish both 18 and 33. To discriminate, compare otherwise equivalent eligible characters after 18 with and without 33, before and after visiting the grower directly. Leave the disputed edge unresolved until observed.

## 2. Replay different intentions

Draw solid arrows for known gates, dotted arrows for useful order and separate symbols for offers versus hand-ins. Give every hand-in one owner even across chapter boundaries.

| Intent | Route and evidence from the archived graph |
|---|---|
| Just leave | Zero jobs. At the exit an independent offer, 2158, gives the inn as an address. |
| Earn the papers | 783 then 7, 15, 21 unlock 54. Four completions, 910 quest XP before departure. Revisit the northern ground for 10 Vermin, 10 Workers, then 12 Laborers in a more dangerous space. |
| See the valley | Start with two recognizable people. Pair 5261 and 33 with the first northern outing for eight meat drops. Take warrior letter 3100 after 7. At level 2 after 783, 18 opens the eastern work. Twelve bandanas buy a weapon option before the mine if desired. Return east after 18 for 6 and the 3903→3904→3905 crop branch. Take eight crates on the way to the named target. Finish upstairs. Count two separate eastern visits. |
| Follow both introductions | Twelve valley hand-ins, six local contacts, another at the gate, two hand-ins at Goldshire. Quest XP 2,465 locally, 2,800 after both. For level 5 at 4,800 total, the valley alone leaves 2,335 for combat and exploration. Record the level actually reached. |

Elwynn's 36 category entries included two late exchanges, a repeatable and an already counted inbound lead. That left 32 regional one-time jobs. A fresh city visit can require none. For one motivated trip, reach minimum level 3, take 60, gather eight candles, return for 61, then deliver to the apothecary. The suppliers are much stronger than the offer floor suggests. Other requests can progress on the same mine visit. One return now opens competing directions. In town, 332, 333 and 334 are independent errands, even though the recipient of one gives the next. The five-job example has seven distinct speaking contacts. Verify the direct-arrival player can also earn something in town.

## 3. Turn verbs into costs

Count credited actions separately from attempts. For a fresh solo sweep with distinct enemies, one eligible drop per success, no trade and no help, the lower bound is 32 fixed kills + one named kill + 8 + 12 loot successes = 53. Eight crate interactions are extra. For independent chances, expected kills are `33 + 8/p_meat + 12/p_bandana`.

- Guaranteed gives 53. At 0.8 each the mean is 58. With estimated rates 0.54 and 0.57351 the mean is 68.7. The two rates reflect different sources and eligibility assumptions. Neither yields a measured live conditional chance.
- For a slow-player tail, build a trial-count distribution for each item. At attempt n ≥ k, probability of completing k successes there is `choose(n-1,k-1) p^k (1-p)^(n-k)`. Convolve the two distributions, shift by 33 and read the first cumulative total reaching 90%. The study reports 61 and 76 for those two scenarios. Treat zero probability as unreachable.
- If two counters can advance on a single death, model the joint event until both are complete. With a direct kill counter and drops from those same kills, simulate the larger of the fixed quota and each sampled trial count. Do not add independent totals for the same death. Exclude loot before acceptance if ineligible. Account for stacks, failed pickups, escorts, group credit, tagging, respawn waits and competing players separately.

## 4. Turn coordinates into time

The study used Elwynn map 12 percentages, x 43–59 and y 25–53 for the valley sample. In the [Astrolabe map dimensions](https://github.com/cralor/TomTomVanilla/blob/master/Astrolabe/Astrolabe.lua), each percentage point here is 34.7083 yd east and 23.1458 yd south. From (48.92, 41.61) to a pin, use `hypot((x-48.92)*34.7083, (y-41.61)*23.1458)`. Use full percentages, not fractions of one. Recompute dimensions per map. For cross-map travel use verified common world coordinates or split the route at a matched gate. Never subtract local coordinates across maps.

Compute each distance first, then its median. The median of pin coordinates can land in empty terrain. At a [7 yd/s run](https://warcraft.wiki.gg/wiki/Movement) the 135, 173 and 307 yd northern medians take approximately 19, 25 and 44 seconds outward. Doubling those times yields about 176 seconds of radial travel. It omits mine turns, bridges, searching, fighting and looting. A contact only 19 horizontal yards away can require finding a staircase. Keep height, floors and route distance in separate columns.

Run the [field guide](field-guide.md) for the same-sized local clusters. The historical combined wolf sample had 47 possible pins and a 25.4 yd median nearest gap. At 7 yd/s that is 3.63 s, equivalent to about 23.6 m at Rivetland's 6.5 m/s outdoor run. A dense work site near 11 yd suggests about 10 m. Transfer the time between decisions. A seven-member field can match a local cluster without importing 47 creatures. Never infer the simultaneous population or wander radius from these pins.

## 5. Design a different reason to go

Write the job each leg does for the player, then put away the reference prose and art. Compare one decision at a time. These are the checks for the [playable Ash Mill itinerary](workflow.md#reconcile-timing-xp-and-competition).

| Reference decision | Local design and test |
|---|---|
| [Bandanas](https://classicdb.ch/?quest=18) can earn a weapon before a dangerous outing. | Deliver four iron to the smith in job 3 before fighting three foxes in 10. Check that the player can find, equip and use the blade. Try approaching Plum without doing 3. The upgrade helps, while 10 actually requires level 2 and job 2. |
| [Papers](https://www.wowhead.com/classic/quest=54/report-to-goldshire) and [the inn referral](https://www.wowhead.com/classic/quest=2158/rest-and-relaxation) reward different histories on one road. | At level 4 the board offers 17 to anyone and 18 to someone who finished the orchard. Let players take both, rinse the tin on the way and meet Marit once. Try the same trip without the orchard. Count one walk in either case. |
| [The shipment](https://www.wowhead.com/classic/quest=61/shipment-to-stormwind) gives a first city address. A walk-in can work independently. | The hamper in 706 gives the inn, hut and guard a shared problem. Rusk's separate count in 900 leads to the family who left the orchard. Arrive at level 1, skip the entire road and still earn 200 XP through 902. Jo then offers a reason to revisit the inn. |

The seven kills on the fox path and the 53 minimum in the full Classic sweep describe different workloads. Compare equivalent segments, including searches and returns. If matching elapsed pace matters, time comparable players through each segment before claiming it.

Use a second reference only to solve an identified gap. The Mondstadt study in `docs/research/first-road/mondstadt.md` suggests revealing the destination and meeting a local before the gate. It supplied no reliable distance scale. Here, use a real view of Alder from the approach and a contact at the hut. Verify the view at low draw distance and at night. Keep distant scenery physically present and reachable.

Hand the new cast, causal links, route ledger, costs and uncertain edges to [the route workflow](workflow.md). Reject a design if changing the new occupations, terrain and local economy back to the reference names restores the original incident. Preserve the player's freedom to leave, return, gear up or change direction.
