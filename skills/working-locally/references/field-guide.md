# Find which local copy a player is actually testing

[Preflight without starting anything](#preflight-without-starting-anything) · [When a change is missing](#when-a-change-is-missing) · [Pick an origin and mode deliberately](#pick-an-origin-and-mode-deliberately) · [Developer console and player chat](#developer-console-and-player-chat) · [Recover a seemingly empty editor](#recover-a-seemingly-empty-editor) · [Case 1 · The map was stuck while the minimap worked](#case-1--the-map-was-stuck-while-the-minimap-worked) · [Case 2 · The new pump worked on a preview but was missing from the usual game](#case-2--the-new-pump-worked-on-a-preview-but-was-missing-from-the-usual-game) · [Case 3 · The game kept reconnecting while both processes were up](#case-3--the-game-kept-reconnecting-while-both-processes-were-up) · [Isolated local review](#isolated-local-review)

Start with the browser origin, the checkout or snapshot behind its listener, the assets it serves and the online module it connects to. Each can have a different revision.

## Preflight without starting anything

From the checkout root, set `SKILL` to the installed `working-locally` directory. The [read-only preflight](../scripts/check-local.mjs) reads files and selected shell settings. It does not execute package commands, load game modules, open a socket, read credentials or print environment values.

```sh
node "$SKILL/scripts/check-local.mjs" dev
node "$SKILL/scripts/check-local.mjs" build
git status --short --branch
git rev-parse --short HEAD
```

- Read the indented order before selecting a command. The helper follows literal `npm run` calls, npm pre/post hooks and direct `node tools/local-db.mjs` calls in current package scripts. It cannot see subprocesses spawned inside those tools, conditional shell logic or npm settings that disable hooks. Verify the relevant scripts in `package.json`.
- `predev` includes bindings → WASM build → geometry → scenery → transport. It also calls `local-db ensure`, which **can publish** if the saved identity or module digest changed, or if the name has no publication record. The later atlas, fields, cartography and VFX steps can fail after that happened. A failed Vite launch does not imply the database stayed untouched.
- `prebuild` rebuilds generated assets, including scenery and the adventure catalog. `npm run build` can therefore change files and make the current server geometry stale. `npm run lint` type-checks and checks place ownership. It cannot regenerate missing bindings. `npm run bake` also runs `postbake` and should be coordinated with other users of that checkout.
- The helper checks the joined revision `world.revision + ":" + scenery.revision` against `server/generated/world.rs` and compares grid extents and cell sizes. It lists client and module prerequisites separately. Exit 1 indicates a failed minimum Node version, missing or incompatible geometry inputs, a shell target discrepancy, or invalid input. A new unbaked checkout is expected to lack files. Client-only visits need no Rust geometry. A match only covers files on disk. A stale WASM, an older running module, a different origin, or stale source inputs can still disagree.
- The shell comparison covers `MMORPG_DB`, `VITE_SPACETIME_DB`, the standard local socket and an explicit `CARGO_TARGET_DIR`. A relative target can point the disposable fixture at a different binary from Cargo. The helper flags this for fixture scripts. Check Vite's selected mode, environment files, Cargo config and shared output symlinks privately. A custom standalone can be intentional. Do not paste configuration contents into shared logs.

When the player provides a port, identify the exact process first. On systems with `lsof`, set `PORT` to the observed browser port and `PID` to a listener from the first result before running the second line.

```sh
lsof -nP -iTCP:"$PORT" -sTCP:LISTEN
lsof -nP -a -p "$PID" -d cwd
```

Inspect the launcher if it can serve from a different root. A review script can serve a frozen snapshot. For ongoing owner review, serve the agreed working tree on the requested port and say when a shared bake makes it unsafe to reload. A root page version generated from a Git tag cannot identify uncommitted source. In an authorized local review, verify the requested change itself or the served asset revision. Preserve unrelated sessions. Keep automatic refresh disabled in the root Vite config. Reload the page for changed browser modules. A page refresh cannot install changed server middleware. Confirm any automatic config restart or restart only the process you own when needed. If a dependency update still serves old code, compare the exact response and locked version. On an owned Vite instance use `--force` for one restart to re-optimize dependencies. Leave browser storage and other projects' caches alone.

## When a change is missing

Establish which stage the player expected. A restart cannot install an unimplemented preview. Check the exact page, location or selected outfit in the serving checkout before rebuilding.

| Symptom | Trace the requested result |
| --- | --- |
| The old study still appears | Compare the approved revision with the page’s actual image links. Check the thumbnail, detail view and exported copy separately. Label studies still awaiting approval. |
| A patch of grass ignores a global change | Trace the field kind and placement at those coordinates. An old hand-placed patch can bypass the shared renderer. Compare [the ground with and without blades](../../shaping-terrain/references/planting.md#diagnose-grass-in-motion) in that build. |
| A regional cue reverted after a merge | For a required file at `ASSET`, compare `git ls-files -- "$ASSET"` and `git check-ignore -- "$ASSET"`. An ignored recording can disappear in a worktree move and enable an old fallback. Trace the [requested cue](../../integrating-sound/references/workflow.md#existing-region-playback) through the destination build, browser response and active player on both sides of the boundary. Report whether playback was heard. |
| The wrong outfit returns or the bag is empty | In `characters/game/main.ts` check the remembered face and hair pair, worn defaults, available exports and selected variant. Keep retired options out of review. Trace [the packed garment](../../fitting-garments/SKILL.md) to its game item, published catalogue and intended local character’s saved inventory. A grant changes data and needs its own scope. |
| Only a returning player loses chat art, the minimap is blank or the HUD flashes when walking | Keep the saved session. Compare a fresh start with a normal upgrade. Check the requested atlas JSON and image versions, first shader error and early mesh registration in the split bundle. Use the [UI diagnostics](../../recreating-ui/references/runtime.md#common-mistakes-in-a-running-game) for the matching symptom. |

## Pick an origin and mode deliberately

| Intended evidence | Entry on the chosen origin | Common trap |
| --- | --- | --- |
| Online character and authoritative behavior | `/` | An open menu alone does not prove a successful subscription. |
| Current editor draft | `/editor/`, then Play | Bare `/?playtest=1` requires a draft on that origin unless a preview or tour overrides it. |
| Inspect the saved placement document | `/editor/?saved=1` | Play calls save. Opening the saved map does not by itself authorize replacing a draft. |
| Inspect the compiled local map in development | `/?playtest=1&visit=2100,2720,0&hour=12&weather=clear` | The `visit` tuple is X,Z,yaw in **degrees**, with zero facing north. Placement document yaw is radians. |
| Construction-specific tour | Check its launcher and `src/main.ts` guards | A link containing `goon`, `review` or `site` can rely on special configuration. Copying its query into the normal server may select another mode. |

The draft branch in `src/main.ts` loads all place modules to support editing. It cannot validate how much a player downloads on arrival. Use the compiled map and a normal entry for [place streaming checks](../../streaming-places/SKILL.md). Offline actions demonstrate presentation and local rules. Use multiplayer evidence for persistence, inventory authority and other players.

For a walkable preview choose a safe approach outside the landmark with an unobstructed line of sight. Give the **complete** URL on the requested origin. Bare `/` can send the owner to sign-in. Include the first turn, control or interaction, any time or level requirement, and whether travel was simulated. For a night review on a dev server, append `hour=21` or use `time 21` if sign-in dropped the query. When the owner is testing, leave that server available and state if you only verified the listener. A still camera, staged level or inspector jump cannot establish that the normal journey works.

For a HUD-free screenshot use `ui off`. Keep the visible player, normal follow camera, running, turning and zoom. Opening a game window can restore the interface. To show a specific saved character use their normal authorized session. An offline visit uses a local test character.

## Developer console and player chat

| Need | Where it belongs |
| --- | --- |
| Inspect the local world or take a picture | After entering the development game, press backquote or tilde. Type `help`, `fps`, `teleport Ash Mill`, `time 21`, `weather clear` or `ui off` without a slash. Restore with `ui on`, `time auto` and `weather auto`. A stock `visit` forces clear weather for an absent or unknown kind, including `weather=auto`. Use the console to return to the local forecast. |
| Add a local command or button | Implement `CheatCommand` in `src/dev/` and register it once in `src/dev/attachConsole.ts` before `createConsole`. Set `button.label` and either `args` or `choices` as needed. `DevConsole.ts` builds the toolbar in registration order and sends buttons through the typed command path. Keep the panel full width at the top (`src/dev/console.css`) outside the variable-width, 1080-unit-high Pixi stage (`src/engine/viewport.ts`). Guard the import in `src/app/runtime.ts`. |
| Give players a command | Type `/` or `/help` in **online chat** for the private list. `/teleport` lists destinations, `/teleport Ash Mill` travels there. Named travel works outside development. Preserve `src/game/Teleport.ts` ground preparation, landing checks and server relocation. `reset` is a destructive console action, never part of a connectivity check. Character naming now happens during creation. |

For a local filming aid, keep the command development-only and check its behavior in normal online development as well as offline when authorized. For example, `src/dev/BuddyCheatCommand.ts` remembers a companion on this origin. Pressing Buddy again toggles it off. Use `buddy stop` to remove it deliberately. Only this client sees it.

For intermittent hitches, use [the profiling workflow](../../profiling-performance/SKILL.md) when measurement is authorized. Match the browser, power mode, cap, resolution and route. Start `perf` before the transition, play through the slowdown, run `perf` again and use `perf save` before reloading. Inspect single-frame gaps and resource trends separately. A stationary run cannot rule out a traversal fault or establish a leak.

For a new slash action follow `server/README.md` under **Adding commands**. Bind server behavior in `commands!` in `server/src/commands.rs`. For client behavior implement `ChatCommand` in `src/network/ChatCommands.ts` and register it once in `ChatSession` in `src/network/chat.ts`. Server-only actions need no client stub. Preserve the private `Commands: ` response format, the client merge by name and help during cooldown. A hand-maintained list or server list alone can omit commands. A disconnected client must surface the error. Help and errors must stay out of General and overhead speech.

When command checks are in scope, `node --experimental-strip-types --test tests/console.test.ts tests/chat-commands.test.ts` covers shortcuts, registration, parsing, private help, duplicate rejection and travel failure. For changed server behavior include the registry tests in `server/src/commands.rs` and check both sides of a real session when authorized.

## Recover a seemingly empty editor

1. Record scheme, host, port, browser profile, lab and selected project. Even `localhost` and `127.0.0.1` are distinct hosts. Check the original origin before touching storage.
2. In `src/kit/layout.ts` the draft key uses world **extent**. A different spawn or terrain revision with the same extent should retain the draft. A new port, host, profile or extent can make it appear missing. The editor library stores GLBs separately in the `models` object store of IndexedDB `mmorpg.editor`. Keep the original supplied GLBs when transferring an export.
3. Export any unsaved working copy before reconciliation. In `src/editor/index.ts` a failed restore protects the existing draft. A changed stored value blocks a stale tab's save. Resolve that conflict by comparing exports. The saved-map route retains a differing prior draft on the first successful replacement. Do not use Reset to test recovery.
4. After an authorized import, select a distinctive item, reload and verify both the selection target and its geometry. Play saves the document and may use `focus` to start near the selected item. Check the saved map and draft separately before changing `data/placements.json`.

For a lab, use its own launcher. Existing defaults are `characters` 5192, `hero` 5195, `npcs` 5198, `interiors` 5191, `roads:lab` 5196 and `vfx` 5189. These are npm script names. Read the actual listening address in the startup output. The character configs consult `PORT` and the FX lab consults `VFX_PORT`. Starting on a new origin is useful for isolation but will not show the old origin's browser state. A saved lab edit and an exported in-game pack are separate deliverables.

## Case 1 · The map was stuck while the minimap worked

During a large local tile bake both the homepage and map index timed out. Once the listener recovered, the world map showed all six overview tiles near X 2648, Z 5860. Panning, recentering and reopening worked. A separate experiment then found an immediate 404 for a newly written tile that existed on disk. These were two distinct observations.

Reproduce the diagnosis using only the chosen loopback origin. Set `ORIGIN` to the exact observed local origin, including host spelling and port. Check content type and time as well as HTTP status. No credentials are needed.

```sh
: "${ORIGIN:?set the observed loopback origin without a trailing slash}"
for resource in / /cartography/index.json /world/index.json /scenery/index.json
do
  printf '%s ' "$resource"
  curl --silent --show-error --max-time 4 --output /dev/null \
    --write-out '%{http_code} %{content_type} %{time_total}\n' "$ORIGIN$resource"
done
```

| Observation | Next discriminator |
| --- | --- |
| Both page and index time out | Check listener and competing generator activity. Avoid launching another bake into the same output tree. |
| Page works, index gives HTML | Check the origin and route handling. A default HTML fallback may return 200. |
| Index valid, one tile missing | Obtain the exact requested tile key from the current map. Compare `public/cartography/<revision>/<key>.webp` with the serving checkout. Do not infer keys from another edition. |
| File exists but the dev server returns 404 immediately after publication | Inspect the serve-only `/cartography` alias and watcher exclusions in `vite.config.ts`. The fix lets the static server resolve files while the public listing catches up. Verify the same request on the intended listener. |
| Correct assets arrive but view is wrong | Exercise `MapCamera` and `TileGrid` at fractional zoom, then pan, recenter and reopen. |

```sh
node --experimental-strip-types --test tests/worldmap.test.ts
```

The three map tests cover camera behavior, sparse coverage and files on disk. They do not exercise a live Vite route. The successful local repair had evidence for both.

## Case 2 · The new pump worked on a preview but was missing from the usual game

One isolated preview showed the new bucket and Drink action, even in a full bag. The usual local port was stopped, the normal module lacked the new interactions, and a conflicting quay placement blocked startup. A concurrent placement correction cleared validation. Rebuilding and serving the intended checkout exposed the same atlas and matching scenery data. The local pump check went from zero buckets to one and back to zero. A separate disposable two-player test covered refusal while closed. Treat those as separate claims.

A useful reproduction order is **listener → placement validation → generated geometry → module → served atlas → actual action**. Check a blocked placement against its source owner before editing it. Do not drop the offending prop merely to unblock startup. If a teammate already corrected it, rerun the narrow check against the resulting tree.

## Case 3 · The game kept reconnecting while both processes were up

The client subscribed to `tables.myDecisions` before the local module exposed `my_decisions`. An isolated multiplayer run had passed against a different module. The player could reconnect after the local module caught up. Check these layers in order before restarting anything.

1. Confirm the origin after sign-in, the socket and the database. Separate the page response, database response, sign-in, subscriptions and world entry. A generic reconnect message does not identify the failed step.
2. For a **world revision mismatch**, compare the served terrain and scenery indices with disk, then compare the joined revision from `src/network/index.ts` with `server/generated/world.rs`. Wait for an active bake or publish to finish before diagnosing a partial state.
3. For a **missing view or reducer**, compare the failing subscription in `src/network/index.ts` and its wire name in `src/bindings/index.ts` with the selected loopback module's `/v1/database/<database>/schema?version=9` as used in `tools/db-fixture.mjs`. A schema fetch can trigger cold compilation. On a busy machine avoid repeated probes. The world digest does not cover every schema change. The publisher stamp records a prior publish and cannot rule out another writer.
4. If a local update is in scope and no other writer is handling it, confirm the target and use `npm run db:publish` in the destination checkout. It rebuilds bindings and geometry. Keep deletion disabled. Only after reviewing a refusal and coordinating an authorized disconnect, use `npm run db:publish -- --break-clients` against that same local target. If only code was requested, report the outstanding update instead.
5. Reload the correct client after the update. When allowed, confirm the new subscription and entry with an authorized test identity. Reaching Google sign-in confirms only that stage. Preserve the owner's session and never take it over for a test.

## Isolated local review

When a separate local module is authorized, set `REVIEW_DB` to a fresh unused name such as `mmorpg-review-$(date +%s)-$$` in the shell. Use a free `PORT` of 5173 or 5174 for local sign-in. `src/lobby/localGame.ts` can otherwise send the user to another checkout on one of those ports. The example guards the naming pattern and port, without checking availability. It pins Cargo to the directory read by `tools/local-db.mjs`. This invokes a real local build and can publish to the chosen local name. It is separate from the read-only preflight.

```sh
(
  : "${REVIEW_DB:?choose an unused local database name}"
  : "${PORT:?choose a free local port}"
  case "$REVIEW_DB" in *[!a-z0-9-]*) exit 1 ;; mmorpg-review-?*) ;; *) exit 1 ;; esac
  case "$PORT" in 5173|5174) ;; *) exit 1 ;; esac
  export MMORPG_DB="$REVIEW_DB" VITE_SPACETIME_DB="$REVIEW_DB"
  export VITE_SPACETIME_URI=ws://127.0.0.1:3216
  export CARGO_TARGET_DIR="$PWD/server/target"
  node "$SKILL/scripts/check-local.mjs" dev || exit 1
  npm run dev -- --host 127.0.0.1 --port "$PORT" --strictPort
)
```

Use this guarded recipe on a prepared checkout whose generated files already agree. If a fresh checkout lacks geometry, complete the authorized local preparation first. A separate name shares the same standalone service. It does not isolate every auxiliary route. Inspect `tools/voice-token.mjs` and `checkout/server.ts` before testing features that depend on them. For complete database isolation, the `db:smoke` fixture uses separate temporary storage and its own listener. It still runs binding and build prerequisites in the checkout. For SpacetimeDB implementation, follow [networking](../../spacetime-networking/SKILL.md) and inspect the public BitCraft source first.

After testing, leave user-owned services and stores intact. Report which checkout and mode were exercised, which generated inputs agreed, the specific interaction observed, and whether the evidence came from a fixture, an offline preview or an online session.
