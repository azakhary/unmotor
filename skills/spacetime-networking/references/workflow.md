# From a game action to a confirmed world change

Use the sections for the task at hand. **First inspect the relevant [BitCraftPublic code](https://github.com/clockworklabs/BitCraftPublic)** using the [pinned source map](bitcraft.md). Work from the game repository root. Commands below are choices with different side effects.

- [Select the development loop](#select-the-development-loop)
- [Trace identity and session lifetime](#trace-identity-and-session-lifetime)
- [Design the data and reducer](#design-the-data-and-reducer)
- [Wire the TypeScript reader](#wire-the-typescript-reader)
- [Chat and private commands](#chat-and-private-commands)
- [Control fan-out and idle work](#control-fan-out-and-idle-work)
- [Prove the result](#prove-the-result)
- [Schema and release boundaries](#schema-and-release-boundaries)

## Select the development loop

Check `package.json`, `server/Cargo.toml`, `server/rust-toolchain.toml`, `tools/local-db.mjs` and `src/network/endpoint.ts` together. At this revision the baseline is Node 22.18+, npm, Rust 1.93.0 with `wasm32-unknown-unknown`, SpacetimeDB 2.7.1 for Rust, JS, CLI and standalone. The wrapper locates the versioned pair under the data home or `SPACETIME_BIN_DIR`. Avoid changing a global CLI version. Read-only audits use existing source and artifacts. Even a test task can regenerate geometry.

| Purpose | Command and effects |
| --- | --- |
| Fresh prepared checkout | `npm ci`, then `npm run bake` on a new checkout needing the world. This is an expensive world bake including postbake steps. Do not repeat it for an ordinary reducer edit. |
| Validate server simulation | `npm run db:test` runs `db:geometry` then locked Rust tests. For a focused rerun after generating all inputs, run e.g. `(cd server && cargo test --locked a_deleted_character_leaves_nothing_behind)`. |
| Change Rust schema, types or reducers | `npm run db:bindings` runs `db:build`, compiles WASM and generates `src/bindings/` from that binary. It does not publish. Review the generated diff, never patch it by hand. Serialize jobs touching generated files. |
| Integrate a feature locally | `npm run dev` runs predev, building bindings, ensuring a local database, publishing when needed, and preparing client resources before Vite. Reuse a correct running process when possible. `npm run db:start` starts standalone only, in foreground. |
| Update an existing local world | `npm run db:publish` rebuilds bindings and publishes to loopback. Read the migration plan before accepting disconnects. Refresh the right game tab. |
| Check client | `npm run lint` includes place checks. `npm test` runs client logic. `npm run build` runs prebuild and the production browser bundle. This does not publish or replace `db:bindings`. |

**Pick a target deliberately.** The standalone listens on loopback port 3216. The wrapper compares its public key with the one belonging to its local store and refuses a different service. Keep that store, its keys and user saves intact. It normally survives Vite shutdown. Check for environment overrides without dumping their values. In particular, the wrapper reads the WASM under `server/target/` even though some fixtures respect `CARGO_TARGET_DIR`. Check which binary was just built. The wrapper's ensure shortcut compares the current database identity and local binary hash to a saved stamp. If another publisher changed the module under that identity, verify the actual running module separately.

For an authorized worktree preview, choose a fresh short database name distinct from the main checkout. This POSIX example assumes port 5174 is free and the Vite origin is registered for sign-in.

```sh
(
  export MMORPG_DB="mmorpg-preview-$(date +%s)-$$"
  export VITE_SPACETIME_DB="$MMORPG_DB"
  export VITE_SPACETIME_URI=ws://127.0.0.1:3216
  printf 'Preview database %s\n' "$MMORPG_DB"
  npm run dev -- --port 5174 --strictPort
)
```

The first variable targets the publisher. The other two target the browser. Record the assigned name to reuse the preview later. This creates a separate database on the same persistent local service. For disposable tests use `tools/db-fixture.mjs`, which starts a temporary standalone on a free loopback port. Do not repoint fixtures at real databases. If the user needs a change on an existing game, verify the actual serving checkout, port, selected database and loaded revision. A successful fixture elsewhere cannot establish that result.

**World agreement.** `db:geometry` runs scenery, `tools/server-geometry.mjs` and `db:adventure`. It emits Rust includes in `server/generated/`, including `world.rs` with the terrain and scenery revisions, packed geometry, object and travel inputs. `tools/village/check.mjs` pairs adventure rules with the client catalog. For a survey or biome change, bake terrain first. For survey or water changes run `node tools/water/build.mjs` after terrain and before regenerating server geometry. Compare the served `/world/index.json` and `/scenery/index.json` revisions with this checkout's copies under `public/` and the compiled `REVISION`. The join digest concatenates them in that order with a colon. If they differ, rebuild the stale side and update the intended local module. Keep rejection intact. Matching revisions alone cannot prove updated physics, water or reducer logic.

**Keep a shared game playable.** For compatible additions, make the new module available before a client starts requiring its new views. Coordinate breaking changes with the owner of the running preview. A refresh can pick up half-written Vite source while the database still runs the previous module. For a [blocked lift or doorway](../../furnishing-interiors/references/field-guide.md#doors-and-lift-landings), check the actual wall cut as well as matching collision data. Recheck [the requested checkout and port after the final bake](field-guide.md#the-page-opens-but-joining-loops) and give the exact URL, refresh instruction and first action. Distinguish finished design, generated map, published module and observed play. An isolated preview alone cannot deliver a requested update to local main.

## Trace identity and session lifetime

Read `docs/lobby.md`, `public/sign-in.html`, `src/network/{session,lobby,worldSession,index}.ts` and `server/src/{auth,roster,lib}.rs`. Follow one ordinary login, a fresh competing tab and a reconnect.

1. Check that the web origin and its exact `/sign-in.html` callback are registered. Keep development and release audiences separate and set the same public `VITE_GOOGLE_CLIENT_ID` for both builds when overriding the local default. Never ship a secret. See [OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) and [SpacetimeDB authentication](https://spacetimedb.com/docs/core-concepts/authentication/).
2. Verify popup source, origin, state and nonce. `googleCredential` decodes for early rejection only. SpacetimeDB validates the token. Rust `require_google` checks issuer, exact audience, nonempty subject and identity matching the sender. Dedicated services have narrow connection exceptions. Connecting as a service grants no player character.
3. `Lobby` waits for `tables.myCharacters` to apply before remembering credentials or exposing the roster. A valid empty roster is distinct from a pending or failed subscription. The short-lived token stays in the tab. A subject hint can survive between visits for one silent resume attempt. Reject stale or mismatched callbacks, clear an unsuccessful hint, and return to interactive sign-in. Sign-out clears the remembered account. Leave legacy anonymous saves separate.
4. `roster` maps an account to up to ten cards with a numeric id and individual character key. Use `bigint` for generated 64-bit ids. `playing` maps the account to its active key and connection. Verify the requested card belongs to the caller before spawning. One account may have multiple sockets while only one owns play.
5. In `joinWorld`, register listeners and the confirmed owner subscription first. When applied, `enterWorld` inspects `myWorldSession`. Call `joinWorld` on the generated reducers when free. A fresh competing tab waits for an explicit choice. Only a retry or a valid one-use reload seat can reclaim its own previous socket automatically. `transferWorld` includes that expected connection, checked again in `roster::enter`. A stale prompt must never replace a newer occupant.
6. `enter_world` checks the digest and saved location, falls back to a valid spawn when necessary, starts a fresh movement sequence, and creates associated state. The confirmed player callback reads speaker and progress from the same cache before enabling control. A transfer retires the old avatar and spawns the replacement atomically.
7. On leave, follow `disconnect` → `leave_world`. A late disconnect or observer closing must leave another socket's character intact. Clean connection-owned rows, release seats and usage, resolve safe exits from special spaces, checkpoint the committed pose privately, remove replication and player presence, and clear ownership. Keep private progress off the movement write path.
8. Client `close` invalidates the attempt generation, aborts listeners, rejects outstanding travel and detaches links. Ignore callbacks from retired connections, clear peers and subscriptions and reconstruct from the next snapshot. Backoff normally grows from 500 ms to 8 s. `watchWorld` checks the confirmed connection after 10 s with one in-flight `checkWorld` and a 20 s timeout, so an idle avatar need not write poses. Distinguish expired login, occupied slot, version mismatch and a lost connection before retrying.

## Design the data and reducer

Write down one concrete action with its actor, target, inputs, legal state, authoritative outputs, viewers, duplicate policy, deletion rule and update frequency. Locate the analogous data and hook in `server/src/lib.rs` before adding a module. Keep the same owner across gameplay, views, cleanup and tests.

**Decide whether a row is needed.** Keep clips, gaze and local presentation in bitECS. Use stable world IDs on the wire because ECS handles are recycled. For a shared, deterministic routine, derive the same position from the compiled schedule and server time on both sides. Validate interactions against the server calculation. Save the facts players change, such as a conversation lock, stock or a lease. Group fields by readers and frequency of change. Split out sparse or hot state before copying a component-per-field design. See [the public comparison](bitcraft.md) and `server/src/npc/`.

| Lifetime | Key and access | Example |
| --- | --- | --- |
| Account across characters | `ctx.sender()` with authenticated account checks. Expose an owner-filtered view. | `board_owner` with `my_board` |
| Character across logins | Resolve `adventure::played(ctx)?` inside a gameplay reducer, `roster::played(ctx)?` inside an appropriate view. | `character_progress` → `my_progress`, `hero` → `my_hero` |
| Current avatar | Connection id plus active session check. Remove or replace on transfer and disconnect. | `player`, `actor`, `speaker`, `object_use` |
| Shared persistent world | Stable object id with indexes on spatial lookup and other hot predicates. Split sensitive fields out. | `board` with indexed `cell` |
| One-time notification | Event table for currently subscribed recipients. Supply separate durable state for join and recovery. | `blow`, `cell_delta` |
| Delayed or periodic work | Private scheduled table, guarded reducer, due or owner index, cancellation and idle policy. | `board_timer`, `motion_timer` |

The numeric id selects a card **within the caller's roster**. The character key owns its private saves. The socket id identifies an avatar only for that connection. A sender-filtered view may return the same data on another socket of that account. A gameplay reducer must still use the active session, then the domain's life, location and state checks. Keep publisher, dashboard and cashier permissions separate in `server/src/auth.rs` and `server/src/housing/checkout.rs`. Check the intended service on every privileged call. Hiding a button or validating a service once on connect cannot enforce later writes.

For the operator map follow the dedicated service in `deploy/railway/README.md`. Check that signed-out event access is denied, sign-out closes the stream and the map tracks one real movement and board using an authorized session. Keep the service credential outside the player bundle.

**Concrete adaptation.** For a public object that only its author can edit, follow `server/src/boards.rs`. Store a public description keyed by id, separate private ownership indexed by account, and a view filtered by sender. If the design makes it character-specific, switch to the active character key throughout and add deletion handling. Resolve the acting socket and read the server pose before spatial checks. Reject invalid coordinates, unsupported ground, range, conflicts and quotas. Derive the cell and timestamp on the server. Insert the object and owner together. For edits re-read the current target, owner and permissions. Include a revision predicate when stale dialogs could overwrite newer choices. Check ownership even if the UI hides the control. Return an error to roll back a refused transaction.

For blank boards, `watch` cancels the old timer before scheduling a single expiry when blank and idle. An open editor suppresses expiry, and leaving restarts it. `expire_board` checks internal execution. Apply that pattern to deadlines only when cancellation really makes the old callback impossible. Otherwise re-read the current generation and deadline. Avoid a global per-frame countdown. Delete associated timer, owner and object rows together.

**Permissions can change mid-action.** A viewing key permits entry, but only the resident may sleep in the bed. While rented, that is the tenant. Check `server/src/housing/rights.rs` and mirror the rule for prompts in `src/housing/standing.ts`. For timed use see `server/src/objects/timer.rs`. Match user, object and start timestamp, then recheck eligibility. A stale timer must leave the new occupant alone. If completion fails and the object must be released, validate before any grant and commit the cleanup. Returning an error from the whole reducer would roll that cleanup back too.

When adding a character table, inspect creation, existing saves without the row, reset, death, transfer, logout and permanent deletion separately. Implement `forget` on the owning module and call it from `roster::delete_character`, or refuse deletion with a meaningful condition when persistent obligations exist. Run `a_deleted_character_leaves_nothing_behind`. Its source scan is a reminder to inspect relationships, including indirect references. Do not silence it by listing an unexplained exception.

Keep economic and progression calculations in a server helper called from a validated transaction. Check both sides of transfers, capacity, eligibility and cooldown against the same state. Make an uncertain repeat safe with a stable action identity or a state transition that can only succeed once. A request timeout alone cannot prove the first call failed. For real-money grants use [the existing checkout boundary](field-guide.md#a-sale-that-outlives-the-connection).

## Wire the TypeScript reader

1. Generate bindings and check actual method and column names in `src/bindings/index.ts` and `types.ts` there. For example, Rust `place_board` becomes `db.reducers.placeBoard({ x, y, z, yaw })`. Preserve numeric types and convert server microseconds to milliseconds only at the clock boundary.
2. Model a narrow client link like `BoardLink` in `src/network/boards.ts`. Instantiate it once per world, attach to the new confirmed connection before subscriptions apply, expose it through the world interface and detach on every close. Keep UI watchers independent of socket lifetime. Guard mutations by connection or generation.
3. Select scope in `src/network/index.ts`. Put `tables.myBoard` among initial owner queries. Subscribe to public `tables.board.where(b => b.cell.eq(cell))` inside area transitions. When identity follows an avatar use the filtered `actor` and a right semijoin on connection id as for `objectUse`. A filtered public query saves bandwidth. Private tables and caller-scoped views protect data.
4. Seed from the applied cache. Maintain keyed rows by insert, update and delete. A view with no primary key can emit delete plus insert in either order. Re-read its final cache when rebuilding ownership, or consume the final inserted snapshot when appropriate. Handle the entity arriving before or after its accessory. Reattach names, equipment and emotes when either arrives.
5. Route user intent through the link. Flush pending movement before a position-sensitive action when its owner does so. For an actual mode change use the sequenced travel path. Keep a pending state until the confirmed outcome, surface rejection and release UI locks. A lost SDK connection can leave promises unresolved. Explicitly reject outstanding local calls on detach, then reconcile from server state before allowing repeats.

For player names, trace the confirmed `speaker` row through `attach` in `src/network/index.ts` to `src/ui/chat/Nameplates.ts`. Test local and remote labels through leaving and re-entering range. [Ghost visibility](../../combat-and-progression/references/workflow.md#7-death-recovery-and-rest) hides models, names and speech while movement continues to replicate. Verify both perspectives.

## Chat and private commands

For General chat, resolve the active speaker, validate one line up to 240 code points, preserve the three-message burst and one-per-second refill, and show committed rows only. Retain the latest 100 messages with their original names. Use the sending connection to attach new nearby speech in `src/ui/chat/Speech.ts`. A disconnected send is uncertain. Do not resend silently.

1. Bind a server action once in `commands!` in `server/src/commands.rs` with its argument rule, help and handler. `send_chat` validates the caller and routes slash lines privately. A server-only action requires no duplicate client entry. Help remains available during cooldown. Keep active state checks on mutations.
2. For a command needing local preparation or feedback, implement `ChatCommand` in `src/network/ChatCommands.ts` and register it once in `ChatSession` in `src/network/chat.ts`. For example, named `/teleport` is open to players. Without a name it lists destinations privately. With a name it prepares terrain, flushes movement and uses sequenced, server-validated travel. Developer buttons belong in `src/dev/attachConsole.ts`.
3. Keep `/` and `/help` identical. The client sends `/`, reads the private `Commands: ` reducer diagnostic, accepts newline or legacy double-space separators, and merges by lowercased name. Local metadata wins on overlap. Propagate a missing list or real connection error. Returning a partial list would hide commands wired by someone else. Never revive the retired `/name`. Players choose a name at creation.
4. Try one server-only command and one overlapping name. Verify each appears once, private errors stay out of history and speech, and another player can observe the intended state. For `/dance`, a late viewer reads the existing start timestamp and movement clears the emote. See `tests/chat-commands.test.ts`, `commands_are_exact_and_listed_from_the_registry` and `tools/online.mjs`.

## Control fan-out and idle work

Estimate writes per actor per second × interested viewers × changed row size. Include the cost of view invalidation, subscription handoffs, callbacks and repeated baseline transfer. A packed event reduces rows and headers but a dense cell can still deliver quadratic bytes. Avoid rewriting large profiles or inventories for motion. Read only due timers and indexed nearby entities. Stop recurring work when the last relevant actor leaves. Count retained rows before and after reconnect and idling.

Compare same-window reducer, query, persistence, transport and callback latency. Low mean CPU cannot rule out a flush gap. Separate logical row growth, transaction log growth and snapshot retention. Never delete save data or database files to diagnose lag. Inspect the [field guide](field-guide.md) for redacted diagnostics. If actual frames miss movement, use the [movement workflow](../../multiplayer-movement/references/workflow.md) before changing read guarantees.

## Prove the result

Choose the smallest set that exercises the changed behavior. These fixture scripts use local test data. The npm wrappers rebuild bindings, so avoid running them concurrently.

| Risk | Check |
| --- | --- |
| Sign-in or UI logic | `node --experimental-strip-types --test tests/sign-in.test.ts tests/lobby.test.ts`. A fixture login does not verify a real provider callback. |
| World lifecycle and persisted gameplay | `npm run db:smoke` exercises the module, multiple clients and restart. After binding generation, use `node --experimental-strip-types tools/sessions.mjs` to test contested joins and stale transfers. |
| Account ownership, delayed work | `npm run db:boards`. Use `db:homes` for simulated housing, `db:checkout` for the isolated cashier flow or `db:castle` for the castle. |
| Subscription behavior, latency | After binding generation use `node --experimental-strip-types tools/acknowledgements.mjs`. Use `tests/network-diagnostics.test.ts` for diagnostics. Reserve large `db:crowd` runs for load work. |
| Changed server and client contract | Generate once, inspect bindings, run relevant Rust and TypeScript tests, then build the browser bundle where needed. Verify with two separate test identities and one competing same-account tab. |

Exercise unauthorized use, duplicate calls, capacity and range on both sides of a boundary. Subscribe late, leave and re-enter interest, disconnect during the call and reconnect. Verify public state on another client, absent private state there, and preservation after restart. For commands that affect a rendered action, play it in the intended build when authorized, check normal combat and warmed shader counts, and separate any inspector-assisted setup from the behavior under test.

## Schema and release boundaries

- Rehearse a [populated upgrade](field-guide.md#data-that-has-to-survive). Prefer a new table or reducer alongside the old contract. Append a column with a valid `#[default(...)]` when needed. Even additive changes to an existing row can disconnect subscribers. Inspect changed views and generated types, including the roster and world projections of the same field. Commit matching bindings with the source.
- Preserve `--delete-data=never`. Use `npm run db:publish -- --break-clients` only for the intended local target after reviewing and authorizing the disconnect. Stop on an unexpected destructive plan. Verify inventory, progression, access and position. A refused migration calls for a compatible design or a separate data-preserving migration.
- A deliberately requested reset is a separate operation. Confirm the instruction covers the exact environment, records and side effects before acting. Keep any required safeguards, respect explicit limits on optional backups or redeploys and verify the requested postconditions. No prior reset authorizes another.
- Keep production separate from local integration, pushes and environment preparation. On an explicit release request follow `AGENTS.md` and `skills/releasing/SKILL.md`. Use `npm run release` from pushed main. Never upload or publish production manually. Even `npm run release -- plan` builds and can stage a module remotely. Leave it out of a local-only task.
- Check each requested feature against the selected `origin/main` commit before release. Identify missing branch work and exclude unfinished edits. The tooling checks the database's pre-publish response, removed bindings and world digest. Compatible server-only changes can swap under connected players. Client changes need a 30-second warning and reload. Incompatible or changed-world builds switch together.
- Check `npm run release -- status` and the served `/version` during and after the switch. A 200 on `/health` can mean the menu is available while the database field reports an outage. Confirm the menu still offers retry. In `src/app/updates.ts` a reload waits for the new HTML release marker and guards against repeating a stale load. Check both a fresh visit and [a returning tab with old assets cached](field-guide.md#an-occupied-slot). Verify the new bundle, atlas, world join and saved character independently where permitted. Report the observation window, any errors and which stages remain unverified.
