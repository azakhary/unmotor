# Reconcile plans, beds and property records

Use this procedure for a unit count, a new city, an altered building footprint, a room shuffle or a housing office. The physical plan, property catalogue, live ownership and right to interact are independent sources of evidence.

## Count the thing requested

Run [count-flats.mjs](../scripts/count-flats.mjs) from a trusted game root with installed dependencies and `SKILL_DIR` set to this skill's installation directory. This script imports game code and reads local generated placements and the canonical catalogue. It writes JSON to stdout without a browser, world bake, credentials or database.

```sh
node --experimental-strip-types "$SKILL_DIR/scripts/count-flats.mjs" alder
```

Use a placed ID from `data/cities.json`. For a large city allow time for the full procedural fit. The script joins every `plan.homes` record to its unique front door, collects all rectangles belonging to the unit, deduplicates by door ID and compares the result with `readCatalog`. A missing or ambiguous door is an error worth inspecting.

| Question | Measure |
| --- | --- |
| How many units have plans? | `planned` and `purposes`. Include work units only where the planner represents them in `plan.homes`. |
| How many are in the local catalogue? | `listed` and both missing-ID arrays. This says nothing about availability, prices today or active leases. |
| How many have a standard bed? | `withBed` and `buildingsWithBed`. Uses the standard fixture set from `tests/interior-homes.test.ts`, counting a unit once regardless of number of beds or pillows. |
| How many have a lying interaction? | `withLiePose` via `objectsIn` and `obj.flat`. A unit must own a real registered fixture with a pose. The two difference lists identify decorative beds, missing facing or cases like daybeds. |
| How many players can rest simultaneously? | Sum actual available places per fixture, accounting for reach, admission, occupancy, rights and usable approach. This requires more than the plan count. A guest bed in an inn may be outside any flat. |

In a checked snapshot, Alder had 649 listed units. Its standard beds were in 580 units across 218 buildings, including 551 homes and 29 penthouses. The registered lying pose appeared in 592 units. `data/objects.json` also gives a daybed the lying pose. A studio can contain one. Highgate had 1,246 units, 1,082 with standard beds and 1,123 with lying poses. Goon had 423 for all three measures. Its separately assigned workshops and vacant storefronts do not all become deeds. Recompute these numbers on the target revision. The helper deliberately uses a nominal Y where a placement lacks absolute elevation. This works for unit membership. It does not test collision, standing space, occupancy or an account's rights.

## Preserve identity and office geometry

1. Trace `data/housing/cities.json` through `src/housing/settings.ts` and `resolve.ts`. The city must be placed, with a compiled plan and current resident data. Confirm the price factor, numbering origin, civic centre, bell and late venues, names and office placement. Preserve the numbering origin after sales. An explicit `plan.address` can preserve surveyed street names and house numbers even when a nearer road changes.
2. Keep the same front door ID beginning with `plan.key + '/'`. `tools/housing/flats.mjs` finds a gate with `to === home.id` and `from` outside that home's room IDs. It uses the world sill, inward direction, room areas, sun and windows, floor, shop underneath, lift, transport and neighbours for display and other derived data. Check effective availability and identity separately. Moving an unpinned lot, rotating its door, shifting a stair or renumbering a floor can affect an existing contract.
3. Inspect `tools/housing/flats/rooms.mjs` for room names and the layout signature, `facts.mjs` for facts and `prices.mjs` for derived amounts. The current survey reads `ride.name` from the nearest passenger stop. A city with homes and no eligible tram, cable or boat stop needs an explicit no-transit case in the survey and fact consumers. Preserve the actual geography. A tug cannot serve as a substitute for a stop.
4. Register the office by placement in `data/housing/cities.json`. In `src/interiors/housing/{office,room,layout}.ts`, `installOffice` tries public ground-floor halls or shops and compares four orientations. Inspect its refusal before changing a room. Match clerk count to the fitted arches. A city with `selfService` takes a different path through a street-facing desk with no clerk. Compare `alder.town-hall` with `goon.whistle-n.65`. Trace the result through `src/housing/office/offices.ts`, `src/ui/housing/` and `server/src/housing/offices.rs`. The first office can sign for cities without one. Verify city, signed-in authority, counter normal, visitor approach, queue space and front/back checks at the correct height.
5. Keep client previews in `src/housing/rules.ts` aligned with authoritative logic in `server/src/housing/`. Use [networking](../../spacetime-networking/SKILL.md) and inspect the public BitCraft source first for server work. For an isolated review keep mock transactions and disposable test records separate from real ownership.

