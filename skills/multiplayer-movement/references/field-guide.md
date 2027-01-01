# Movement incidents and reproducible experiments

Before a SpacetimeDB change, follow the [networking skill](../../spacetime-networking/SKILL.md) and inspect the relevant [BitCraftPublic source](https://github.com/clockworklabs/BitCraftPublic) first. For these cases begin with [held movement](https://github.com/clockworklabs/BitCraftPublic/blob/5ffe215042896e3bc21aa86b3c9437181d2c39d4/Assets/_Project/Scripts/GameSystems/UserInput/HoldToMoveController.cs#L305-L330), [local move handling](https://github.com/clockworklabs/BitCraftPublic/blob/5ffe215042896e3bc21aa86b3c9437181d2c39d4/Assets/_Project/Scripts/GameSystems/StateRendering/TransactionHandlers/MoveHandler.cs#L37-L56) and [region connection setup](https://github.com/clockworklabs/BitCraftPublic/blob/5ffe215042896e3bc21aa86b3c9437181d2c39d4/Assets/_Project/Scripts/Lib/SpacetimeService.cs#L33-L55). Check the matching server handler for the feature. Record the revision and behavior actually seen. Independent local response and network pacing transfer well. Destination-based navigation cannot replace Rivetland's timed inputs, streamed capsule collision or server validation.

Follow the order of operations. BitCraft animates the owner before throttling ordinary sends, handles the final input separately and skips normal remote playback for a successful local move. In Rivetland keep the immediate step and final stop, then skip replay only for an exact intermediate match. The reference region connection requests unconfirmed reads. Here the observer can retire a pending move while the owner still waits for durable progress.

- [Read an exported trace](#first-pass-with-an-exported-trace)
- [Held input stalls or snaps back](#a-held-key-can-fail-in-two-directions)
- [A jump freezes on another screen](#remote-players-stop-in-midair)
- [Broken or duplicated actors at area changes](#check-the-wire-and-the-cell-boundary)
- [A crowd test passes the wrong metric](#what-a-500-player-run-means)

## First pass with an exported trace

In a permitted local online run, use the developer console's `fps` and `nettrace` commands. Record when the symptom occurred, which actor was local, terrain readiness, camera, active population and the observer mode. Export immediately. `src/network/trace.ts` retains at most 4,096 events. A busy scene can evict the event you want. Keep separate windows for a steady route, the fault and recovery if needed.

Run the [offline trace reader](../scripts/movement-trace.mjs) from this skill's directory with Node 22.18 or later. Supply the file on stdin. The tool does not contact a server.

```sh
node scripts/movement-trace.mjs < movement-trace.json
```

To see how a timer correction can be mistaken for a second reply, try this abbreviated synthetic window.

```sh
node scripts/movement-trace.mjs <<'TRACE'
[
  {"kind":"input","now":0,"seq":1,"queued":0},
  {"kind":"sample","now":1,"actor":2,"tick":48},
  {"kind":"frame","now":2,"elapsed":0,"hidden":false},
  {"kind":"render","now":3,"delay":140,"held":0,"worst":0},
  {"kind":"ack","now":15,"seq":1,"tick":12,"correction":0},
  {"kind":"frame","now":19,"elapsed":17,"hidden":false},
  {"kind":"render","now":20,"delay":140,"held":1,"worst":17},
  {"kind":"ack","now":36,"seq":1,"tick":18,"correction":0.05},
  {"kind":"sample","now":251,"actor":2,"tick":60}
]
TRACE
```

Expect two reconciliation rows, one matched 15 ms receipt, a maximum correction of 0.05 m and one playback update with a hold. The later tick shares a sequence. Reusing its cached RTT would double-count that input. In the same window the remote actor advances 12 ticks (100 ms) between two samples received 250 ms apart. Only one 17 ms game interval is measured. It cannot establish smooth frames across the whole gap.

| Reader output | What it can establish |
| --- | --- |
| `game.frameIntervalMs`, `longestFrame`, `hiddenFrames` | Raw positive intervals from `src/main.ts` before the physics time cap or a skipped update. Compare the end offset of the longest interval with the affected sample pair. Visibility is recorded at the end of a frame interval. A suspended tab can resume without ever logging a hidden frame. |
| `matchedReceiptMs` | Elapsed browser time from an input to a matching reconciliation. Early observer acknowledgements can win. A late durable copy may generate no second reconciliation. This cannot measure disk durability. |
| `matchedReceiptGapMs`, `maxQueuedBeforeSend` | Whether matching replies arrived in bursts and how many packets were pending immediately before a send. Gaps include periods of no input. The ack event's own `queued` is unsent **ticks**, a different quantity. |
| `correctionM` | Distance between local poses before and after restore and replay, including zero corrections. Compare the tail against the actual visible snaps. |
| `probes` | A fresh observer snapshot compared with the movement sequence acknowledged when the probe began. Positive `advanced` counts as ahead, zero as unchanged. Missing or negative values are inconclusive. No probes means no such comparison was recorded. |
| `consecutiveSampleArrivalGapMs` | Gaps between successive increasing-tick samples for each traced actor, pooled. Above eight peers the game traces only a representative actor. Idle periods, visibility changes and re-entry can also produce a gap. |
| `longestSampleGap` | Start offset from the first retained event, browser arrival gap and simulated time for **that same pair**. Inspect the surrounding input, frame and membership events. Simulation ticks measure physics work. They cannot time server publication or disk flush. |
| `updateGapMs`, `playbackDelayMs` | Time between peer playback updates and the adaptive delay used by the receiver. These are separate from GPU time and animation-frame cadence. |
| `updatesWithAnyHold`, `worstHoldMs` | Playback updates where one or more actors exhausted their forecast, and the largest recorded current hold. This includes horizontal holds. A complete missed launch may produce no hold. |

Percentiles are nearest-rank on the retained window. Zero samples means unmeasured. The reader resets on observed joins, session ends or counter regressions and clears actor history when the observer changes. Missing starts, grouped confirmations, recycled actor indices and truncated traces limit attribution. It cannot count displayed jumps, derive the per-moving-sample starvation fraction or resolve the two socket clocks. Compare with the [diagnostic event decoder](../../spacetime-networking/references/field-guide.md#an-incident-from-nine-numbers) and the crowd harness.

### Locate a slow interval

Compare the same interval before changing rate, physics or storage. Start with foreground, online reports. Check tab suspension and long frame gaps separately. In `src/network/index.ts` a `cache` event means the confirmed cache already had a newer row. A probe ahead shows the observer saw progress. An unchanged probe while sends are blocked is expected. Neither identifies a slow disk by itself.

| Measured pattern during continuous activity | Next check |
| --- | --- |
| One actor has no new update while others advance | Check that sender's sampled intent, send gaps, grants and any collision or passive flight. Verify the timer still lands the actor. |
| All actors go quiet together | Check raw cell frames and the due pump against actual inputs. Compare server work and queue delay with a second receiver. Idle cells can be silent. |
| The same delta arrives early on one connection and late on the confirmed one | Match by cell and frame timestamp, timed on the same receiver. Compare with owner durable progress, queue growth and flush completion over that interval. |
| Raw frames arrive on time but display pauses | Compare render sampling, future depth, launch IDs, available ground and the longest unchanged airborne pose. If the whole frame stalls, profile the same route through first appearance and repeat. |

In one incident the server continued processing movement while flushes stopped for roughly a second. Replies queued and drained as flushes resumed. Low average CPU and fast reducer execution missed the stall. Start read-only and [separate storage growth from write latency](../../spacetime-networking/references/field-guide.md#data-that-has-to-survive). Compare idle, active and deployment windows before proposing retention changes. After a fix, compare similar **active** traffic, including calls, stall counts and time window. Zero movement inputs means live impact remains unknown.

## A held key can fail in two directions

An earlier local run reproduced a short correction with delayed outbound input and a hard stop when inbound acknowledgements were withheld. The old cutoff was 20 pending packets. Its real duration varied with turn rate. Simply growing the queue would leave the server rejecting part of an honest burst.

| Independent fault injection | Before the change | Historical retest |
| --- | --- | --- |
| Outbound delayed by 250 / 500 / 1,000 ms | Rollbacks of 0.27 / 1.84 / 5.09 m | No stopped or backward frames on the straight test route. Final position agreed. |
| Replies withheld for 2.5 s | Held input froze for 583 ms | Motion continued even in a 3.1 s reply delay test. |
| Confirmed replies withheld for 4.1 s, live observer healthy | Owner prediction eventually held while the observer saw newer input | With movement-only early receipts, 41 receipts in one run, roughly 1–2 ms local p95 across short runs. Mount and chat waited. |

These historical loopback observations come from successive implementations. Use the current regression tests for present behavior.

### Experiment design

1. Use known clear ground. Hold forward, turn, release and restart. Record actual input command ticks, owner displacement projected onto the intended direction, maximum reverse step, longest stationary run while commanding motion and final settled position. Exclude deliberate stops, collisions, scripted travel and unloaded ground from the straight-run control. Verify these explicitly as separate cases. At 6.5 m/s, 150 updates at 60 Hz on flat ground cover 16.25 m. The next update after releasing W should stop once and draining the backlog should leave that position and zero speed intact. See `tests/network.test.ts`.
2. Delay one direction at a time. In `tools/acknowledgements.mjs` keep the observer active while withholding confirmed replies. Check that a later durable copy advances the watchdog without duplicate replay. Queue a confirmed action and assert that the game has **not** applied it until release. Then block sends instead. A separate observer snapshot should see no advance, the client should hold and the same session should recover on drain.
3. Leave the owner silent even though the observer works. The owner must reconnect once. Then close the read-only connection and verify confirmed fallback without joining twice. For an idle player use the [world pulse](../../spacetime-networking/references/field-guide.md#an-occupied-slot). There may be no outstanding movement to time.
4. In `src/network/prediction.ts`, compare the **oldest pending** age to the **last durable progress** clock. At 1,200 ms a slow report triggers cache and observer checks. At 3,500 ms a pending backlog pauses prediction while permitting a final grounded stop on foot. With outstanding durable input, 8,000 ms without confirmed progress invokes the timeout. A frame gap over a second gives queued callbacks a one-second grace period. Keep measured fields separate. A live receipt can reduce pending to zero while durable work remains.

`tools/acknowledgements.mjs` drives 12-tick commands directly with stub client collision. It tests socket behavior. To prove the reported W symptom end to end, feed real controls through `playerIntent`, run prediction on a clear baked route and record the local trajectory as well as the final server row. Repeat the first delayed packet after idle and several bursts with normal pacing between them. Under sustained confirmation lag, check that confirmations continue to advance even if always seconds behind.

### Correcting a burst without changing speed

- `createPrediction` samples at 120 physics ticks/s. A straight 12-tick packet spans 100 ms, an 8-tick turning packet about 67 ms, and a 6-tick airborne or fast-steering packet 50 ms. Flush at jump and landing boundaries and on stop. A stationary jump can coast locally while the server advances gravity.
- `motion::charge` converts **server elapsed time** into tick credit. Normal capacity is 24 ticks. An eligible run can carry up to another 120 earned ticks under a burst. A single packet is still at most 24 ticks. The next normally paced packet drops excess carry before charging. Check `motion::apply` for mode-specific eligibility, including wings, planes and blades. Teleports and vehicle changes clamp old credit in `lib.rs::commit`. Preserve finite input, speed, collision and action checks on each path.
- `seq` identifies the input, `firstTick` its start, and the owner's `tick` the covered range endpoint. `granted` and `simulated` reflect physical work. A reply can consume a larger range than it simulated. The old `submit_move` lacks enough information to clip overlapping ranges. Keep the current `submit_input` flow.
- For a precise replay example use `tests/movement-stream.test.ts` and its equal-sequence case. Integrate 2 ticks with jump followed by 10 at 6 m/s. Packet starts are 0 and 2. A correction at tick 6 with x = 0.1 leaves six ticks outstanding, so x becomes 0.4. Another at tick 10 with x = 0.1 leaves two, so x becomes 0.2. Flush must start at 10. Remove covered prefixes from pending **and unsent** commands, and clear a consumed jump edge. Replaying it a second time changes the trajectory.
- Only a matching intermediate grounded step can skip restore. Check the recorded tick, vertical state, position, yaw and speed using the existing roundoff tolerance. Recompute saved pending predictions after a real correction, otherwise the next burst may match stale history. Always consume the last authoritative pose. Count floor queries during a drain of exact matches, then inject one deliberately wrong midpoint. The first should avoid redundant simulation and the second must change later poses.

## Remote players stop in midair

One earlier incident had a 472 ms gap after an airborne update while the server processed 15 movements from four other players. A single destination with 150 ms interpolation would run out of motion for roughly 322 ms of such a gap. The evidence distinguishes a stalled sender from a whole-server pause but does not identify the sender's network or browser fault.

Run two independent fault tests.

1. **Pause the sender.** The server must land a standing jump even when no more commands arrive. Inspect `server/src/replication.rs::pump`. It indexes due flights and subtracts already simulated steps from elapsed physics time. At least 15 due ticks trigger work, three are held back for arriving input and each dispatch advances at most 48 through `motion::unattended`. A late timer keeps remaining debt. Avoid integrating the entire time in one collision step. Verify late overlapping movement cannot replay the takeoff.
2. **Delay the receiver.** Use the synthetic clock in `tests/movement-stream.test.ts`. Deliver the first launch, then coalesce packets for 0, 250, 500 and 1,000 ms under 100 ms RTT with ±30 ms jitter. Step at 60 Hz. On its flat course expect one displayed jump, a peak between 1.13 and 1.21 m, less than 100 ms unchanged in air, zero starved samples and a grounded finish. Test a low ceiling, wall, unknown terrain and consecutive launches whose ground contact is shorter than a rendered frame. The unknown-ground case intentionally holds.

`src/network/peers.ts` holds 16 ordered samples. Delay starts at 140 ms and moves toward 135 ms plus jitter. The clock offset uses the best observed delivery and playback time must never run backward. A new warp or implausible displacement resets continuity. Horizontal projection eases to rest within 100 ms and checks loaded support and clearance. An established airborne arc can continue for up to 120 ticks against known local collision. Unknown terrain or a missing launch is a real information limit.

For a flat-floor check with no collision, the semi-implicit vertical position after time `t = ticks / 120` is `y0 + t * (vy0 - 11 * (t + 1 / 120))` with launch speed 7.3 m/s and gravity 22 m/s². At 36 ticks from height zero this predicts 1.1725 m. A continuous parabola misses the discrete integration term. For actual play the authoritative collision result wins. Count distinct airborne launch IDs, including two launches with the landing and next takeoff inside one broadcast. A fall from a ledge does not start a new launch.

## Check the wire and the cell boundary

Pair `server/src/replication.rs::pack` with `src/network/frames.ts::decodePose`. The frame timestamp is in microseconds. Convert to milliseconds before subtracting each sample's age. Read the 32-byte records little-endian, using the typed array's offset and length.

| Byte | Representation | Meaning |
| --- | --- | --- |
| 0 | u32 | Slot resolved by actor membership |
| 4 | u32 | **Simulated** tick, distinct from owner's consumed input endpoint |
| 8 | u16 | Age in ms clamped to 65,535 |
| 10, 12 | u16 each | Warp and launch counters |
| 14 | i16 | Vertical velocity scaled by 256 |
| 16, 20, 24 | f32 each | X, Y, Z |
| 28 | i16 | Wrapped yaw in radians scaled by 10,000 |
| 30 | i16 | Signed speed clamped to ±31.9, scaled by 512 then shifted left one. Grounded is bit zero. Use arithmetic shift on decode. |

A useful round-trip fixture includes a negative yaw, falling velocity, reversing actor and a nonzero byte offset. For speed −2 m/s and grounded true the last signed word is −2,047. Unsigned decoding will turn it into fast forward motion. Reject byte lengths not divisible by the stride. Change the encoder, reader, tests and release compatibility together.

When an actor vanishes at a cell edge, inspect `interest.ts`, `observer.ts`, `frames.ts` and `flyers.ts` in that order. Keep intersecting subscriptions, subscribe actor membership and transient deltas first, then request a temporary baseline. Retire old cells only after application, considering a reversal during the handoff. Seed unknown slots from the completed SDK transaction, ignore stale cells and duplicate tick/warp pairs, and exclude the owner's **gameplay** connection on the second socket. Dropping local cell membership may still leave a distant flyer visible. Confirm only one peer survives fallback and mode changes.

## What a 500-player run means

From the game root, start with the failure that matters. Commands below are alternatives. Check the local build instructions and generated revisions in the [networking workflow](../../spacetime-networking/references/workflow.md). The fixture tools start disposable servers. The npm crowd script also rebuilds geometry, WASM and bindings. Run heavy loads only when authorized and on a suitable machine.

```sh
node --experimental-strip-types --test tests/network.test.ts tests/movement-stream.test.ts tests/network-transport.test.ts
# With current local module, bindings, baked data and pinned standalone
node --experimental-strip-types tools/acknowledgements.mjs
node --experimental-strip-types tools/online.mjs
node --experimental-strip-types tools/crowd.mjs 7,25,50 4
node --experimental-strip-types tools/crowd.mjs 500 60
node --experimental-strip-types tools/crowd.mjs 500 20 --moving
# Only after arranging the disposable viewer described below
node --experimental-strip-types tools/crowd.mjs 499 12 --view
```

Use `--spread` to compare four settlements against one crowd and `--single` to examine a single gameplay socket per SDK client. Both comparison watchers still run. Keep a same-cell baseline, confirm distinct spawn positions and actual visible density, and compare the same wave count, mode and camera. The fixture checks distinct slots. The server can still stack players when clear spawn positions run out. A spread pass cannot clear a failure at full mutual visibility.

**Browser viewer prerequisite.** The current `--view` path starts Vite on loopback port 5418 and waits up to 180 seconds for another peer. It does not provision a signed-in browser. Ordinary local sign-in expects the callback origins described in `docs/lobby.md` on ports 5173 or 5174. Opening the printed page alone may leave the fixture waiting. Use one population, no spread, and a free viewer port.

For an authorized isolated viewer harness, adapt the local fixture setup from `tools/perf/lab.mjs` and the per-tab startup in `tools/perf/run.mjs`. Use the **same running crowd fixture** to issue an extra disposable test identity and create one character via `test.character`. Disconnect the setup client. Keep fixture authentication scoped to an isolated tab on that exact loopback origin, with the matching fixture URI, database and build audience. Never log credentials or use a personal account. Starting a separate performance lab creates a different world. Confirm the viewer enters the crowd and stays stationary before sampling. Close only test-owned resources afterwards. If fixture setup is unavailable, omit `--view`, run the SDK scenario and report browser performance as unmeasured. The harness does **not** count browser jumps for you. Measure browser animation-frame times and displayed actors independently.

**Measure the browser.** The script waits only 12 s after seeing the extra peer. Membership can precede a loaded scene. In a dedicated local harness coordinate the start with a ready viewer, or mark partial coverage if recording missed the first wave. For 500 **jumpers** in the browser use `500` with `--view`, making 501 participants. The 499 example has 500 participants including the stationary viewer. At 20 waves, 500 jumpers should produce 10,000 launches in the browser and 9,980 at the SDK participant.

1. At the warmed, foreground viewer, confirm `inspector.network.online`, the expected `inspector.network.peers.size` and a stationary local player. Take a baseline of `inspector.network.peers.stats` before wave one. Sample through the final landing. Discard comparisons across observer changes, disconnects or counter resets.
2. Subtract baseline `displayedJumps`, `moving` and `starved`. These are browser ECS counters. Separately sample animation-frame intervals and the remote entities in `inspector.world.charactersByKey` each frame, skipping `inspector.player`. For each actor, count grounded-to-airborne transitions and time how long `position.y` stays unchanged while airborne. Report the per-actor range and peak concurrent airborne count. A transition count agrees with launches only on a controlled course without falls or overlapping jumps.
3. Check the actual normal-camera output, including a full wave and landing. Report resolution, duration, frame p99 and worst frame. Keep an overhead comparison separate. ECS counters can include off-camera bodies and an animation-frame callback cannot establish which meshes were drawn.

A local historical benchmark used SpacetimeDB 2.7.1, workers, database and optional browser on one computer. It predates later gameplay changes. Values below are examples of what to report.

| Scenario | SDK playback count / expected | Max unchanged airborne pose | Owner ack p99 |
| --- | ---: | ---: | ---: |
| 500 standing, 60 waves | 29,940 / 29,940 | 50.7 ms | 35.1 ms |
| 500 steering, 20 waves | 9,980 / 9,980 | 91.7 ms | 534.0 ms |
| 499 standing plus browser, 12 waves | 5,976 / 5,976 | 50.2 ms | 235.2 ms |
| 499 standing plus browser under contention, 32 waves | 10,761 / 15,936 | 69.2 ms | 1,706.8 ms |
| 500 steering under contention, 20 waves | 9,533 / 9,980 | 177.4 ms | 1,677.6 ms |

The first three SDK counts use launch IDs. The last two are earlier runs counting grounded-to-airborne transitions. The longer combined run recorded **zero starvation yet missed 5,175 expected transitions**. Its sampler paused for 3.73 s. A process can skip an entire arc without ever sampling a held pose.

The stationary browser counted 499 × 12 = 5,988 airborne transitions, twelve per peer, versus 498 × 12 launches in SDK playback. Chrome measured 58.9 FPS with p99 of 33.3 ms at 1280 × 720 over about 15 seconds. Even here the separate SDK sampling loop had a 434 ms gap. Report the clocks separately and preserve the failed runs.

Read `tools/crowd.mjs` output in this order.

1. Compare the **top-level** `displayedJumps` to `expectedJumps`. The nested `playback.displayedJumps` can include previous population sizes. Require all launches, `maxAirHold` below 100 ms and `playback.starved` no greater than 0.1% of `playback.moving`. Also require a meaningful nonempty moving sample. Include all acknowledged inputs. For 500 steering clients, 20 waves × 15 inputs each yields 150,000.
2. Compare `loopMs` with `callbackGapMs`, `serverFrameGapMs` and `ecsMs`. Server gaps include deliberate silence. The watchers cover the first client's cell. `serverFrameGapMs` uses timestamps received by both, while `callbackGapMs` uses the default watcher. Check sample counts before comparing them. Positive `defaultMinusUnconfirmedMs` means the default watcher received the same timestamp later. The fixture's `ackMs` measures owner-row delivery on its default socket. It does not represent the live observer reconciliation latency of the full game.
3. Divide `receivedPoseMB` by measured seconds and population. The historical steering sample moved 2,267 MB in 20.93 s, roughly 108 MB/s aggregate or 217 kB/s per player before protocol overhead. At full mutual visibility, changed poses still fan out to everyone. Cell batching saves per-message work and unchanged traffic without removing this growth.
4. Avoid simultaneous bakes. A one-thread generator previously reported 2.42 s p99 while also stalling its own timers. Use worker-based measurement and log generator stalls. A short same-machine pass cannot establish sustained production capacity. That requires separate load generation and rendering, representative server storage and network, and a sustained run on an authorized environment. The checked-in fixture is deliberately loopback-only.
