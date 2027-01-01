# Local setup and verification

[Respect the current stopping point](#respect-the-current-stopping-point) · [1. Establish ownership before starting anything](#1-establish-ownership-before-starting-anything) · [2. Standalone labs](#2-standalone-labs) · [3. Prepare the full map and choose the start route](#3-prepare-the-full-map-and-choose-the-start-route) · [4. Regenerate only affected data](#4-regenerate-only-affected-data) · [5. Verify and hand off](#5-verify-and-hand-off)

Use the game repository root. Read command expansions from this checkout. A script's name alone can hide a bake, a generated source rewrite or a database update. The examples assume a POSIX shell. Run only the branch the task needs.

## Respect the current stopping point

Use the latest instruction, including corrections received during a job. Record the target and the permitted work together, for example *local main on 5174, generate and build in sequence, owner plays, no release*. Pass the same limits to every worker and queued job. Keep them when asked to continue. If the owner extends the same task, keep its branch and update the brief, worker instructions and review materials together. Preserve the owner’s original words. Mark superseded directions and remove them from active instructions, queues and handoffs. If the owner clarifies a stop applies to one approach, resume the remaining work with that approach removed.

| Request | Where to stop |
| --- | --- |
| Strategy or source diagnosis only | Use existing evidence. Give the leading hypotheses and a check that would distinguish them. Leave the host, browser and running services alone. |
| Show options or diagnose before approval | Deliver the requested study or findings and say what is available in the game. Wait for the decision before wiring it in. |
| Write code only, machine busy | Edit source. Leave generators, containers, builds, tests, measurements, recording and browsers (including headless) off. Name what is still ungenerated. |
| Build and serve, owner will play | Run the necessary preparation and start or reuse the requested listener. Leave gameplay, filming and profiling to the owner. If all testing is excluded, skip even automated suites and retries. Disclose any checks built into the requested command. |
| Keep testing light or test at the end | Implement one coherent change, then run the smallest relevant checks once. Consolidate across workers. Recheck only a concrete failure. If the user requests a thorough test, cover the agreed scenario. |
| Export the set as it stands | Freeze edits and reviews. Include every requested variant, even those with known defects. Count completed outputs against the requested set and name omissions. If only the active export may finish, start no others. |
| Merge first, test afterward | Checkpoint the agreed work, then [combine the branches](#integrate-the-requested-branches) in the destination checkout. Defer bug hunting, bakes, builds and tests until the combined revision is there. Skip a final pass on each branch. |
| Commit and push only | Stop optional jobs. Deliver to the named branch, verify the push and report gaps. Skip new fixes, checks, merges and releases unless explicitly included. |
| Stage an environment setting only | Check that the change can be staged without triggering a deployment. Confirm the key name and target without printing its value. Skip live route tests, restarts and deployment. |
| Stop now | Cancel your outstanding work promptly. Keep a requested playable server available unless the user asks to stop it. Report what finished and what was interrupted, then stop. A request to wrap up preserves only the named delivery steps. |

### Coordinate the machine

When parallelism is requested, agree on shared interfaces first and split independent files immediately. Give each builder a limit such as *Write the assigned files, return paths, registration details and known gaps, then stop. Leave builds, captures and tests to the integrator.* One person owns the shared registries, generated files, publishing and any combined checks. Inspect output and active jobs at milestones and before announcing completion. Confirm who owns competing work before attributing a slowdown. Close accepted work, cancel redundant rounds and reopen only for a specific remaining defect.

Before expensive work, confirm the approved input, full range, stages, tool and execution host. An unavailable remote machine gives no permission to run training, inference or containers locally. Surface a blocker before changing the agreed method. Check for existing reusable assets, queue demand and available capacity within the authorized scope. If the computer is already overloaded, stop optional work you own first.

Use `tools/queue.mjs` where available. Its `cpu`, `gpu` and `blender` lanes each admit one job in a shared temp directory. Different lanes can run together. For a one-at-a-time request, wait for each heavy job across **all** lanes before starting the next. Check subprocess fan-out too. For example, `CARGO_BUILD_JOBS=1` limits Cargo while `tools/cartography/bake.mjs` can still paint four tiles concurrently. Never queue a tool inside a lane it acquires itself. Keep changes to tool paths and versions scoped to the command. Leave personal CLI settings and login defaults alone.

Base an estimate on one completed example, including queue delays, variants and final export. If a routine script stalls or the first estimate slips, show the usable subset and identify the bottleneck before another pass. For a [face fit](../../sculpting-faces/SKILL.md), separate the neutral fit from styling. If multiple [garments](../../fitting-garments/SKILL.md) fail in one pose, check the shared binding before rebuilding any one piece. Report whether you are investigating, implementing, baking or serving. If the owner needs to decide, lead with one question and the tradeoff.

Track the task handles, process IDs, child jobs and tabs you open. Reuse an authorized task tab in the requested profile. A signed-out test profile says nothing about the specified browser. Keep gameplay probes on separate test identities.

On cancellation, stop the launcher or batch first so it cannot refill slots, then cancel its workers and any remaining owned children. Check what actually exited. The queue forwards signals to its direct child only. Close only your own extra tabs and stale timers. Never clear queue folders, kill by name or port, or stop another session's service. If asked what is running, distinguish the finite bake or publish from the persistent listener and say what interrupting each would leave unfinished.

## 1. Establish ownership before starting anything

```sh
git rev-parse --show-toplevel
git status --short --branch
git worktree list
node --version
npm --version
npm pkg get scripts
```

Record the branch or detached revision, other work in progress and relevant generated output. Follow the [listener and checkout checks](field-guide.md#preflight-without-starting-anything) before reusing a service. Keep process listings local. Verify ownership before stopping any process.

For isolated changes, an independent linked worktree at a known base avoids overwriting other edits. It starts with committed source only. Check that required changes are present. It does not copy ignored bakes, local lab data, environment settings or dependencies. Do not symlink writable output trees or share Rust targets and generated folders across concurrent writers. A worktree still shares machine services and the default database. Browser state belongs to the origin and can survive a checkout swap.

### Integrate the requested branches

A branch preview ends there unless integration was requested. For a merge-first request, defer diagnosis and testing to the combined revision in the destination checkout. For local main, locate its actual directory in `git worktree list`. Coordinate overlapping writers and inspect staged, unstaged, untracked and required ignored files in each tree. Avoid automatic stashes, extra project copies and destructive cleanup.

1. Set `BRANCH` to each requested local branch or fetched remote ref. Compare tips with `git log --left-right --oneline "main...$BRANCH"` and record `TIP=$(git rev-parse "$BRANCH^{commit}")`. Honor any requested checkpoint and push order before integration. For a full merge, merge the requested tips intact. Do not rebuild a subset by cherry-picking. Include approved shared work even if more than one branch carries it.
2. Reconcile shared IDs, catalogues, layers and registrations in source. A clean textual merge can still duplicate a key or leave a fishing spot on dry land. Finish all merges before the single authorized regeneration and check the interacting features together.
3. Verify inclusion of each recorded tip with `git merge-base --is-ancestor "$TIP" main` (exit 0 means included) and inspect the combined content at conflict sites. Recheck what arrived since the checkpoint. Report any later or unmerged work separately. Hand off the destination's link after updating the requested local assets and module.

For requested worktree cleanup, set `TREE` to the relevant path, inspect `git -C "$TREE" status --short --ignored` and compare the branch with the integrated result. A clean tracked tree can still hold unique lab packs, source recordings or unfinished exports. Keep anything needed by an active task. Remove only the approved copies and your own disposable files. Reconcile each proposed deletion or move with the latest scope. List retained paths and reasons. Report project size reduction separately from disk space freed.

### Fresh checkout

Use Node 22.18+ with npm and run `npm ci` after checking the lockfile. It replaces installed dependencies, so avoid it during someone else's running session. The full multiplayer path also needs rustup and the matching SpacetimeDB CLI and standalone binaries. Inspect `server/rust-toolchain.toml` and `tools/local-db.mjs`. Current pins are Rust 1.93.0 with `wasm32-unknown-unknown` and SpacetimeDB 2.7.1. Check the toolchain from `server/` so its override applies. `SPACETIME_BIN_DIR` can point to the matching installed binary directory. No global version switch is necessary. Keep credentials and local configuration outside shared artifacts.

## 2. Standalone labs

Use the URL actually printed. Ports are defaults from this checkout. All checks below are subject to the agreed stopping point. Confirm assets and loaded revision inside the lab. A response from the HTML page does not prove it loaded the model, project or last successful export.

| Task | Command and default port | Required inputs and verification |
| --- | --- | --- |
| Character effects and bindings | `npm run vfx` · 5189, override `VFX_PORT` | `docs/character-fx.md`, `tools/vfx/lab.mjs`. Open this checkout's `vfx/` in NixieFX. No world or database. Failed compiles can leave a previous snapshot visible. Validate with `npm run build:vfx` and [VFX](../../authoring-vfx/SKILL.md). |
| Interior layout, fixtures, walk-through | `npm run interiors` · 5191 | `docs/interior-lab.md`. No world or database. Compare a real placement ID and nine seeds, then walk inside. Saving feedback writes files. Follow [interiors](../../furnishing-interiors/SKILL.md). |
| Road and wetness shader | `npm run roads:lab` · 5196 | `docs/roads.md`. No world or database. Keep seed, lens, rain and hour fixed while isolating layers. Verify brightness again on the real street. |
| Character authoring | `npm run characters` · 5192 | `characters/vite.config.ts` and `characters/files.ts`. Default `BODY` selects `pack-base` under `output/body-lab/`. Check the local pack and saved data first. See [body work](../../shaping-bodies/SKILL.md). |
| Runtime character preview | `npm run hero` · 5195 | `characters/game/vite.config.ts` and `docs/characters/export.md`. Use `/?who=main` or `/?who=man`. The flat-floor mode in `characters/game/play.ts` uses the game’s input, movement, jump and follow camera. A pose selector cannot verify running. |
| NPC assembly | `npm run npcs` · 5198 | `characters/npc/vite.config.ts`. Verify available baked parts and saved records. See [NPCs](../../creating-npcs/SKILL.md). |

Character tools accept a process-scoped `PORT`. Their file plugins can share `output/character-lab/` and `data/characters/` in the same checkout. A second port does not give a second copy of a character. Preserve saved records and drafts. A missing local body pack can be a genuine input dependency on a fresh clone. Report the missing pack or use the requested authorized source. Trace the selected mesh and recipe before relying on an old exporter label. Distinguish owner statements from verified lineage. Never accept terms or substitute another body on the owner’s behalf. Report any real unresolved dependency once.

For a lost slider, trace `characters/main.ts` to the per-origin working copy in `characters/editor/draft.ts`. Preview controls in `characters/editor/preview.ts` persist independently of undo and the character recipe. **Save** writes a named person to the library. Verify the exact edited control after refresh on the original origin. Preserve the named save when recovering a draft.

## 3. Prepare the full map and choose the start route

For a fresh world or changed terrain use `npm run bake`. Allow several minutes and disk space. The npm `postbake` hook runs roads, scenery, fields and map tiles. The world index is a prerequisite to scenery and other downstream work. A standalone lab usually needs none of this. On a shared machine use `node tools/queue.mjs cpu -- npm run bake`. Keep a single writer per output tree.

### Offline with baked streaming or an editor draft

If a server already runs from the intended checkout and its assets are current, use it directly. Otherwise a fresh baked client needs the generated UI atlas and VFX export. Confirm checked-in `src/bindings/index.ts` and its dependencies are present. After `npm ci` and the first world bake, use this client-only path.

```sh
npm run build:atlas
npm run build:vfx
./node_modules/.bin/vite --host 127.0.0.1 --port 5277 --strictPort
```

Choose an unused loopback port. The example calls the installed Vite binary directly. This bypasses **all** npm dev hooks, including binding generation and database startup. Run only after verifying the prerequisites. If the bindings are truly stale, `npm run db:bindings` rebuilds local geometry, Rust and bindings without publishing, and may change tracked files. Check the diff. An offline page cannot verify server changes.

Append the appropriate path to the exact Vite origin.

| Path | What it loads |
| --- | --- |
| `/editor` | Editor on the game port. Resumes the draft for these map dimensions and this origin. |
| `/editor?saved=1` | Starts at the saved layout instead. Preserve an existing draft before editing or using Playtest. |
| `/?playtest=1` | Offline simulation of a draft. First launch via **Playtest** in the editor. A missing draft produces an error. |
| `/?playtest=1&visit=X,Z,YAW&hour=15` | Development-only offline visit to the compiled map. Replace the three capitalized fields with safe numeric ground coordinates in metres and yaw in degrees. Zero looks north. |
| `/` | Normal lobby and authoritative multiplayer. Requires a compatible database and sign-in. |

For a safe visit choose a known walkable standing point near the object, not a building centre. Inspect `src/dev/visit.ts`, `src/main.ts` and `src/climate/schedule.ts` for the current parameters. The visit helper defaults to clear weather, accepts a known weather kind and uses `pitch` and `zoom` for framing. Special review or city links may require extra dev configuration. Avoid relying on them in a stock checkout. A plain draft calls `bringAll()` and groups placements locally, while a visit uses the baked directory and streams cells. Use the visit for a first check of LOD, pack loading or missing distant buildings. Use normal multiplayer for final evidence where authority matters.

Editor `readLayout` in `src/kit/layout.ts` reads from local storage keyed by world extent. Imported GLBs live separately in IndexedDB. Switching host spelling, scheme, port, browser profile or world dimensions can reveal a different draft. Export valuable layouts and keep exact GLB originals before switching or importing. Select a prop before Playtest to start near it. Reload the playtest after edits. See `docs/editor.md` and [scenery modeling](../../modeling-scenery/SKILL.md) for asset identity, collisions and making an approved edit part of the saved map. Never overwrite a saved map just to inspect a draft.

### Normal multiplayer and worktree isolation

Read `server/README.md`, `tools/local-db.mjs`, `src/network/endpoint.ts` and `src/lobby/localGame.ts`. For SpacetimeDB implementation work use [networking](../../spacetime-networking/SKILL.md) and inspect public BitCraft GitHub first.

1. Resolve the intended **publish target** and **client target** independently before starting. The local helper uses `MMORPG_DB`, the browser uses `VITE_SPACETIME_DB`, and the client socket can be overridden by `VITE_SPACETIME_URI`. Check relevant environment overrides without printing secrets. Default local service is loopback port 3216. The default database persists outside the repository. Vite stopping does not stop it. A different tab or worktree alone does not protect it.
2. For an authorized ordinary local world, with intended defaults confirmed and current bake, use `npm run dev`. For an isolated worktree choose an unused local database name and a free supported sign-in port first. Set the same unique name on **both sides** in the same invocation. Use the [guarded review launch](field-guide.md#isolated-local-review) after preparation. Retain the chosen name if resuming that world. Do not point this at a shared target.
3. The `predev` hook builds `db:bindings`, invokes local `ensure`, then generates atlas, fields, cartography and VFX. `ensure` verifies local service identity and compares the local WASM hash and database identity with a saved stamp. It can publish updates with deletion disabled. A later Vite port conflict does not undo those writes. If another service owns the address, investigate without killing it. If a migration refuses, inspect the plan and coordinate any required disconnect with the owner. Preserve `--delete-data=never`. For an automated check prefer the disposable smoke fixture below.
4. Confirm the actual origin **after** sign-in. The local sign-in helper can navigate from an alternate preview port to a supported loopback origin on 5173 or 5174. That origin can serve a different checkout or database. If both supported ports are occupied, use the isolated fixture or an offline visit for applicable checks and state that interactive login remains untested.

Check the module path too. `tools/local-db.mjs` reads WASM from this checkout's `server/target/` even if Cargo builds elsewhere. Cargo runs in `server/` while `tools/db-fixture.mjs` resolves a relative override from the repository root. An absolute path to this worktree's private target directory keeps all three on the same binary.

A separate name persists on the same local service. Do not populate it with real player data. For a manual two-player check use distinct authorized test identities, enter the same zone and compare both views. The backquote console's `fps` shows coordinates, acknowledgements and nearby players. The chat command `/teleport` lists named destinations. Rejoin and check the expected state. Never reset an existing player as part of setup.

## 4. Regenerate only affected data

| Change | Next owner and check |
| --- | --- |
| Terrain inputs or extent | `npm run bake` writes terrain and the ground route files. Its post-hook includes `npm run roads`, which writes the travel graph. For changed water or survey, follow `server/README.md` and run `node tools/water/build.mjs` after terrain. Then refresh scenery and dependent outputs, since scenery hashes `data/water/physics.bin`. |
| Scenery recipe, footprint or placement | Run applicable mesh checks. `npm run scenery` includes transport and writes `public/scenery/`. If ground cover or map content changed, regenerate `npm run fields` then `npm run bake:map`. |
| Village residents, items or quests | After the ground and placements are current, rebuild changed routines with `npm run village:folk -- <place-id>`. Then run `npm run db:adventure` directly or via the downstream build. A place-specific `node --experimental-strip-types tools/village/check.mjs <place-id>` reports only. It cannot refresh the shared catalogue. |
| Shared solids, entrances or transport | `npm run db:geometry` includes scenery and adventure checks and generates server geometry. For Rust/module changes `db:build` or `db:bindings` includes that step. Publishing is separate. |
| Changed apartment layout | Review `tools/housing/flats.mjs`. Its `--review` mode writes separate client and Rust catalogues in `output/housing-review/`. Check address continuity and existing ownership before replacing canonical files. Review output is isolated and skips the existing-address comparison. Compare it to the current catalogue explicitly. |
| HUD art or VFX | `npm run build:atlas` or `npm run build:vfx` respectively. Verify served assets and binding names. |
| Ordinary game or editor source | Manually reload the right tab. HMR is off in `vite.config.ts`. For changed Vite middleware, environment or configuration restart the relevant owned process if needed. A browser refresh alone cannot replace a running server plugin. |

When something appears stale, compare the served `/world/index.json` and `/scenery/index.json` revisions with this checkout's `public/` copies. For an online game compare the joined `worldRevision:sceneryRevision` to `REVISION` in `server/generated/world.rs` and confirm the matching module is actually running. File existence proves neither a running module nor a current browser asset. For texture or code-only changes also inspect the requested URL and response bytes because a geometry digest can stay the same. Wait for a bake's final index swap before testing. A tile 404 with a valid index can indicate a mismatched origin, a partial export or stale static serving. Check the cartography alias in the current Vite configuration. Avoid clearing browser data.

## 5. Verify and hand off

Choose only the checks within scope. A failed or interrupted hook can leave some files newly written and others old. Inspect the last completed step and the first failure before retrying. Resolve prerequisite issues at the source and coordinate with the active writer.

- Use a specific `node --experimental-strip-types --test tests/scenery.test.ts` style invocation for relevant logic. `npm test` runs all top-level TypeScript tests, some requiring generated data. `npm run lint` includes TypeScript plus `places:check`. Check the actual package scripts if using a different revision.
- `npm run build` runs a prebuild that regenerates scenery, checks adventure data and prepares atlas, fields, map and VFX. It then runs lint and Vite. It requires a baked world. It does not publish a database or deploy the game. For bundle budgets use `npm run build -- --manifest` and then `npm run places:budget` against the matching output. Avoid a redundant full build.
- `npm run db:test` generates geometry then runs locked Rust tests. `npm run db:smoke` rebuilds bindings and exercises SDK clients in a disposable standalone via `tools/db-fixture.mjs`. Verify source diffs afterwards. The local test module can enable test-only sales. It is unsuitable for live deployment. No local test calls for real payments.
- For a gameplay check, exercise the requested view and interaction in the correct mode. Include a fight for renderer changes, observe warmed program count and frame stalls and separate load-time work from first-use compilation. Avoid performance claims from a busy machine or an editor draft. If the owner takes over, report the runtime check as outstanding.
- When a commit is requested, review `git status --short`, `git diff --cached --stat` and large new files. Keep required generated assets such as game packs in `public/people/`. Exclude scratch exports, private sources, credentials and unrelated work. Match the requested scope if it explicitly includes shared changes. Verify a requested push against the resulting remote branch.
- Lead with the full requested URL and first action. Include the mode, reload instruction, location or NPC, and any prerequisite. Distinguish source integrated, assets rebuilt, local module updated and player actually joined. A commit, push or local publish grants no permission to release.

For a batch of in-world requests, complete any requested checkpoint and push first. Confirm the target database and [board ownership](../../spacetime-networking/references/field-guide.md#a-board-with-an-owner-and-a-deadline). Keep source IDs and coordinates, assign one owner per distinct request, group duplicates together and distinguish reported, reproduced, changed and verified items. Group large standalone proposals with large combined projects by scope. Keep smaller tasks separate. Implementation alone gives no permission to delete boards.

### Boundary with production

For an explicitly authorized release follow `skills/releasing/SKILL.md` and `npm run release`. Check the selected commit of `origin/main` against the expected feature list before starting. Keep unfinished work out unless specifically approved. The tool handles compatibility, versioning, required backups and player warning. Skip discretionary copies. Keep a one-time reset separate from any release. Never deploy services or publish a production database manually.

For a reported outage, separate page health, sign-in, account conflicts and world compatibility. Use [session diagnosis](../../spacetime-networking/references/field-guide.md#an-occupied-slot) for rejected joins and count affected accounts separately from retries. For a mixed-version report, check `npm run release -- status`, `/health` and `/version` when authorized. Never tell a player to run a local publish.

For splash or update changes, see `npm run release:rehearse` in `tools/release/rehearse.mjs`. It uses a disposable world and a browser. Check uninterrupted splash through redirect, countdown, a single reload when the target is available and return to the same character. Verify fresh and returning sessions on the actual release before claiming recovery.
