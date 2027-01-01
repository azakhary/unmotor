# Worked cases for world entry, authority and lag

Before designing **any** SpacetimeDB change, inspect the relevant [BitCraftPublic source](https://github.com/clockworklabs/BitCraftPublic) first. Read the server handler, its tables, and how the client consumes them. Record the revision, evidence and divergences. Start from the [connection setup](https://github.com/clockworklabs/BitCraftPublic/blob/5ffe215042896e3bc21aa86b3c9437181d2c39d4/Assets/_Project/Scripts/Lib/SpacetimeService.cs#L33-L55) for delivery questions or [components](https://github.com/clockworklabs/BitCraftPublic/blob/5ffe215042896e3bc21aa86b3c9437181d2c39d4/BitCraftServer/packages/game/src/messages/components.rs) for state ownership. Search the source for the actual feature. The checkout's `docs/housing/bitcraft.md` is a comparison index. Verify APIs against the exact crate and SDK pinned by your checkout. If the public source is unavailable, distinguish local evidence from unverified reference behavior.

Choose the case that matches the symptom.

- [A fresh tab loses the character list or asks again](#a-fresh-tab)
- [The creator works but saving or equipping fails](#a-choice-or-item-is-missing)
- [The page opens but joining loops](#the-page-opens-but-joining-loops)
- [An admitted player cannot re-enter](#an-occupied-slot)
- [A persistent object with private controls and expiry](#a-board-with-an-owner-and-a-deadline)
- [A sale that outlives the connection](#a-sale-that-outlives-the-connection)
- [A slow report with healthy server CPU](#an-incident-from-nine-numbers)
- [Correlate the server timeline](#correlate-the-server-timeline)
- [A schema or storage change](#data-that-has-to-survive)

## A fresh tab

A returning player kept seeing the account chooser. The tab-local credential expired or vanished with the tab. Forcing interactive choice on every visit made a provider session useless. Trace these boundaries independently.

| Boundary | Observable result | Relevant code |
| --- | --- | --- |
| Browser resumes | On a remembered subject, attempt one top-level silent redirect. Validate the pending state, nonce, subject and expiry. Consume the return once. Cancellation, mismatch and unavailable storage lead to manual sign-in. | `src/network/session.ts` (`Session.resume`, `candidate`, `clear`), `public/sign-in.html` |
| Server admits | The database verifies the token. Module admission checks issuer, build-specific audience, nonempty subject and sender identity. Check matching build configuration on both sides. | `server/src/auth.rs` (`require_google`), `server/src/roster.rs` (`connect`) |
| Roster is ready | Observe `myCharacters` applied before remembering a credential. Empty and applied is a valid new account. A socket connecting alone proves neither admission to the roster nor world entry. | `src/network/lobby.ts` |
| World starts | Acquire a world slot with the selected character. Wait for the owner player row on the confirmed connection. | `src/network/index.ts`, `src/network/worldSession.ts` |

The remembered hint is separate from the credential. Keep tokens out of persistent storage, query logs and diagnostics. A browser-side claims check can reject a bad candidate early. It cannot grant access. Do not infer a verified account from a legacy UI flag, move anonymous characters by display name, or add a bypass for local tests. The local disposable fixture already supplies test identities. See `tests/sign-in.test.ts` for a new tab, expiry, mismatch, manual sign-in and sign-out.

**A preview cannot sign in.** Check the actual browser origin before changing auth. The built-in development client uses HTTP on `localhost` or `127.0.0.1`, ports 5173 or 5174. A random performance port is for disposable sessions. `src/lobby/account.ts` and `src/lobby/localGame.ts` check the public client ID and send the player to a registered local game without forwarding parameters, credentials or hints. Verify the destination checkout and database. A provider screen alone establishes only that the redirect worked.

**A returning player keeps getting the chooser.** Make **Sign in** the sole signed-out action in the game's button style. Open the provider popup directly on click. Let a matching remembered account resume once in `src/entry.ts` before heavy imports. [Keep the opening picture continuous](../../recreating-ui/references/lobby.md#one-opening-through-entry) during redirect and handoff. After sign-out or an account change in another tab, a remembered stale credential must not override the new choice. Keep a single server roster per account and database, without a save-import path. Test reload, tab close, refusal, cancellation and explicit sign-out separately.

**Only the developer can sign in.** Verify audience, publishing state, requested scopes and the provider's actual blocker separately from optional brand verification. Check the registered homepage, callback, domain and privacy link. Obtain authorization before public notices, policy acceptance or changing access. Recheck the resulting state and distinguish it from a successful independent account login. If asked to avoid local DNS during a domain move, use the host's routing and certificate status without opening or resolving the name locally.

**The SDK says verification failed.** In `src/network/refusal.ts` the game checks the token endpoint for a real refusal (401 or 403). A timeout or unavailable server can produce the same SDK wording. Preserve a valid returning session during transient outages. Keep expired or confirmed refused credentials out of the retry loop. Never put a real token on a command line or in the report.

## A choice or item is missing

1. **Creation fails.** Compare the selected index in `data/village/looks.json` with the compiled arrays used by `Appearance::check` in `server/src/adventure/gear.rs`. Keep existing indices stable. Follow `makeCharacter` → `roster::make_character` → `adventure::create`. An older module can have identical bindings and reject the last haircut. After [regeneration and local publication](workflow.md#select-the-development-loop) when requested, check that choice in the applied roster and again after joining. Test an invalid index too.
2. **The intended player still has nothing.** Confirm the target world and character before a requested grant. Inspect `give_to` in `server/src/adventure/orders.rs` and `gear::receive`. The keeper-only operation can succeed while skipping unknown items or items that do not fit. Check empty versus occupied slots, then read back actual equipped IDs and bag counts through `myOutfit` and `myHero` after re-entry. State separately whether the model was seen.
3. **A catalog entry is retiring.** Exercise an old save with the item worn and another with it bagged. Check the roster before entry, then `adventure::join` and both `tidy` methods in `record.rs` and `gear.rs`. They can clear unknown items and reset invalid looks. Never reuse retired IDs. Verify the intended migration and the untouched gear after reconnect before claiming preservation.

Player discard and creature loot use [shared ground drops](../../interactive-items/references/workflow.md#ground-drops). Test claims, contested pickup, capacity and expiry through server rows before animating collection.

## The page opens but joining loops

The same symptom occurred when an old module lacked housing tables and when the client started requesting `my_decisions` ahead of its publication. In both cases the web server could answer. Distinguish the following before restarting anything.

1. **Which copy?** Check the listener's working directory, the code the browser actually loaded, its resolved `src/network/endpoint.ts` settings and the intended publisher target. Exclude an offline draft, stale preview or previous worktree. Coordinate with anyone already rebuilding. A different Vite port can still point at the same persistent database.
2. **Which request failed?** Separate socket admission, applied roster, initial world subscription, join reducer and confirmed player row. A mandatory missing view can fail the entire subscription before a join is attempted. In a verified local development instance, compare `GET /v1/database/<database>/schema?version=9` on the standalone with the served bindings and the actual `subscribe` lists. For example, trace `tables.myDecisions` → `my_decisions` and check `decide_quest` too. Compare names, types and reducer arguments. Never bypass a required view or change it to an empty default to get past loading.
3. **Which version?** For a revision rejection compare terrain and scenery separately using [world agreement](workflow.md#select-the-development-loop). For same-schema logic changes, check the running module's `program_hash` in `st_module` against the intended WASM digest where authorized. A publication stamp, matching schema or successful isolated smoke test alone cannot prove that binary is running. If the error is in a shared module import, check the same path in Node and Vite. `src/housing/catalog.ts` lazy-loads `src/housing/flats.ts`, which statically re-exports JSON with a type attribute for both environments.
4. **What restored play?** When local publication is requested, update the verified target with deletion disabled, re-read its schema and refresh the correct client. Watch for successful admission, the owner row and one confirmed action if play is in scope. A deliberate anonymous rejection only proves the authentication gate answered. Say which stages were actually observed. Preserve the working login and data.

## An occupied slot

**Incident.** A player pressed Continue five times and hit fifteen rejections. Authentication succeeded each time. An old gameplay socket still held the slot. The first new session succeeded after that socket timed out while its read-only movement observer was still connected. Another apparent outage was a genuine duplicate tab whose original connection continued moving. The old error path retried three times and showed a generic outage for both cases.

Compare the timeline in `docs/session-incident.md` to the current code. The original interruption was never isolated. Even 58 joins with queue waits at most 5 ms and no recorded send-queue disconnects only weaken the sustained-overload theory. They cannot locate a single lost frame or connection. Separate the cause of the interruption from the mechanism preventing recovery.

### Reproduce the race

Use `tools/sessions.mjs` as the starting fixture. Label the old gameplay socket A, a waiting page B and a competing replacement C in the test. Keep the identities synthetic.

1. A enters, moves and saves a meaningful pose. Subscribe B to `myWorldSession` and read it **after application**. Verify a different account cannot see the owner. A second ordinary join must fail.
2. On B, verify Escape preserves A. Waiting for a human choice suspends the join deadline. If A closes normally, B rechecks the final cache and can enter. If C replaced A, B must leave the newer owner intact. A view replacement can deliver delete followed by insert while both changes are already in the cache.
3. Repeat while keeping A open. Enter on B requests transfer with the exact connection B saw. Test a stale expected owner, a foreign character and a stale world digest first. A remains intact after each refusal. A reconnect from the same running game may reclaim its own matching previous socket automatically.
4. A valid transfer checkpoints A and retires its authority in the same transaction as admitting B. Check one actor, one speaker, no stale emote, the saved pose and a successful new move. Reject gameplay from A. Close A late and assert B still owns the world. Drop just the movement observer separately. Losing it must leave ownership intact.
5. For gameplay changes, extend the fixture across a consequential action. A historical follow-up transferred after the first combat hit, finished the encounter, reconnected again and checked XP, equipment, bag and quests. Verify the changed feature explicitly. The standard session test alone does not cover all of these.

The client branch is `enterWorld`. On the server follow `join_world` or `transfer_world` in `server/src/lib.rs` to `roster::enter` and `leave_world`. The old socket's delayed close must be harmless. Check both the account's current connection in `roster::leave` and the character's active connection when checkpointing. Do not release someone else's newer slot via an account-only delete. A server log saying `transfer_requested` records intent. Require a successful join, owner row and subsequent action.

**During an update**, `src/app/updates.ts` waits for the replacement release. `reloadInPlace` in `src/app/seat.ts` stores a one-use character and previous connection for up to five minutes. `src/main.ts` consumes that seat with a valid session. It is a request to resume. The server still checks ownership and supplies the position. Test a cancelled announcement, a stale cached page, a newer occupant and a successful return. See `tests/release.test.ts` for schedule rules.

**Stationary players** may legitimately have no recent movement. `watchWorld` schedules a confirmed `checkWorld` after 10 seconds and waits for the response before scheduling the next. The outstanding call has a 20-second timeout. Thus a silent idle socket can take about 30 seconds from arming to detection, plus timer scheduling. Use the fake-clock tests in `tests/network-diagnostics.test.ts` to check no pileup and no late rescheduling after cancellation. With movement outstanding, `src/network/prediction.ts` watches durable progress separately. Even a healthy observer must not mask an eight-second owner stall. Test both directions of failure in `tools/acknowledgements.mjs`.

## A board with an owner and a deadline

For a reusable pattern, compare public object state, separate private permission and the server action that enforces it. Inspect [BitCraft's permissions](https://github.com/clockworklabs/BitCraftPublic/blob/5ffe215042896e3bc21aa86b3c9437181d2c39d4/BitCraftServer/packages/game/src/game/entities/permission_state.rs) before translating. A single-author object here can use a narrower model. See `server/src/boards.rs`, `src/network/boards.ts` and `tools/boards.mjs`.

| State | Key and scope | Invariant |
| --- | --- | --- |
| `board` | Generated ID. Indexed by cell. Public. | Contains the authored text and display attribution. A name is never permission. |
| `board_owner` | Board ID, indexed account, optional editing connection. Private. | Board ownership survives character changes. `my_board` filters to the sender. Every edit checks ownership again. |
| `board_timer` | Scheduled row indexed by board. Private. | One current expiry only when text is empty and the editor is closed. |

Work through the transitions before adding a similar object.

- Placement uses the server player row, validates finite coordinates and range, resolves dry support and checks clearance. For the 1.5 m exclusion distance it queries the cells covered by the corners of the small search square. Test placements on opposite sides of a cell edge and on separate floors. A single centre-cell query would miss neighbors. Larger search radii need the full intersecting cell range.
- Insert the object and its permission in one transaction. The `watch` helper first deletes any timer for the board, then schedules a new 30-second deadline only for an unattended blank. Opening cancels expiry. Writing visible content cancels it. Clearing and closing starts a fresh interval. Whitespace and invisible-only input normalize to empty.
- Disconnect clears editing only for the connection that had the dialog open. The scheduled reducer requires internal execution. Remove the timer, owner and public row together. An unrelated observer close must have no effect.
- In the two-player test subscribe before joining. Wait for applied, then for the actual player row. Verify both see the board while only its owner sees permission. Try foreign writes, edits and deletion through the reducer, invalid placement, too-long text and private expiry invocation. Leave blank, open and written boards alive together, then check which disappear after close and disconnect. Use a fresh fixture because the real expiry consumes wall time.

For new features distinguish account ownership, character progress and connection-local occupancy up front. For character data also inspect `roster.rs::a_deleted_character_leaves_nothing_behind` and the relevant cleanup calls in `delete_character`. A new persistent row should have an explicit fate on deletion. A new occupancy row needs handling for transfer as well as ordinary disconnect.

**Moving requests between worlds** requires specific authorization. First inventory the requested date range and source database. Verify completed work against the requested build. Keep partial and uncertain requests open. For an authorized transfer use the intended account's normal placement and write path. Verify the destination owner, display author, original text, cell, XYZ including floor, and yaw before removing any source row. Record the new IDs and timestamps privately, re-read unrelated boards and ownership, and stop on a mismatch. A matching display name alone cannot identify an account.

**Voice typing** uses the existing OpenAI realtime transcription route. Check the supported account before proposing another provider. Keep manual editing available if the service is unavailable. Compare `BoardLink.requestVoiceKey`, `tools/voice-token.mjs` and `deploy/railway/client/Caddyfile`. The server checks the session and issues a short-lived key. The development middleware currently checks the default local database even for a preview pointing elsewhere. Verify that target before blaming the provider. Never send the long-lived service key to Vite client code or include it in a report.

## A sale that outlives the connection

Trace `docs/housing/checkout.md`, `server/src/housing/checkout.rs`, `checkout/orders.ts` and `checkout/webhook.ts`. Use this pattern for changes to the game's existing purchase flow.

- Signing opens a review of the property, character, benefit and real USD price. Only an explicit continuation opens checkout. No key is issued yet. Completing live Stripe Checkout charges the buyer the displayed price. Say explicitly when checks used simulated responses and no payment was submitted. The release excludes `housing-test-sales` but currently includes `playtest-cheats`, so that feature flag alone cannot isolate a development-only grant.
- Revalidate the offer, location, funds or price, payment mode, ownership capacity and buyer on the server. Reserve the account slot and door together. Only the buyer gets the URL after the cashier binds the session. Retry with the same order. A return page or signed notification can prompt a recheck but cannot grant ownership.
- Only the dedicated cashier resolves the bound session. Check mode, currency, amount, session, order, property and paid status. A verified payment wins a cancellation race and grants to the original character even after disconnect. Commit receipt and deed together. Prevent deletion while an obligation exists. Do not release a bound order merely because it is old.
- Before retiring a stable property ID, check existing homes, deeds, tenancies, reservations and receipts. Resolve affected records before a rollout. A successful schema check cannot detect lost links to compiled content. For a pause, inspect `switch_housing` and the sweep in `server/src/housing/mod.rs`. Keep existing access, pending settlement and downtime handling intact.
- `npm run db:checkout` exercises a separate module with two buyers and simulated provider responses. Check competing reservations, wrong amounts, replay, cancellation and delayed settlement. State the simulation boundary. Never use live checkout for a local test.

## An incident from nine numbers

Use the [offline event decoder](../scripts/network-events.mjs) with **only** bare v2 paths from an authorized, time-bounded report, one per line, already sorted by event time. Exclude access log metadata, query strings, headers and all other routes. Run from the installed skill directory with Node 22.18 or later.

```sh
node scripts/network-events.mjs <<'PATHS'
/diagnostics/network/v2/7/slow/1201/1201/12/42/17/-1/-1/0/0
/diagnostics/network/v2/7/http-probe/1201/1201/12/42/17/54/-1/0/0
/diagnostics/network/v2/7/probe/1264/1264/13/42/17/63/11/0/0
/diagnostics/network/v2/7/recovered/1410/1410/15/1410/17/-1/-1/0/0
PATHS
```

Expect four accepted rows in one relabeled page group. The 17 ms maximum frame gap, 54 ms edge response and an observer 11 sequences ahead after 63 ms make the owner reply path worth investigating. The example is synthetic. It cannot identify a disk stall on its own.

The decoder keeps event order, replaces page numbers with group ordinals, translates unknown values to null, and rejects unknown reasons or malformed paths without echoing them. A rejected line or no accepted rows gives exit status 1. Match its reason list to `src/network/diagnostics.ts` when the schema changes. Keep original timestamps separately for correlation. A page label can collide or change on reload. Reports are rate-limited per reason per page to one per five seconds, may be missing and are client-supplied. Do not count affected users from them.

First five values are oldest input age, quiet time, pending count, last movement RTT and maximum frame gap. Duration fields use milliseconds. Values 8 and 9 indicate a hidden tab and browser-reported offline status. Fields 6 and 7 vary.

| Event | Values 6 and 7 | Next check |
| --- | --- | --- |
| `probe` | New observer subscription duration and change in sequence from the local acknowledgement at probe start | Positive means newer data visible. Zero may indicate delayed outbound input. Unknown can mean no probe result. |
| `http-probe` | Edge response duration, unused | Reaches the HTTP edge only. Compare independent paths and browser stalls. |
| `pulse-slow`, `pulse-timeout` | Confirmed gameplay check duration, unused | Check the owner even when no inputs are pending. |
| `joined` | Connection setup and final join duration | Excludes player choice time. Separate socket setup from world admission. |
| `page-error` | Source line and column | Match the exact bundle locally. Keep stack traces and free text out of reports. |

A `cache` event indicates recovery from the confirmed SDK cache. A `missing` event means the expected update was absent even after reducer completion. Inspect the current generation, connection and subscription, then the corresponding reducer. Trace `page-freeze`, `gpu-lost`, `page-hide` and `unclean-load` separately. Duplicated tabs can copy session storage.

## Correlate the server timeline

1. Normalize the reported interval to UTC and identify the client and server versions then active. Use time-bounded, authorized records. Separate the first interruption from later retries. Count pages, gameplay sockets, observer sockets and attempts separately. Never identify a player from timing alone.
2. Match the private `world_session` sequence (`joined`, `conflict`, `transfer_requested`, `leave`, `cleanup_failed`) to connection, timeout and deployment events. Relabel sockets in notes. Compare client receipt and first accepted action. Long pose age can mean someone was standing still. Mark interrupted log streams as gaps.
3. Read `deploy/railway/database/health.awk` and `start.sh` alongside `deploy/railway/README.md`. The roughly ten-second `world_health` samples start with gauges for sockets, incoming, outgoing, subscriptions and operations. For the remaining cumulative counters subtract adjacent samples from the same process only. A restart, decrease, missing interval or `unavailable=1` breaks the comparison. Repeated series can include old replicas. Abnormal closes include idle timeouts.
4. Compare queue lengths, drops, waits and work over 50 ms, pongs over one second and gameplay volume with edge errors, CPU, memory, disk stalls and the browser reports. A fast HTTP probe only reaches the web edge. A late owner with a current observer and short frames suggests a different investigation from a blocked upload or a frozen page. If the window lacks evidence, name the missing signal and add bounded, numeric diagnostics at that boundary. Keep raw errors, identity, content and credentials out.

**Observed storage incident.** A historical capture found newer movement in all 392 sampled foreground probes with pending input. During a period of delayed disk flushes the outgoing queue reached 53 and fell to six on recovery. The high proportion of fast reducers did not include waiting for durable delivery. That combination supported testing movement-only early acknowledgement. Check the [movement case](../../multiplayer-movement/references/field-guide.md) for the controlled delay and its confirmed-action boundary. Earlier builds had a different acknowledgement path, so remeasure the current build before attributing similar symptoms.

## Data that has to survive

When a connection or schema changes, use the smallest appropriate check from the game root.

```sh
node --experimental-strip-types --test tests/sign-in.test.ts tests/network-diagnostics.test.ts
# After matching the local WASM, generated bindings and baked revisions
node --experimental-strip-types tools/sessions.mjs
node --experimental-strip-types tools/boards.mjs
```

The fixtures start disposable loopback servers. Inspect `tools/db-fixture.mjs` and the checkout's pinned standalone binaries first. If regeneration is needed and local writes are in scope, `npm run db:bindings` builds geometry, module and bindings. It changes generated files. `npm run db:publish` targets a persistent development database and is unnecessary for these fixtures. Check the actual target in every worktree.

A **populated upgrade rehearsal** requires an approved disposable copy or a synthetic previous-version fixture. Populate character, location, ownership and a meaningful private row. Record their expected values. Review the migration plan with deletion disabled, including whether it disconnects clients. After the upgrade, sign back in with the same synthetic identity, verify ownership and values, update one row and restart the disposable instance. Check another character and a foreign identity for isolation. Starting a new empty module or restarting the same binary proves a different property. Keep the original database intact.

For **storage growth**, measure separate windows for idle, moving players and deploys. Split current and retired replicas, transaction history, snapshots, program artifacts and ordinary service logs. Compare bytes per active player-minute and disk wait time separately. A large deployment step can distort a daily average. Estimate remaining time from free space divided by a measured sustained growth rate, with the sample window and deployment allowance stated. Report a range if load varies.

Fewer live rows, snapshots, compression, log rotation and maximum segment size do not establish a bound on total transaction history. Check the running image and startup flags against the matching engine source. Trace what deletes old segments and under which conditions. When assessing an upgrade, repeat against the latest released source and identify any difference from upstream development. Report supported, enabled and observed expiry separately. Check for needless timer writes on an empty world before considering maintenance. Do not delete log segments or old replicas by hand. A restored copy with verified state is the useful recovery test.
