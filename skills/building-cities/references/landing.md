# Compile, bake and verify

[Pick the shortest complete path](#pick-the-shortest-complete-path) · [1. Compile the local plan](#1-compile-the-local-plan) · [2. Place and inspect the merged scene](#2-place-and-inspect-the-merged-scene) · [3. Regenerate dependencies](#3-regenerate-dependencies) · [4. Inspect the result](#4-inspect-the-result)

Run commands from a trusted game checkout with Node 22.18+ and installed project dependencies. Check the active package scripts. These are **writing commands** unless marked inspection. Use one integration owner and a staged game tree for a large change. Ensure the current data, ignored bake inputs, required local tools and generated assets are present. Preserve existing work and compare the outgoing diff, including files that Git ignores. A second checkout can still point at the same local multiplayer database.

## Pick the shortest complete path

| Change | Required propagation |
| --- | --- |
| Paint or relief detail within unchanged bounds | Check geometry on affected assets, reload and compare installed near model. If distant paint or silhouette changes, regenerate scenery. |
| New model, position, extent, landing, walkable deck, door or solid | Update its owning generator and registration. Rebuild placements, repairs, scenery and local server geometry. Regenerate dependent map, navigation or room data where affected. |
| City layout, height, streets, canals or broader world geography | Use all applicable stages below in order. A village with unchanged terrain skips the city compiler and ground stages. |
| Room, legal unit or visible shop window | Use the [interior workflow](../../furnishing-interiors/references/workflow.md) for room checks, window captures and housing comparison before any catalogue replacement. |
| Only schedules | Run the owning people compiler. Check paths, generated client output and corresponding server data. Preserve durable IDs. |

## 1. Compile the local plan

**Choose the generator by ownership.** The city commands below are for records in `data/cities.json`. Other places usually have their own generator or editable layout. Inspect the replacement prefix before running it.

- Slate uses `tools/emerald/place.mjs`. It replaces both the northern survey (`north.slate.*`) and `emerald.*`, including six older workshops now keyed by `emerald.cutter.*`. Inspect both sets. Preserve relative elevations in `tools/emerald/slopes.mjs` when moving the lots. A level road can pass a walking test while losing the entire climb.
- Reed End uses `tools/reed/land.mjs`. Even without `--go` it regenerates plans and pictures. With `--go` it writes the village before inserting the tunnel, since replacing `reed.*` would otherwise delete the tunnel. Inspect the resulting placement IDs before baking.
- For a village, recompile affected residents with `npm run village:folk -- <folk-id>` once the new rows and terrain are ready, before final scenery and server checks. Use the ID in `data/village/places.json`. See [the survey](site-survey.md). Inspect any draft map the compiler may be reading. Check the resulting routes and `npm run db:adventure` for affected quest references.

```sh
npm run city -- alder --only build --preview output/alder-plan.jpg
npm run city -- alder --only dress
```

Create the preview destination directory first. These scoped commands write into `data/alder/` as well. Inspect `plan.json`, `height.bin`, `placements.json`, `dressing.json` and the compiler's own warnings. Check edges, missing models, rejected street furniture, duplicate lots, expected frontage and changed addresses. If dressing changed, run `--only build` again because terrain grading takes street furniture into account. Then `--only paving`. For populated builds follow with `--only people` for `nav.json`, `people.json` and `people.bin`. Check homes reached, moments with trajectory, speed or ground errors, and changes to resident IDs or activities. `npm run city -- alder` runs build → dress → conditional rebuild → paving → people automatically via `tools/city/compile.mjs`. Don't do both sequences. Use manual steps if retaining an intentionally empty art preview.

For Goon, `node --experimental-strip-types tools/goon/check-routes.mjs --blockout --json` after build and dress inspects the candidate public paths. Omit `--blockout` once all doors are expected to work. Don't call a blockout result evidence of working rooms.

## 2. Place and inspect the merged scene

```sh
npm run city:place -- alder
npm run mesh:check -- alder.quay.12a
```

Replace the example city and model ID with the actual targets. `tools/city/place.mjs` reads paving metadata and uses `rows.mjs` to replace the city's prefixed placements plus covered country milestones, validate the merged result, then update `data/placements.json` and `data/cities.json`. Review removed rows and `placed,area,pages,blocks`. If a model on the map is owned by a different generator, rerun that generator where needed. For an elevated helipad after its host is placed, run `node --experimental-strip-types tools/flight/place.ts` before scenery. Keep unlock numbers stable.

If the mesh report has automatic repairs, run `npm run mesh:fix -- alder.quay.12a` or the confirmed affected prefix for a full pass. Preserve the relevant `data/mesh-repairs/<place>.json` with the source. Review ambiguous mixed finishes, coplanar trim and zero-area triangles manually. Rerun the affected check after a recipe correction. The scanner sees the mesh in isolation. It cannot see a deck over same-height terrain, two separate façades fighting for depth or a collision snag where cells meet.

## 3. Regenerate dependencies

For a full terrain pass the checkout separates the terrain generator from npm's automatic postbake hook. Use the direct command so the biome placement stages fit between them. Stop at the first failing step.

```sh
node --experimental-strip-types tools/bake.mjs
node --experimental-strip-types tools/wilds/dark.ts
node --experimental-strip-types tools/wilds/mire.ts
node --experimental-strip-types tools/wilds/waste.ts
node --experimental-strip-types tools/wilds/place.ts
node --experimental-strip-types tools/water/build.mjs
npm run postbake
npm run flights
npm run db:geometry
```

- Terrain writes `public/world/index.json` and tiles with a revision and routes in a normal full bake. Check the correct output target. Restage biome landmarks on the new terrain. `npm run bake` alone would immediately trigger `postbake` without these intervening stages.
- `postbake` calls roads, scenery, fields and map. `scenery` first compiles transport, then builds cells, interiors, model silhouettes and index. Build water first. The river route compiler reads `data/water/physics.bin`, scenery hashes it and cartography keys the scenery revision plus `data/water/frozen.json`. Running water only after postbake risks stale boat schedules and map tiles. `db:geometry` runs scenery again, including the new water digest, followed by `tools/server-geometry.mjs` and adventure validation. This final dependency matters. For changed cartography inputs after the map was drawn, refresh `npm run bake:map` and compare minimap and paper map against the shoreline.
- Recompute `flights` when the pad, city or terrain changes. Inspect the lift to deck walk, passenger side, crossing wires and arrival heights. A single-course report does not update the saved timetable.
- For changed units, survey housing **after** matching placement, city and people data exist. A review export is isolated. The standard client and Rust module still use the canonical files. Keep saves and known addresses intact. For a new market, [trace the office and clerks](../../furnishing-interiors/references/housing.md#preserve-identity-and-office-geometry) from the city settings to the physical counter and server. Listings alone prove only the catalogue.
- Geometry generation does not start or install a server. `npm run db:test` regenerates geometry and runs Rust tests, so choose it instead of the final geometry-only stage when appropriate. `npm run build` has its own prebuild and is not a substitute for the chain. `npm run dev` has a predev that can touch a local database. Verify the target and authority before any shared server action. Route server behaviour changes through [networking](../../spacetime-networking/SKILL.md). Use the project's authorized release process for deployment.

## 4. Inspect the result

Run applicable checks once per integrated batch. Select a failing subset for repair. If the user has taken the playtest or asked to stop testing, hand off promptly at that boundary. For a progress request, lead with the usable link if available. Include the query or travel command, mode, arrival direction and first action. Distinguish authored, placed, baked, installed and played. [Trace the actual local copy](../../working-locally/references/field-guide.md#when-a-change-is-missing) and match the served world and scenery, generated server revision, running module and current housing catalogue before claiming multiplayer is ready.

```sh
npm run lint
node --experimental-strip-types tools/goon/check-routes.mjs --baked --json
node --experimental-strip-types tools/goon/check-rooms.mjs --baked --json
node --experimental-strip-types --test tests/bridges.test.ts tests/goon-bridges.test.ts tests/gorge-bridge.test.ts tests/rope-bridge.test.ts
```

The two GC scripts are city-specific. Adapt the checks around the new landmarks for other cities. `lint` includes `places:check`. For bundling changes, check a fresh manifest with `npx vite build --manifest` and `npm run places:budget` using prepared inputs. Explain overages by new dependencies, mesh weight, texture bytes or preload behaviour. Keep `data/places/lent.json` unchanged. Check a distant start does not fetch this place and that departure releases it.

**Walking and collision.** Use the actual character solver against compiled geometry first and baked cells last. Report counts, skipped doors, unreachable rooms and worst sill and step. Spawn at each real arrival on its supporting floor. Cross from the country road, continue through the gate, both branches and back, including a capsule radius beyond each joint. Test centre and lateral lines both ways on foot and by the intended vehicle. Query wheel support at rider height so tilt follows the visible deck above the riverbed. On a custom bridge compare `tools/city/bridge-grade.mjs`, `tools/city/bridge-decks.ts` and `src/city/fabric/solids.ts`. A gorge start on bare terrain may be dozens of metres below the road. A return-only snag can be a support a few millimetres too high. Inspect plank profiles, quay openings and the road smoothing distance after the gate. Never hide the issue with a jump or a collision exemption.

**Stairs and landings.** A visible flight can be decorative over a riverbed. A tower of solid blocks can stop a capsule on the first step. Follow the route from below, through the turn and onto the street.

1. For placed steps inspect `src/kit/steps.ts`. Use connected level and sloped decks with solids tucked below the approach by the capsule reach. Cut both the visible rail and its collision at landings. Keep adjacent rails protective. Clear kerbs, posts, boats and planters across the full turn.
2. On Alder's quay use `moorings` in `src/city/fabric/walls.ts` for geometry, landings and tread counts. In `src/city/ground.ts`, movement follows a continuous slope while foot IK samples individual treads. Keep the server's walk support in sync. Lengthen an over-steep run instead of relaxing the player's climb limit.
3. Check the centre and two offsets, swimming out where applicable and returning at a run without jumping. A centre pass missed a narrowing handrail at the turn. See `tests/quay.test.ts`, `tests/skeld-steps.test.ts` and `tests/reed-stairs.test.ts`. Choose the matching case.
4. Keep proven support while shaping the visible stone, arches, posts and handrail. For diagonal patches on flat faces compare the actual game shader to the preview before changing normals. A preview that filled each triangle with a single corner colour produced false seams. Inspect bevel tips and joins from both the water and the street.

Walk from the street through each entrance to the first clear position inside and back out. Check each separate street door and the colour of its leaf, frame and shutters together. Inspect glass from both sides during a detail change. For tall buildings check the lining cut and cabin at each [lift landing](../../furnishing-interiors/references/field-guide.md#doors-and-lift-landings). For a long apartment corridor check both stairwells and usable homes along its length. Measure [clearance and camera travel](../../furnishing-interiors/references/windows.md#5-walk-the-failure) before widening a cramped hall.

Compare a bridge deck across detail changes as well as along its edges. A reduced arch with a different curve can lower the visible road under steady wheels. For moving speckles, compare two nearby camera positions. Inspect collisions, terrain overlap, gaps showing water and the contour pass separately. Check the [assembled crossing](../../modeling-scenery/references/field-guide.md#check-a-crossing-as-one-piece) after terrain packing. For a flickering frontage follow the overlap through the shared recipe, trim and brick at each junction, then repeat the camera sweep across its variants.

### From arrival to an activity

For a playable settlement, trace a visitor's actual route from the approach to one promised destination, then check the other requested activities against the same standard. Confirm the map and spoken directions lead to the entrance. Follow the prompt through purchase, boarding, use or quest hand-in and back out. Check that another worker crossing the path cannot steal a pickup prompt. Keep assisted travel, scripted movement and ordinary play separate in the report.

- **Slate.** [Measure the rise](site-survey.md) first. For a baked inspection run `node --experimental-strip-types tools/emerald/walk.mjs` for streets and wheel contact and `node --experimental-strip-types tools/emerald/rooms.mjs` for room placements and doors. Compare the road profile with the recessed pit and raised hall separately. For gameplay verify refusal at the gate, guest entry, then Watch access and the reward. See [gated routes](../../designing-quest-routes/references/gated-hubs.md).
- **Skeld.** Follow `docs/skeld.md` to the lake, a seller, the chairlift, the descent and a snowmobile loan. Check gear, braking and return. A fresh map can still omit ice because it supports a player like land. Check `src/ui/minimap/winter.ts` and `tools/cartography/ink.mjs` for the same surveyed shore in both maps.

### Visual and runtime checks

Repeat the same arrival, inside/outside threshold, rear, skyline, day and night cameras. Verify expected near assets have loaded. Check one continuous approach, inside/outside crossing, occlusion behind a building, transitions between detail levels, possible rail clipping, water entry/exit and working stops. Wait for the appropriate room and floor before capture. For time gates test either side of opening and closing using the same clock players use. Test a fight on an appropriate route and check `renderer.info.programs.length` after preparation, first sight, entry, return and combat. Compare frame times, calls, triangles, memory and loading time against the same view and load. Attribute any program growth to a prewarmed pack or investigate first-use compilation. See [profiling](../../profiling-performance/SKILL.md). A stationary shot and a warm shader count alone cannot substantiate 120 FPS.

**Troubleshooting.** An old silhouette points to stale scenery or an unchanged `simple`. A doubled block points to an additive preview instead of replacement. Floating landmarks suggest the post-terrain generators were skipped. Walking on a canal calls for inspecting water physics and the bridge support profile. A revision mismatch calls for comparing served terrain and scenery with generated and installed server geometry and the actual checkout serving each, without deleting player data. If one stage fails, keep the previous playable build available and resume at the earliest affected input.
