---
name: working-locally
description: Set up and run Rivetland locally, choose a standalone lab, inspect an editor draft or the baked map, isolate multiplayer worktrees, merge parallel work into the requested checkout, refresh generated data and diagnose mismatched local builds or tests.
---

# Working locally

Read the target checkout's `AGENTS.md`, `docs/README.md`, top-level `README.md` and `package.json`. Identify the requested stopping point, checkout, browser origin and mode before running anything. The [workflow](references/workflow.md) covers first setup, labs, editor, offline and multiplayer sessions, generation and verification.

**The game dev command can publish a changed module to a persistent local database before Vite starts.** For a visual-only review, use an appropriate lab or a prepared offline client. A different Vite port does not isolate a database. Keep saves intact. Coordinate any requested change of serving checkout. Never stop another session to free a port.

## Common mistakes

- **Testing after the user took over.** [Set the scope](references/workflow.md#respect-the-current-stopping-point) for every worker. Code only means no generation, build, tests or browser. If the user later requests a build and reserves playtesting, finish that build and serve the link. Stop your own queued and running checks when asked.
- **Leaving the machine busy after handoff.** [Set an exit condition for each worker](references/workflow.md#coordinate-the-machine). End optional reviews when the owner accepts the result. Check for owned capture windows, timers and queued jobs before saying work has stopped.
- **Handing off the wrong copy.** When the owner wants [integration first](references/workflow.md#integrate-the-requested-branches), defer testing until the work is on the intended checkout. An isolated preview can work while local main still serves old data. [Trace the listener](references/field-guide.md#preflight-without-starting-anything) through sign-in, generated files and live module. A green build or a responding lobby alone cannot prove a character can join.
- **Treating a preview as installed.** A study, a lab export and the item in a player’s bag are separate results. [Follow the exact asset](references/field-guide.md#when-a-change-is-missing) through the delivered build before suggesting a restart.
- **Sending the player to a blank start.** Give the full playable link with its query, landmark, first control and expected result. Plain `?playtest=1` normally needs an editor draft. For a [baked visit](references/field-guide.md#pick-an-origin-and-mode-deliberately) specify the spot. For online play give the named travel command.
- **Mixing up command lists.** The [developer console and player chat](references/field-guide.md#developer-console-and-player-chat) have separate registries. Register the handler once per relevant side and let help follow it.

## Handoff

Use the [field guide](references/field-guide.md) for the read-only preflight, missing assets and reconnect failures. For implementation involving SpacetimeDB use [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first. For a frame-time issue use [profiling](../profiling-performance/SKILL.md). For bundle ownership use [streaming](../streaming-places/SKILL.md).

Report the mode, what persisted, what actually ran, any unverified behavior and any process deliberately left running. Release requires separate authorization and the repository's release workflow.
