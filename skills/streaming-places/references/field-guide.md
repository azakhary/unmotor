# Field guide to a place that arrives on time and leaves cleanly

[Why did Ash Mill download a city?](#why-did-ash-mill-download-a-city) · [Calculate a real transfer budget](#calculate-a-real-transfer-budget) · [Work a room from placement to teardown](#work-a-room-from-placement-to-teardown) · [Inspect a baked silhouette](#inspect-a-baked-silhouette) · [Travel proof](#travel-proof)

Use [the workflow](workflow.md) to choose the right pack and registration points. Run these read-only diagnostics from a trusted game checkout with its dependencies already present. Set `SKILL` to this installed skill directory. The helpers use Node 22.18+.

## Why did Ash Mill download a city?

Give separate answers for **bytes reaching the browser** and **work after arrival**. Start from a cold published build, then compare a return visit on the same version. Keep the route, selected character, progress, camera, weather, frame cap and foreground load comparable. For a code-only audit, use available manifests, file sizes and import paths and state which rows still need runtime evidence.

| Question | Evidence |
|---|---|
| Which phase pays? | Record requests and initiators before the menu, before control, during background prediction, on the approach and at first use. Include page and worker contexts, cache hits and HTTP revalidation. |
| What gets built? | Measure decode, worker output, main-thread adoption, first upload, compilation and first draw separately. Count model buffers, texture dimensions, formats and mip levels alongside JS heap and typed arrays. Record time to control separately from server waits. |
| What scales with another city? | Group incremental bytes by shared startup, visible horizon, local visit and optional rooms. Compare the same scene before and after. Estimate the startup cost of a second similar city from the **shared increment**. Count its private packs separately for visitors and storage. |
| What remains? | Repeat the same outgoing and return trip without reloading. Compare active users, visits, workers, listeners and GPU resources after their grace periods. Distinguish browser caching from game ownership. |

For scale, splitting the common resident body download once reduced it from 18.4 MB to about 7.5 MB while the three packs together grew to roughly 22.3 MB. Recalculate both figures from the build in question.

For sharper walls, inspect `src/kit/surfaces/paint.ts` before enlarging a texture. A local coat defers the image request while its colour and relief slices are reserved in shared arrays from startup. Those slices stay after departure. Inspect the format and `bytes` in `src/engine/blocks/Stack.ts` for the packed mip levels. Doubling both dimensions quadruples texels in every affected slice. Reuse fine grain, stream larger private resources in bounded uploads and verify their release separately from the shared stack.

### Find the import chain

```sh
node --experimental-strip-types "$SKILL/scripts/trace-place.mjs" src/places/goon/models.ts src/main.ts src/places/all-models.ts
```

The [trace helper](../scripts/trace-place.mjs) asks `tools/places/graph.ts` for paths. The first argument is an exact file. Remaining arguments are entrypoints. With no entrypoints it uses the four startup roots from `tools/places/check.ts` at the time of writing. Pass current roots explicitly if they change. For these entrypoints the tracer found two different routes.

```text
lazy route src/main.ts
  static -> src/city/Cities.ts
  static -> src/places/models.ts
  lazy -> src/places/goon/models.ts
static src/places/all-models.ts
  static -> src/places/goon/models.ts
```

The eager tooling path is expected. A static path from game startup deserves investigation even if a shorter lazy route exists. The helper prioritizes static paths, then worker, then file-address and finally lazy paths. It reports one shortest chain in the winning class per root. Trace a suspected worker, another city's `live.ts`, or a heavy texture directly to inspect paths masked by this priority. A worker edge indicates a possible launch. An address edge can be a deferred URL. A lazy edge can still be invoked immediately by runtime data. The parser can miss nonliteral imports, aliases, server-provided paths and fetches assembled from strings.

**Find the first inappropriate dependency.** For example, a shared renderer importing a single local color constant may drag a complete facade catalog into its graph via re-exports. Keep the palette and recipe together in the region. Hand the shared renderer data through the pack contract. A type-only dependency can use `import type`. If another place genuinely needs the recipe, extract the common part with a neutral ID and audit its placements, collisions, door bindings, server data and saved references. Avoid changing a persisted ID without a migration plan. When a shared file imports one local value, fix that edge even if a second, lazy route already exists. Run `npm run places:check` to enforce the real rule. The tracer explains reachability and cannot waive a failure. Keep `data/places/lent.json` from growing.

### Check demand from data

1. A few sacks standing in another village once pulled Alder's whole registry into the village. Inspect `src/places/bring.ts`. For each cell it asks for the union of **asset names and placement IDs**, for both models and rooms. Audit both prefixes. Changing only a file location leaves a data-driven request intact.
2. `areasOf` in `src/places/areas.ts` instead groups visible-from-afar placements by **asset owner**. It bins by 256 m, then uses the actual min/max coordinates inside each bin. A stray outlier can create an entire unexpected loading area. Inspect the distance to that block, the active destination and the nearest-city data before calling a request a leak. The manager checks roughly every eight metres unless forced by a destination change. Ordinary arrival is below 1,500 m and departure at or beyond 1,900 m from all relevant areas. A nearby city's residents may arrive as background work.
3. Split worker and page evidence. The scenery worker loads recipes in its own realm and transfers packed geometry. The interior worker requests the building asset and placement ID. A fulfilled page promise cannot populate either worker. In the browser the package import aliases start with empty packs, while Node tools and tests get the full lists. A test that only calls the Node registry can pass with a missing browser registration.
4. A Playtest failure after the split surfaced as an unknown kit asset. The editor draft was checked before `bringAll()`. Check the order in `src/main.ts` and the lab's full-catalog setup in `tools/places/whole.ts`. Keep full loading scoped to the editor or draft. In ordinary distant views use `outline(asset)` when baked metadata exists. Missing small props can still require the real pack. Wait for `bring` for a cell that must stand. Never hide a missing recipe with substitute scenery.
5. Record browser requests by phase. Use a fresh game page and fresh cache for cold transfer, then a normal return trip for caching. Match hashed URLs to the same build's manifest and public indexes. Compare encoded transfer, decoded bytes and resident GPU bytes separately. Distinguish a retained URL or module from a resident mesh or decoded image.

### Diagnose repeated downloads

Read `deploy/railway/README.md` and `tools/release/pack.mjs` before recommending another bucket. Compare two visits with caching enabled. Digest paths should be long-lived and immutable. Mutable indexes must revalidate and point to the correct digest. Distinguish a 304 round trip from re-downloading a body. For a stale view, match the served page, client chunks, scenery index and referenced files to the same build. Check the actual origin and cache headers before attributing a mismatch to the place manager. CDN state is a deployment question. Keep any change to hosting, cache policy or release separate from a loading audit.

## Calculate a real transfer budget

`tools/places/budget.mjs` computes an estimate of bytes on the wire. The source checker uses uncompressed file sizes in KB for existing loans. For a release-size comparison use current generated assets, public indexes and a matching Vite manifest. On a permitted local build, run these commands from the repository root.

```sh
npx vite build --manifest
npm run places:budget
```

The second command reads `dist/.vite/manifest.json` and `public`. For an isolated build, pass the matching pair as `node tools/places/budget.mjs "$DIST" "$PUBLIC"`. Never use an old manifest to certify new content. A missing manifest or unmatched glob is a data problem. An overage is a measured size problem. A group with no limit is a coverage problem.

**Worked calculation.** The fixture in `tests/places-budget.test.ts` has a 2 MB main module, shared 1 MB chunk importing main again, 0.1 MB CSS and a 5 MB hero. The menu weighs 8.1 MB because each path counts once even through a cycle. A 0.9 MB city entry imports that same 1 MB chunk plus a 0.4 MB neon chunk. Its incremental cost with menu excluded is 1.3 MB. If the menu limit is 8 MB, the 0.1 MB excess is still real even when all city entries fit.

- `modules` starts from source names in the manifest and follows static import and CSS edges. Dynamic chunks need their own accounting. `files` counts named file matches directly. A new binary reached via `?url` may need explicit coverage. Verify an actual request against its budget pattern. The first wildcard in a per-place group captures the key for `each`, so check the directory structure and match count.
- `with` unions other groups. `without` removes paths already paid for. Shared costs and overlapping groups mean adding all rows would double-count bytes. Text-like formats in the tool's `TEXT` set use gzip estimates, other formats use their on-disk bytes. Limits are decimal MB.
- Example limits in `data/places/budgets.json` include 2.6 MB game code, 54 MB before the menu, 73 MB before Ash Mill and a separate 0.1 MB Goon horizon. These are ceilings from one revision. Read the file for current limits. Inspect both entry cost and per-place cost after moving anything. An item can shrink one by inflating the other.
- A late regression once brought every hairstyle into the menu, adding about 7 MB. The fix loaded a default per body and requested alternatives on use. A character keeps the last complete look or waits out of sight while dressing. `src/player/people/Hairstyles.ts` tracks users and idle time. The initial fix had type and logic checks only. To close the loop, remeasure cold bytes, rapid style switching, another player's first appearance and post-departure residency. A 7 MB source estimate cannot certify RAM, FPS or the release gate.

The coverage test in `tests/places.test.ts` compares the keys in `each` with the existing `models.ts`, `rooms.ts`, `live.ts`, `folk.ts` and `horizon.ts` files. Check the bytes too. A nested `import('./rooms/…')`, a downloaded photograph, a regional `crowd-*.bin` or a baked `*-far` file may sit outside these groups. Match it to actual source names in the manifest or shipped file list. For example, `the walking castle` explicitly includes its dynamic implementation, worker and data. The same review applies to a newly split pack.

A shared startup limit can pass while several regional limits fail. Check model, room and resident rows independently. Read every failure, including those from parallel work. Recheck the integrated revision after a merge and report outstanding overages even when the source checker is green.

If over budget, inspect the reported leading files, identify their first consumer, and reduce or defer the payload or move it behind the correct place boundary. Preserve the requested visual scope. Do not raise a limit just to clear a build. When creating a new group, cover its actual files and include the corresponding key in `each`. Check coverage and arithmetic before a heavy build with `node --experimental-strip-types --test tests/places.test.ts tests/places-budget.test.ts`.

## Work a room from placement to teardown

Consider a timed display at the shop on Moon Street. The sample placement in `data/placements.json` has ID `goon.moon-n.12`, asset `goon.gc03.moon-n.12`, X/Z (2599, 5846), scale 1 and yaw 0. Recheck those values and confirm it is present in `world.placements`. A house missing its far shape or a mistyped ID can break setup of the entire city's live content.

Check the placement before creating the script. The [anchor helper](../scripts/check-spot.mjs) uses the browser registry keys, the checkout's owner lookup and an existing local scenery bake. Run from the game root. Supply a matching public directory as the second argument if the bake is isolated.

```sh
node --experimental-strip-types "$SKILL/scripts/check-spot.mjs" goon.moon-n.12
```

Expect `goon` in the cell model and room lists, `goon` as area owner, a live entry, and matching source, cell and skyline transforms. The lists are this row's contribution to demand. A shared tree with a city-prefixed placement can request city packs yet have no area owner for `at`. Use a real fixed place-owned anchor. Repeated paths expand to multiple bays and need another anchor. A missing bake leaves this check unverified. For a new live entry run the check again after registration. This check cannot prove that the live module loads or that the running server serves this bake.

For a requested new room only, the following scaffold **writes source**. Inspect `tools/places/new.ts` first and check that the name is unused. The generator matches the structure of the current city entry with text patterns. Review its diff and adapt it if the entry has changed.

```sh
npm run places:new -- --room goon/lost-property goon.moon-n.12
```

It creates a room module and wires an entry like this into `together` inside `src/places/goon/live.ts`.

```ts
at(world, 'goon.moon-n.12', { ask: 60, drop: 90 },
  async spot => (await import('./rooms/lost-property.ts')).lostProperty(spot)),
```

A trial of this pattern confirmed the room code downloaded near the door. A top-level import would load it with every visit to the city. For a larger room choose a lead distance from measured arrival latency and approach speed. For example, when the first visible point is 20 m out, a 2 s load at 18 m/s needs at least 56 m, plus margin for variance. Teleports should take the preparation path. Do not stretch the on-foot radius across the city to cover them.

1. **Transform once.** In the spot's frame, X runs along the front and positive Z is out the door. Add solids to `spot.scene` and transparent content to `spot.waters`. Use `toWorld` for player comparisons. At origin (40, 3, 100), yaw π/2 and scale 2, local (1, .5, 2) becomes (44, 4, 98). Applying the transformation again to a child of the holder misplaces it.
2. **Prepare both obvious and rare states.** Create all meshes, materials and prompts at build. Begin hidden, set `frustumCulled = false` for rehearsal, include alternates and restore visibility and culling afterward. Current `at.ts` hides its two holders until warm completes. Children should still start hidden and first appear on update. A room first present at startup goes through the initial world rehearsal. After `play()`, `Contours.warm` compiles with real scene lights and draws guests offscreen into byte and half-float spare targets on separate turns. `rehearse` must be reversible and repeatable. No sound, gameplay or progress should be triggered by it.
3. **Separate synchronized display from ownership.** Derive the visible phase from `Math.floor(spot.now() / 12000)`. Precompute prompt positions, gate horizontal reach and floor height, and return a retained offer only for a visible item. A local opened flag is fine for a visual demonstration. For a shared chest, reward, collision or persistent door, route through [networking](../../spacetime-networking/SKILL.md) before implementation. A timed prop alone supplies no collision and a shared clock gives no authority.
4. **Abort and release.** Pass the room signal to fetches and listener registrations. Clean up partially created resources inside a builder that throws before returning its `Live`. Dispose geometry, private materials, audio and registrations exactly once. Let the parent detach holders. Never dispose `spot.stone` or shared textures. `nearby.follow` cancels pending work beyond drop, while `at.update` explicitly releases an already-built room. Resolved stale visits must never replace a newer one. Normal follow waits 15 s after failure. An explicit `prepare` can retry immediately.

### Exercise a cancellation without rendering

Run the [room lifecycle example](../scripts/room-lifecycle.mjs) against the checkout's real `at` and `nearby` implementations.

```sh
node --experimental-strip-types "$SKILL/scripts/room-lifecycle.mjs"
```

It uses two simple scene children and a synthetic warm callback. It probes 60 → 59 → 90 → 91 m, starts a new visit before the first resolves, then resolves the stale one. It checks that only the new visit can offer an action, releases it, injects a warm failure, checks retry and aborts the parent. Each of four constructed visits must dispose once. Adapt the builder, expected states and mocked world to exercise a specific room. This verifies lifecycle logic only. GPU work, real downloads and shader coverage require the game.

## Inspect a baked silhouette

When an upgraded lodge still turns into a box, check the actual packaged geometry. Pass **asset IDs** for fixed place models expected to have their own `simple`. This reads the existing local bake. Compare its revision with the game and confirm the rendered roof in motion.

```sh
node --experimental-strip-types --input-type=module - emerald.cutter emerald.cutter.saw <<'JS'
import { readFileSync } from 'node:fs'
import { openSilhouettes } from './src/kit/silhouettes.ts'
const index = JSON.parse(readFileSync('public/scenery/index.json'))
const rows = JSON.parse(readFileSync('data/placements.json')).placements
console.log(index.revision)
for (const asset of process.argv.slice(2)) {
  const outline = index.outlines[asset], place = asset.split('.')[0]
  if (!outline?.far) throw Error('No baked simple for ' + asset)
  const kind = outline.shape ? 'far' : 'near'
  const bytes = readFileSync('public/scenery/' + index.silhouettes[place][kind])
  const file = openSilhouettes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
  if (!file.assets.includes(asset)) throw Error('Missing from ' + kind + ' file: ' + asset)
  const mesh = await file.take(asset, outline.far)
  const ids = list => list.filter(p => p.asset === asset).map(p => p.id).sort()
  console.log({ asset, kind, source: ids(rows), skyline: ids(index.skyline), triangles: mesh.index.count / 3 })
  mesh.dispose()
}
JS
```

For the two Slate workshop variants expect three addresses each in both lists, in the `far` group. Reconcile mismatches by ID before replacing an asset. If the package is right but the game still draws the old silhouette, inspect the requested file and active batch at the problem distance.

## Travel proof

Respect the requested test scope. A representative physical route matters when the user reports degradation after travel. For example, start at Ash Mill, walk to the pad, teleport to Alder, take the helicopter back and run on the ground again. Capture `perf` through the actual transition and use `perf save` after the hitch. Compare the same view before and after returning. A fast sequence of jumps can miss sustained streaming, grass cost and heat. Record the actual cap from `src/app/pace.ts`, settings or the URL. A capped average can hide expensive frames.

Start recording before the first step. Mark the first resident, office, distant batch and fight, then a second office and the same crossing again. Compare load time, `renderer.info.programs` IDs, `linkProgram` calls, upload time and worst frame gaps. Identify which variants appeared during startup, hidden warmup and visible play. Equal totals can conceal recompiles. A clean shader count can still hide an expensive texture upload.

- **One hitch on first sight.** Trace outfit sheets through `src/city/people/bodies/index.ts` and `src/game/style/early.ts`. Prime shared textures at startup and local ones before the arriving layer draws. For a distant rock or other initially empty batch, rehearse its actual material, depth and shadow variants even if the spawn camera misses it. Repeat the same cold crossing.
- **A hitch at each venue.** Check for recreated materials and repeated crowd setup. In `src/housing/office/offices.ts` one clerk renderer serves several offices while individual staff come and go. Keep repeated work out of per-frame loops. Distinguish allocation churn from objects still owned after departure.

Use [frame gap diagnostics](../../profiling-performance/references/field-guide.md#frame-gaps) and `tools/perf/late.mjs` in an authorized lab to attribute slow draws and uploads. `tools/perf/soak.mjs` samples repeated trips after forced garbage collection. Both use scripted movement. If the reported ride still fails to reproduce, state that and keep the normal ride's recording separate.

If a distant city disappears, first confirm its batches are submitted. On an aerial route, compare the same frame with weather held fixed and check the climate beneath the camera. A fog bank on the route once hid a clear destination. Moving the streaming radius cannot remedy that.

| Step | Evidence to keep | Failure to isolate |
| --- | --- | --- |
| Cold menu → Ash Mill | Actual transfer by phase, program count, time to control, `fps` overlay Places and Scenery lines | Shared code, worker closure, nearest-city guesses, visible distant models |
| Walk, accelerate, turn back before the door | Request start, cancellation, camera X/Z, visible arrival, prompt and collisions | Compare room distance from the camera with whole-place distance from the player |
| Revisit, activate, fight, change weather | Program IDs, first-use frame gaps, no duplicate offers or leaked sounds | Use [first-draw diagnostics](../../profiling-performance/references/field-guide.md) for shader and upload stalls |
| Fly, divert, then teleport | Destination prefetch, cancellation, readiness under loading, continuous real silhouettes | Check `expect`, `prepare`, `ground.furnish`, skyline and geometry readiness separately |
| Leave beyond both thresholds and return | Active visits, retained recipes, resident geometry trend, repeat peak | Distinguish live teardown, model sweep and browser cache |

The Scenery counter covers just the model buffers. In `src/kit/families.ts`, `sweep` removes at most one unused family per call. Normally it waits 45 s after the last user and retains expected models. Above 320 million bytes, unused families can go after 3 s even if expected. In-use families stay. For a suspected leak, observe several sweeps, track user counts and repeat the same loop. A stable second peak with persistent recipe names can be healthy. An ever-growing count of live visits, listeners or used families needs an owner-level fix.

### Street windows

First check the [active glass path](../../furnishing-interiors/references/windows.md#2-know-which-glass-path-is-running). In `src/interiors/index.ts` and `glass.ts` the real street views behind closed panes currently select `goon.gc03.` plans. Registering photographs alone does not activate them elsewhere.

Trace a prominent window from `src/interiors/street/views.ts` through `render.ts`. Check projected share, floor, occlusion, room selection and the visible bays. Keep the correct backing until `finished` confirms that room's visible shell and furniture are ready, then blend. Waiting for every room in the building or for a fixed distance can leave a broad pane looking flat. Keep player sections ahead of street previews. Inspect `src/interiors/street/gallery.ts` for bounded uploads and release.

Walk sideways past a closed corner shop and look back, then enter and compare the furniture. Check upper floors, day and night, a crowded frontage and a delayed worker. Look for real parallax, a stretched edge or a view into the next street. After shader changes confirm the glass program itself is covered by `tools/shaders/check.mjs` and inspect the browser compiler output. A photograph digest alone misses a broken shader.
