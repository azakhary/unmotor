---
name: multiplayer-movement
description: Diagnose or change authoritative movement in Rivetland, including held-input stalls, tick credit, prediction, reconciliation, jumps, dashes, mounted steering, area handoff, remote interpolation, packed replication and multiplayer crowd tests. Use when characters freeze, warp, duplicate, miss jumps or disagree across clients, or when a blocked path, gait or follow camera looks like network lag.
---

# Multiplayer movement

**First inspect the relevant [BitCraftPublic source](https://github.com/clockworklabs/BitCraftPublic)** through [SpacetimeDB networking](../spacetime-networking/SKILL.md). Use its [pinned source map](../spacetime-networking/references/bitcraft.md) for held movement, transaction response, server validation and read guarantees. Record the observed behavior and where Rivetland's continuous 3D physics, inputs or durability differ. Keep all gameplay submissions authoritative. Explicit offline drafts cannot establish online parity.

Identify the actor and the clock before fixing a pause. A local player stopping with a key held, a remote jump freezing at steady FPS, and the whole scene dropping frames need different evidence.

- Use the [movement workflow](references/workflow.md) for input, server ticks, playback, wire format and repeatable load scenarios.
- Use the [field guide](references/field-guide.md) for worked incident cases and the offline trace reader.
- For login, disconnects, publishing local geometry or generating bindings, follow the [networking workflow](../spacetime-networking/references/workflow.md). For vehicle handling and seats use [transport](../building-transport/SKILL.md). For rendering and scene cost use [profiling](../profiling-performance/SKILL.md).

Measure owner response, server progress, delivered samples and displayed motion separately. Report stalled frames or missed launches even when every packet was acknowledged. State the tested population, scene, duration, build and any limits on the evidence.

## Common mistakes

- **Assuming the server froze because everyone saw the pause.** Check other actors during the same gap, then follow one launch through publication, arrival and playback. If the body travels smoothly but the view jumps, [check the camera and support](references/workflow.md#when-the-route-or-camera-is-the-problem).
- **Tuning speed from a pose or a single frame.** Compare the requested direction and actual displacement through [takeoff, dash, held sprint or a mounted turn](references/workflow.md#check-the-control-in-motion). If speed agrees, check the gait blend, foot contacts or saddle before changing the server limit.
- **Raising the packet limit until W feels better.** A slow upload can lose granted time, while late replies can stop local prediction. [Delay each direction separately](references/field-guide.md#a-held-key-can-fail-in-two-directions). Include the first step after idle, release during the backlog, a real correction and the final resting pose.
- **Letting a healthy observer hide a dead gameplay socket.** Keep only outstanding movement eligible for early receipts. [Test the confirmed watchdog](references/workflow.md#reconcile-early-and-confirmed-replies) with that observer still working. Chat, mounts and progression must wait.
- **Calling a crowd smooth on acknowledgements, FPS or zero sampled holds.** A stalled sampler can skip entire jumps. [Count expected and displayed launches](references/field-guide.md#what-a-500-player-run-means) at the requested density and duration. Keep failed long runs in the result.
- **Handing over the wrong game.** A disposable fixture can pass while the player's port serves an older checkout or database. [Verify the exact origin](../working-locally/references/field-guide.md#preflight-without-starting-anything), module and online join before calling it playable there. A local test grants no release approval.
