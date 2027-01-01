---
name: spacetime-networking
description: Implement or audit Rivetland's SpacetimeDB multiplayer across Rust reducers, tables, scheduled jobs, TypeScript bindings, subscriptions, sign-in, characters, reconnects and schema changes. Use for any gameplay feature that crosses the database boundary, including persistence and load investigations.
---

# SpacetimeDB networking

**First inspect the relevant implementation in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) for every SpacetimeDB task.** Follow an actual request through server and client where available. Start with the [pinned examples](references/bitcraft.md), then search for a closer analogue when needed. Record the revision, files, observed behavior and what must differ here. If blocked, use an available verified checkout of that public source or report the gap and limit conclusions to inspected code. Never imply parity from a summary.

Read the target checkout's instructions, `docs/README.md`, `server/README.md` and relevant source. Preserve normal online play, authoritative mutations, caller-scoped private data and existing saves. Use an explicit draft playtest only for local simulation. A disconnected production client waits for its session.

1. Identify the requested checkout, database and [stopping point](../working-locally/references/workflow.md#respect-the-current-stopping-point) before running commands. Even `npm run dev` can publish. When combining branches, [resolve the whole integration](../working-locally/references/workflow.md#integrate-the-requested-branches) before the agreed final bake and checks.
2. Follow the [workflow](references/workflow.md) to identify the owner, readers, lifetime, expected workload and refusal conditions. Trace Rust through generated bindings into the world or lobby, initial snapshot, changes and teardown.
3. Keep gameplay submissions and durable results on the confirmed owner connection. The unconfirmed observer is read-only, restricted to motion. Trace [jump input](../multiplayer-movement/references/workflow.md#track-local-intent-and-prediction), [a held key](../multiplayer-movement/references/field-guide.md#a-held-key-can-fail-in-two-directions) or [frozen peers](../multiplayer-movement/references/field-guide.md#remote-players-stop-in-midair) separately.
4. Match checks to scope. Prefer isolated fixtures for failure and migration tests. Read the [field guide](references/field-guide.md) for incident patterns and the offline diagnostics tool. Report the actual build, database isolation, evidence and unresolved limits. A local build, a local publication and a release are separate outcomes.

For domain rules see [combat and progression](../combat-and-progression/SKILL.md), [interactive items](../interactive-items/SKILL.md) or [transport](../building-transport/SKILL.md). Keep place-specific assets and code behind [place streaming](../streaming-places/SKILL.md). Use [profiling](../profiling-performance/SKILL.md) to separate server latency from frame cost.

## Common mistakes

- **Promising a playable port because both servers answer.** One missing view can break the whole initial subscription. Match [the served client, schema and world](references/field-guide.md#the-page-opens-but-joining-loops) before handoff. Coordinate a single publisher across worktrees.
- **Forcing sign-in on every failure.** Check [the exact origin, silent return and refusal](references/field-guide.md#a-fresh-tab). Keep the account remembered through a temporary outage. A fresh tab must respect [the existing player](references/field-guide.md#an-occupied-slot).
- **Trusting the account alone.** A second socket can read account views. Require the active character connection for play. [Distinguish ownership, occupancy and deletion](references/workflow.md#design-the-data-and-reducer) before storing any new row.
- **Treating a preview as a saved choice.** A new hairstyle can render while the running module rejects creation. [Check the compiled catalog and read the selected character back](references/field-guide.md#a-choice-or-item-is-missing) before reporting a grant or a safe removal.
- **Maintaining a second help list.** Let the [two slash registries](references/workflow.md#chat-and-private-commands) merge live commands once. Keep help, errors and developer tools out of public speech.
- **Diagnosing overload from retry counts or ruling it out from average CPU.** [Correlate the same time window](references/field-guide.md#correlate-the-server-timeline) across page, owner, observer, queue and disk. Keep the cause of a disconnect separate from the reason a player could not return.
- **Equating a safe migration with a seamless one.** A defaulted column may preserve saves yet disconnect clients. Check [compatibility and release scope](references/workflow.md#schema-and-release-boundaries) before publishing.
