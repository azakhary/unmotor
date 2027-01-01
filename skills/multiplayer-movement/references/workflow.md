# Follow one input all the way to the other screen

For any SpacetimeDB work, **inspect [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first**. Read the [source map](../../spacetime-networking/references/bitcraft.md) and open the relevant implementation. Adapt its immediate held response, separation of remote animation and validation, and read-latency tradeoffs. Keep this game's server-owned 3D collision and durable gameplay path. Recheck constants against the checkout before tuning them.

- [Find the first missing change](#find-the-first-missing-change)
- [When the route or camera is the problem](#when-the-route-or-camera-is-the-problem)
- [Check the control in motion](#check-the-control-in-motion)
- [Track local intent and prediction](#track-local-intent-and-prediction)
- [Apply a packet on the server](#apply-a-packet-on-the-server)
- [Reconcile early and confirmed replies](#reconcile-early-and-confirmed-replies)
- [Publish motion and hand off interest](#publish-motion-and-hand-off-interest)
- [Decode and play remote movement](#decode-and-play-remote-movement)
- [Reproduce and measure](#reproduce-and-measure)

## Find the first missing change

For a read-only audit, start with the reported interval and the build that actually ran. Compare the served movement code, module, bindings and joined world revision with the checkout and its uncommitted changes. Check the target SDK and server versions in the lockfiles against matching SpacetimeDB documentation or engine source before assuming a read default. Distinguish an active check in the public reference from logging or disabled code. Rank proposed changes by observed impact and give each a test that could disprove the diagnosis. Keep the audit separate from implementation.

For a multiplayer reproduction use one owner and an independent viewer on another test account. Record the actual checkout, online origin, database, world digest, pose, surface, input sequence, mode, frame cadence and elapsed time. With consent for runtime checks, use the backquote console's `fps` readout and run `nettrace` soon after the symptom. It exports the latest 4,096 timing events from `src/network/trace.ts`. The ring can begin or end mid-packet. Match only events within the same session. The [field guide](field-guide.md) includes the trace analyzer.

| Observation | First discriminator |
| --- | --- |
| The game keeps reconnecting before anyone moves | Compare each required subscription with the running module's schema. A new client can request a missing view even when the world digest matches and both processes are up. [Check the selected instance](../../working-locally/references/field-guide.md) before changing any timeout. |
| Held W stalls, whole frame advances | Inspect `playerIntent`, rooting, streaming readiness, pending age and hold state. A tile missing from collision support is distinct from a blocked send. |
| Owner moves then snaps backward | Compare first tick, granted ticks, predicted and restored pose, partial batch and motion mode. Check world data before smoothing over the correction. |
| Owner submits but chat and travel also hang | Compare observer receipts, confirmed sequence and the world heartbeat. Separate outbound delay, owner read delay and server queue or persistence latency. |
| Others freeze midair at steady FPS | Trace a launch from the server through a dirty batch, event and arrival into the playback ring. Check hold duration, delayed landing and missing support. |
| The same bridge lip, doorway or stair always stops motion | Compare the capsule, support height and requested input on both sides of the seam. Watch the player and camera separately. |
| One avatar vanishes on cell reversal or appears twice | Follow membership, slot, current cell, baseline order, stale callbacks and any flyer overlap. |
| Everyone freezes including UI | Correlate frame gaps, task stalls and presentation work with server and observer timestamps. Use [profiling](../../profiling-performance/SKILL.md). |

The owner trace records `input` and `ack` including sequence, tick, simulated, granted, RTT and correction. `observer` identifies the stream mode. `sample` records a session-local actor, playback timestamp, ring count and launch. Above eight peers it samples only the first peer. `peers.receive` can adjust the sample's `server` field for flight spacing or ordering. Use raw frame timestamps for server cadence. `render` reports delay, minimum future depth among moving peers, held actors and worst hold. Ring occupancy differs from usable future depth. An ack can be an early motion receipt. Confirmed-owner health needs separate evidence. Compare elapsed times within a clock domain. Never subtract server epoch time from a browser monotonic timestamp.

## When the route or camera is the problem

Compare the requested command, actual feet, authoritative position and camera pose on the same pass. In a development build, `src/main.ts` exposes `inspector.controls`, `inspector.world`, `inspector.player` and `inspector.view.camera`. Release a fixed inspector shot first. A teleport can set up a test. Take the last approach with real controls.

- **Feet stop at a bridge or stair.** Sweep the baked approach, lip and exit both ways along the centre and both edges without jumping. Compare the chosen floor, capsule clearance, doors and streamed readiness against server solids. Give decorative steps a shared walkable slope and level landings. Open the visible rails and their colliders only at the entrance and exit. Check turning room, nearby boats and the grade before changing any global climbing limit. Keep tread heights for foot IK.
- **Stairs catch or steer the player.** In `src/ecs/stairs.ts` W alone can follow a guide up or down. Match feet by height on stacked flights and steer the local command before prediction. Follow the bend with the camera, leave room to cross a landing and release on steering, looking or jumping. Never correct this by writing the player pose. See `tests/compact.test.ts` and `tests/long-house.test.ts`.
- **Feet walk on deep water.** At the same point compare the visible bed, baked bed, water level and reachable deck in client and server collision. Lowering only the mesh leaves the old floor in place. Wade, swim, tread under the bridge, climb out at a low landing and cross the deck above. Check [submerged limbs and strokes](../../shaping-terrain/references/water-and-roads.md#water-looks-metallic-or-swallows-the-swimmer) from a normal camera and repeat with another viewer before claiming remote parity.
- **The swimmer can only look down.** In `src/player/FollowCamera.ts` constrain eye height above water and shorten the arm against a quay or low bridge. Keep requested pitch, orbit and zoom independent of that limit. Check wade → swim → shore, looking up and level, a full turn and the same turn with a wall behind. `tests/swimming.test.ts` covers the distinction. A clear collision test alone once allowed a nearly vertical view.
- **The view jumps in a small room.** Compare actual camera travel with `Controls.roomZoom`, wall clearance and shoulder changes through a door in both directions. Anticipate a corner, clip promptly against tall solids, ease past furniture and recover gradually. Rotate inside a small lift, then back into a stair landing corner. Check for abrupt changes in eye position, lost aim and body occlusion. See `tests/follow-camera.test.ts`. A better average can hide a single bad turn.
- **Walls flicker even with a steady camera.** Follow [the room and window checks](../../furnishing-interiors/references/windows.md) on both sides with the door open and shut. Keep balcony geometry visible when removing intrusive greenery.
- **Only the animation looks wrong.** At the actual indoor speed (4.2 m/s), log the active clips and weights. Compare the source, bake and final pose on both rigs before blaming the capture. Keep the verified speed, then [measure planted feet through the blend](../../human-mocap/references/workflow.md#make-locomotion-survive-a-speed-change). A local follower can face its filtered velocity. Preserve deliberate strafing, combat facing and replicated yaw. `characters/game/play.ts` tests local controls only.

## Check the control in motion

Check the active key bindings and input blockers in `src/player/Controls.ts`. Compare the resulting command with the server step. If a reference is named, check its actual control or timing evidence before promising a match.

- **Jump.** Tap Space at rest across two half ticks. Hold it, press again in midair, then press after landing. Expect one launch per eligible press. In both `advance` and `motion::apply`, rise before horizontal travel to clear an uphill takeoff and test support at the new footprint on descent. Check retained speed, air steering, a low ceiling and a ledge in `tests/player.test.ts`. Compare takeoff, airborne pose and landing on the second client.
- **Dash.** On clear ground record speed through a tap, a hold and release while still running. In `src/ecs/dash.ts` the feet load for 0.10 s, burst at 11.5 m/s for 0.20 s and ease toward 10.4 m/s over 0.25 s. Check the largest frame-to-frame drop and foot timing into sprint and back to run. Compare two consecutive bursts against `motion::hurry` and `tests/dash.test.ts`.
- **Stuck after a swing.** Preserve approved visuals. [Test the attack chain and cancel windows](../../combat-and-progression/references/workflow.md#exercise-the-controls-in-motion) through repeated attacks, a queued skill and dashes before and after dispatch. A cancelled windup and an already sent strike have different outcomes.
- **Mount turns with free look.** Orbit at rest, then use W from several headings at each gait. Compare `src/transport/horse/reins.ts` and the requested direction with the actual turn and `server/src/drive/horse.rs`. Test escaping a narrow gap. If the rider sits crooked, [check saddle position and rotation](../../animating-animals/references/workflow.md#saddle-and-rendering) from front and rear through the turn.

## Track local intent and prediction

Read the system registration order in `src/main.ts`. Blade and carriage systems prepare mode and support, then `playerIntent` and stair guidance run before `network.predict`. The explicit offline path uses `movement` instead. Carriage exit, peer update and glide follow then present the result. Avoid stepping a local actor through both simulation paths.

1. In `src/ecs/systems.ts`, sample controls and accumulate frame seconds into 120 Hz ticks with fractional remainder. Normalize diagonal intent, respect camera and strafe mode, retain a jump tap across a frame shorter than one tick, and gate actions on state. Base outdoor run speed is 6.5 m/s, indoor run 4.2 and walk 2.45. Do not infer a speed violation from the base run constant alone.
2. Follow `MoveCommand` from `src/ecs/components.ts` to `src/network/prediction.ts`. On foot, `vx` and `vz` express velocity, `facing` is an angle, `jump` is an edge, and `ticks` is an integer duration. Steering modes reinterpret these fields. Match server validation for each mode. On foot, test that the destination support is loaded before requesting horizontal movement.
3. Run `advance` on each slice immediately. Batch identical consecutive non-jump controls without losing an edge. Typical limits are 12 ticks straight, 8 turning, 6 airborne, gliding, flying or steering a turn. These correspond to 10, 15 and 20 sends per second. A jump flushes immediately and can use the remaining packet budget up to 24 ticks. Flush on landing and stopping. Avoid empty idle packets.
4. For a stationary leap without active steering or wing behavior, predict neutral flight for up to 96 omitted ticks when there is no pending partial batch. Preserve the timeline so later input can state its exact start. Direction or action resumes sending. A server timer must also finish the arc if no more input arrives.
5. A teleport, mount or other sequenced transition uses `transition` in `src/network/index.ts`. Flush first, reserve `sent + 1`, pause normal prediction and wait for the corresponding confirmed player row. Restore from that transaction, reset remainder and create a fresh prediction ledger. Handle rejection or the 10 s travel timeout. Never let a movement observer commit a mode change. A timetable-driven passenger follows its seat until the committed departure.

For a travel regression, use the [player chat path](../../spacetime-networking/references/workflow.md#chat-and-private-commands). Bare `/teleport` lists locations privately. Try a named destination with movement pending. In `src/game/Teleport.ts` check terrain readiness and clearance before requesting relocation. Keep other developer commands private. Check the remote avatar leaves the old cell, a late receipt cannot pull the owner back, an invalid destination leaves them in place and the same character resumes at the confirmed landing after reconnect. `tools/online.mjs` exercises the game adapter and persistence on a disposable instance. Calling `inspector.place` alone bypasses the transaction.

Check names and speech on arrival and re-entry. In `src/ui/chat/Nameplates.ts` a visible label follows the interpolated character. Check the name from creation, speaker mapping and line of sight on both screens. At most 40 labels are shown. Count actors independently of labels.

For a changed mode, compare the Rust and TypeScript step at each tick under identical inputs. Check heading wrap, acceleration, airborne control, landing, gates, passengers, entering or leaving water and reconnect. Save both the state used by the next step and the visible pose. A correction that restores only position can leave stale velocity, craft, wing or steering. Use `tests/blades.test.ts` for coast, brake and replay, `tests/glide.test.ts` for the paired flight fixture and `tests/flyers.test.ts` for one remote entity through near/far overlap, jitter and removal. A simulated watcher tests handoff logic. To claim multiplayer visibility check a second live client.

## Apply a packet on the server

Open `server/src/lib.rs` at `submit_input`, `movement`, `owned` and `commit`. The generated call is `db.reducers.submitInput({ seq, firstTick, commands })`. Legacy `submit_move` lacks the explicit start, so use the ranged API for new callers.

| Counter | Interpretation |
| --- | --- |
| `seq` | Next ordered request on this active player's connection. A valid sequenced mode change also uses it. |
| `firstTick` | Inclusive start of an input range, in 120 Hz ticks. End is start plus sum of command durations. |
| `player.tick` | Input timeline consumed. Includes omitted or ungranted time. |
| `player.simulated` | Actual simulation steps, also the remote frame's tick. |
| `granted` | Active ticks granted in this packet after passive work. A scheduled correction can report zero. |
| `launch`, `warp`, `batch` | A jump edge, a discontinuity and a dirty-cell batch are distinct signals. None replaces request sequence. |

**Example.** Suppose the server has consumed through tick 107, so its cursor is 108. A packet starts at 104 and spans 12 ticks. Clip the first four, suppress any already-spent jump in that prefix, and consider eight fresh ticks. If only six are granted, the consumed cursor still advances to 116. With no passive steps the simulated counter advances by six. Resending the two denied ticks would grant movement twice in the input timeline.

- Resolve the active character and connection, verify the world revision and next sequence, and reject ordinary steering while carried. Derive `Pace` from server state. Check `server/src/motion.rs` for foot, ghost, skates, trike, borrowed vehicles, aircraft and wing branches.
- `validate` bounds total duration to 24 ticks, refuses empty or zero-length commands and nonfinite inputs, and validates mode-specific ranges. `apply` clips any simulated prefix and rejects gaps over 120 ticks. For an airborne gap spend available budget on neutral fall first. A grounded gap cannot generate free travel.
- `charge` scales elapsed server microseconds by 120 with one million units per tick. The base capacity is 24 ticks. Eligible contiguous movement can retain up to one extra second of earned time. Check the actual running predicate for continuous foot travel, open wings, aircraft and blades. A normally paced packet limits carried surplus, while a delayed first burst after rest can still catch up. Keep elapsed-time limits, per-packet caps and collision checks together. Never grant a fixed extra second per packet.
- For on-foot motion, check `hurry`, `step`, `vertical` and their client counterparts. The fast run and dash have different limits. Server time replenishes the budget for distance above the fast run. Normal jump velocity is 7.3 m/s and gravity 22 m/s². Update vertical velocity before position at each tick. Use the same 0.34 m capsule radius, slope and step logic, support selection, ceilings, doors, traffic and waterline. A swimmer supported at 1.25 m immersion is grounded on the wire. A bridge above the water can be the support instead.
- Keep post-step effects intact. Check course gates, active emotes, boat drift, falling off a moving structure, vehicle outcomes and any new activity that movement should interrupt. Leave persistent position checkpointing to world exit.

If only one place disagrees, compare client streamed collision with `server/generated/world.rs`, passage and door state, and baked water before changing credit. Follow the [world agreement procedure](../../spacetime-networking/references/workflow.md#select-the-development-loop).

## Reconcile early and confirmed replies

Inspect `src/network/index.ts`, `observer.ts` and `prediction.ts` together. The game owner explicitly requests confirmed reads. A read-only observer requests unconfirmed reads, reuses the session token, never joins or submits a reducer, and subscribes to the owner's player and motion dependencies plus nearby movement. `piloted` associates the matching aircraft or wing from the same cache. Observer startup failure, a 5 s connection timeout or a later loss falls back to the confirmed socket. Reset stale peer state without creating a second local actor. A new world connection can start a fresh observer.

1. Keep a map of sent packets with input start, commands, send time and the predicted end state where safe. Observer `acknowledgeMovement` accepts only a still-pending sequence, while the active generation matches and no transition is underway. Confirmed `receive` independently advances `durableSeq`. Join, inventory, chat, combat, teleport, saves and ownership always require confirmed results. Early motion can roll back after a crash.
2. Ignore an older sequence or an equal sequence with no newer consumed tick. Permit a later timer correction with the same sequence and a greater tick. A duplicate durable copy keeps the watchdog healthy without replaying the same motion.
3. Remove acknowledged packets. For an intermediate grounded receipt only, skip replay when the saved end tick and pose match within the strict roundoff tolerance in `matchesStep` and later packets still exist. Never generalize this to approximate matches, active steering or the final authoritative state.
4. On a correction restore the authoritative pose, coast neutral airborne gaps, replay only uncovered portions of later packets, recompute their saved endpoints, and include the unsent batch. Trim any consumed prefix from that batch and clear a spent jump. Re-test a deliberately wrong intermediate receipt followed by a matching one.
5. Treat pending age, durable progress and paused frames separately. At 1.2 s check the confirmed cache and time a diagnostic observer subscription. At 3.5 s cap further speculative travel while allowing the final grounded stop. With outstanding confirmed inputs, 8 s without newer durable progress triggers reconnect even when live receipts flow. A frame gap over 1 s grants callbacks a 1 s grace period. The stationary heartbeat is a different mechanism.

## Publish motion and hand off interest

Read `server/src/replication.rs` as two paths. The full-precision player row is updated per authoritative change. Nearby observers consume compact, batched movement.

- `write` resolves a cell and stable actor slot, dirties old and new cells on transition, updates membership and records launch or landing edges. `dirty` starts a 50 ms scheduled pump only when needed. An explicit batch id survives reducer queue delay. Comparing transaction timestamps to a broadcast cutoff can drop updates.
- `pump` checks scheduler authority and indexes due flight rows. Compute debt from elapsed time minus actual simulated steps. At 15 ticks due, keep three ticks of grace and dispatch at most 48 steps. Retain the remainder. Standing launches stagger the first check by slot. Suppress redundant ballistic broadcasts while preserving contacts, stops and landings. No remaining flight after dirty work drains means no repeating idle timer.
- Keep `pose_edge` transitions ordered per slot. Skip a duplicate final pose or obsolete pre-warp edge. A landing and a new takeoff can happen between broadcasts. Publishing just the last state loses an entire visible jump. A transient `cell_delta` carries changed poses and edges. The replaceable `cell_frame` baseline contains only the current pose per actor.
- In `src/network/interest.ts` follow the confirmed owner's cell. Clip a 3 × 3 neighborhood of 64 m cells at map edges. For ids from 65536, use only the current cell. Check special spaces in `server/src/dungeon/space.rs` and `server/src/castle/mod.rs` before applying grid math. Keep overlapping handles and resample the latest desired center before releasing old ones during rapid reversal.
- In `observer.ts` subscribe to actor membership and delta events first. After they apply, briefly subscribe to the cell baseline, release that snapshot after application, and signal ready. Keep outgoing cells until incoming ones are ready. Independently maintain the owner's row. For a change in coverage, check both the motion subscriptions and the confirmed side tables in `index.ts`.
- `src/network/flyers.ts` adds 700 m areas for distant wing users. Both sources feed one peer keyed by connection. Deleting a near actor must preserve it while a flyer row remains and vice versa. Check the companion appearance and fighter queries. Do not give every actor far visibility to solve one exceptional traversal mode.

## Decode and play remote movement

`replication::pack` and `src/network/frames.ts` share a 32-byte little-endian record. Use the actual typed array byte offset and length. Reject a nonmultiple of the stride. If changing the format, update both ends and fixtures, regenerate affected bindings, and plan incompatible client updates. The owner uses full precision.

| Byte | Encoding and meaning |
| --- | --- |
| 0 | u32 actor slot |
| 4 | u32 simulated tick |
| 8 | u16 age in ms, clamped to 65535. Subtract from frame timestamp in ms. |
| 10, 12 | u16 warp, u16 launch |
| 14 | signed i16 vertical velocity divided by 256 |
| 16, 20, 24 | f32 absolute x, y, z |
| 28 | signed i16 wrapped yaw divided by 10000 |
| 30 | signed i16 state. Grounded is bit 0. Arithmetic right shift by one then divide by 512 for speed. The packer clamps speed to ±31.9 m/s. Faster aircraft also have their own row. |

In `observeCells` filter self using the owner connection, resolve unknown slots from the committed cache when frame and actor callbacks arrive out of order, reject stale membership, and skip old ticks or identical tick and warp pairs. Test a same-tick warp and reverse speed. An unsigned shift will break reverse motion.

In `src/network/peers.ts`, seed the clock with the owner's current server time. An idle baseline may be arbitrarily old. Track the minimum observed offset and update jitter from late arrivals. Each peer stores up to 16 ordered samples. Playout starts about 140 ms behind, adjusts gradually toward 135 ms plus jitter and never rewinds. Use simulation spacing for coalesced uninterrupted flight when the timestamps agree sufficiently. Reset history for warp or implausible displacement.

Interpolate horizontal position and shortest yaw between samples. Use the ballistic arc for the same launch, bounded by known ceiling and landing contacts. A new launch id can require reconstructing the previous contact. For missing samples, ease horizontal extrapolation to zero within 100 ms on known unblocked support. Continue an established vertical arc at most 120 steps against actual support. Unknown terrain or a missing launch cannot be repaired with invented motion. Count displayed launch changes while airborne separately from grounded transitions. Walking off a ledge is not a jump input.

## Reproduce and measure

Start with the smallest check that separates likely causes. Read the [development loop](../../spacetime-networking/references/workflow.md#select-the-development-loop) before any write or server start. If the owner is taking the playtest, give the exact route and remaining uncertainty. Stop optional runs once the requested check is complete.

```sh
node --experimental-strip-types --test tests/network.test.ts tests/movement-stream.test.ts
```

These tests cover held input, late and coalesced replies, suspended frames, partial ticks, rapid reversal, jitter, unknown terrain, ceilings and consecutive launches. Add `tests/network-transport.test.ts` for mode and reconnect work. For server changes run `npm run db:test` and the isolated `npm run db:smoke`. After building current bindings, `node --experimental-strip-types tools/acknowledgements.mjs` exercises real loopback sockets, blocked sends, delayed confirmations, confirmed actions, fallback and reconnect.

For a new stall, reproduce each direction separately. Delay sends by 250, 500 and 1,000 ms at the first step after idle and in steady running. Then delay replies while the server continues. Count zero and backward frames on clear ground, release W mid-backlog, and compare the settled pose. Withhold only confirmations to test the observer, then both sources to test the cap. Withhold durable progress past timeout and confirm that live motion alone cannot keep the session. Repeat a jump against a low ceiling, an edge and unknown support.

For authorized load testing, each npm command rebuilds bindings. Run sequentially. Begin small, scale only to the requested scenario and avoid concurrent bakes.

```sh
npm run db:crowd -- 7,25 4
npm run db:crowd -- 500 20 --moving
npm run db:crowd -- 500 20 --moving --single
npm run db:crowd -- 500 20 --moving --spread
```

`tools/crowd.mjs` takes increasing comma-separated populations followed by wave count, before flags. Defaults are 7, 25, 50, 100 and 500 with four waves. Standing uses one packet per jump. Moving uses 15 at 50 ms spacing, alternating direction within the jump. Waves alternate simultaneous and staggered launches. `--single` removes the per-player live observer. `--spread` distributes clients over four towns.

**A browser viewer needs preparation.** `npm run db:crowd -- 499 60 --view` requires a single population in one cell, an unused port 5418 and a separate authenticated viewer on that same disposable instance within 180 s. The current crowd script serves the page but does not provision a browser session. Normal local sign-in uses ports 5173 or 5174 according to `docs/lobby.md`. Opening the printed URL alone can time out or take you to another world.

When fixture work is in scope, follow the disposable-character setup in `tools/perf/lab.mjs` and scoped test browser entry in `tools/perf/run.mjs` using the **crowd fixture's** instance, audience and disposable character. A separately started performance lab has its own database. Keep fixture credentials out of logs and reports. Check the viewer joins the same cell, then leave it stationary and connected. With 499 jumping SDK clients the additional browser should see 499 launches per wave. The SDK playback client sees 498 other jumpers. Without a prepared viewer omit `--view` and explicitly limit results to SDK and ECS measurements.

For 500 moving SDK players over 20 waves, expect 150,000 requests and 9,980 other-player launches at one same-cell viewer. With spread, use the actual peer count. Check the report's `displayedJumps` against `expectedJumps`. The harness fails on a sampled airborne hold of at least 100 ms, more than 0.1% starved moving samples, or unequal displayed jumps. Record measured maximum, durations, percentiles and failed repeats. A successful acknowledgement count alone can coexist with severe starvation.

Separate server gaps from watcher callback gaps, paired default-versus-unconfirmed results, generator loop stalls, reducer histogram bounds and the sampled ECS update. Pose payload excludes framing, other subscriptions and acknowledgements. Silent stationary intervals are expected. Check browser frame cadence and actual displayed launches independently at the target camera and resolution. `--view` does not instrument browser FPS. Keep player count, connections, duration, hardware and scene comparable. For a rendered change include a real movement and combat pass with warmed program counts when permitted. An overloaded generator, a short passing repeat or a headless fixture limits what can be claimed about play.