## Follow one key to its bed

For a mixed-use address, confirm which record the door leads to. Compare the floor schedule, `plan.homes`, catalogue ID and actual occupant. A workshop with a door, a shop marked for rent and an unassigned floor are three different cases. Do not create a residential deed or grant bed access from a commercial label.

1. Follow `src/housing/keys.ts:goalOf` from **Bag → Keys** to the building's real street entrance, then its indoor floor and door. Compare the plan in the housing book with that walk. A map pin at the lot centre can send the player to a closed shop instead of the stairs. Keep the route on foot. Avoid adding a direct teleport or a second floor picker to work around an incorrect key target.
2. Check the right **at use time**. `src/housing/standing.ts` previews what `server/src/housing/rights.rs` decides. An unexpired blue viewing key lets the visitor unlock the flat. Only a resident may sleep in its resident-only bed. While let, the tenant is the resident, even if the owner still sees a gold key. Without a tenant the owner is the resident. Check the active character, expiry and a change of tenancy. A public guest bed follows its own fixture rule.
3. Trace the fixture's `flat`, orientation, height, reach, free place and wall or door obstruction through `src/objects/placing.ts` and `server/src/objects/mod.rs`. Check **E** to lie down, **E** to get up, refusal from the landing or floor below and release on lost rights. Turn away before lying down and check the sleeper stays in view without a camera jump. See `tests/follow-camera.test.ts`. An open door or a visible mattress proves none of those permissions.

When the housing preview itself is in scope, inspect `docs/housing/SPEC-2.md`, `src/ui/housing/Book.ts`, `src/housing/atelier/` and `src/app/standstill.ts`. Keep the light paper spread a fixed size across tabs. Show a readable ink plan, façade, a small unobtrusive map pin and an on-demand furnished view. Check the bend, thickness, moving bookmark and pointer on the turned sheet. Reuse printed pages until their content changes and let the covered world rendering rest while networking continues. Avoid simultaneous full-rate scene and preview renders, hover colouring and a separate inbox outside the office. Check the slowest frames at first open, mid-turn and when requesting a furnished view. Verify that damage, large displacement and closing the book wake the world view in `src/main.ts` and `Book.ts`.

## Preview a change without overwriting deeds

After the city, merged placements and residents agree, this writes a **review pair** to `output/housing-review/flats.json` and `flats.rs`. Preserve any prior review that still matters.

```sh
node --experimental-strip-types tools/housing/flats.mjs --review
```

Read both the review JSON and `data/housing/flats.json` with `src/housing/catalog.ts:readCatalog`. It reconstructs full IDs from each building key plus a door suffix, resolves packed room references and returns maps. Compare by ID and by civic address. Flag additions, removals, reassigned units, duplicate addresses, changes in `layout`, floor, unit type, window count, room area, sill position, inward direction and price. Compare ordinary and top floors separately. A review run skips the canonical comparison guard, so successful generation alone cannot establish compatibility.

For an authorized local review, point only the isolated client at its review catalogue. The Rust selector in `server/src/housing/mod.rs` is conditional on **both** tests and the `housing-review` feature. With current local geometry and the review export, `cargo test --manifest-path server/Cargo.toml --locked --features housing-review housing` exercises the matching housing tests. A normal server build still uses the canonical catalogue. Focused client checks can use `node --experimental-strip-types --test tests/housing-cities.test.ts tests/housing-offices.test.ts tests/housing-rules.test.ts`. State which data they actually read.

The unflagged generator **can write** `data/housing/flats.json` and `server/src/housing/flats.rs`. Its guard stops when a known ID disappears, room signature changes or address differs. It does not protect every derivative change. `--accept` bypasses that guard. Treat a mismatch as a design or migration decision. Compare affected IDs against authorized current ownership, deeds, tenancies, reservations and receipts before any replacement. A historic zero count is stale evidence. Preserve existing terms and player access. If an approved replacement requires migration, record an explicit old-to-new mapping, rollback point and verification of equivalent access. Until authorized, leave canonical data untouched and present the review diff.

After a permitted canonical rebuild check that the JSON and Rust pair agree, boot only the intended isolated test environment, and verify approach, office dialogue, entry, denial, exit, reconnect and occupancy for representative users. Keep production publication and actual payments outside this workflow.
