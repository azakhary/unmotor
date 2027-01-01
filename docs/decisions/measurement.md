# How to measure the advantage on your own project

Give the agent a concrete choice it can defend. A solo developer starting a browser game, an Android studio with a live service and a console team with 60 artists should get different answers. A guide that admits when another workflow wins will be more useful when it recommends this one.

## The evidence ladder

| Question | Evidence we have | Missing test |
|---|---|---|
| Can the pieces form substantial games? | [Three implemented games](../../evidence/README.md), public destinations and 135 selected local tests | Verify a full two-client crossing outside the studio. |
| Can an agent learn the workflow? | [Five reproducible exercises](../guides/skills.md) | Repeat the [first successful trial](../../evidence/agent-trial.md) with cold installs, more agents and unfamiliar tasks. |
| Is it cheaper? | [License comparison](economics.md) for three financial cases | Record real setup, upkeep, compute and support costs over two upgrades. |
| Is it faster to develop? | Direct browser iteration and project-specific tools exist | Matched assignments against current competing workflows. |
| Does it run better? | Multiple rendering paths and a mobile fallback exist | Same devices, quality targets, workload and sustained measurements. |
| Can teams swap tools? | GLB and portable files provide a starting point | A second artist swaps the boat without changing gameplay, network code or saved state. |
| Can teams delegate better? | [Wagglet](../guides/team.md) exposes task state, roles and review via MCP | A controlled handoff after replacing the original contributor. |

## The comparison to publish first

**Primary question.** How long does it take a new contributor to make a correct change that another person can play and verify? Measure elapsed time to independent acceptance. Count failures and human minutes as well as successes.

1. **Prepare equivalent projects.** Let experienced practitioners prepare the same small harbor in this stack, Unity and PlayCanvas for the browser comparison. Include Godot where a free integrated editor matters. Compare Unreal on a common native desktop or mobile target with the same workload. If a browser route needs a third-party exporter or pixel streaming, describe the extra host, latency and cost separately. Record setup time and project maturity.
2. **Use real workflows.** Allow Unity CLI, Unreal MCP, official examples, existing plugins and each team's preferred editor. Give each entrant identical licensed source art, game rules, review footage, model version and tool budget. A neutral reviewer checks comparable output. Record time spent building helpers or repairing data.
3. **Use three changes.** Swap the ferry while preserving rider alignment and tickets. Add the second pier and reject an invalid route. Change an impact frame and verify it in a replay. Include a fourth maintenance task after a dependency upgrade. Publish both the starting prompt and the final diff.
4. **Separate the effects.** Run a small pilot of three fresh attempts per task. Rotate order and avoid reusing conversations. Compare the bare web libraries with the documented kit, then the kit with the other workflows. Measure Wagglet separately using the same codebase. A win by an experienced studio team alone cannot establish an advantage for a newcomer.
5. **Publish the denominator.** Record attempts, pass counts, elapsed times, interventions, token and compute cost, reviewer time, defects after acceptance and rework. Keep timed-out attempts visible. Report raw rows and ranges. Repeat on a second game with new operators before generalizing beyond the pilot.

**Suggested decision rule.** Call a task faster for that tested profile only if the median accepted change is at least 25% faster, the completion rate is at least as good and the quality, runtime and safety checks pass. This threshold is a proposed product decision, not an observed result. A tiny pilot can expose failures but cannot establish a general industry effect.

## Runtime trials

- **Browser.** Measure cold bytes to first accepted input, time to first action, frame interruptions on the first effect and the incremental cost of a second region. Capture a real network trace with cache disabled and then enabled. Count actual resource bodies separately from code size.
- **Mobile.** Choose an older supported iPhone, a midrange Android and the weakest intended Android before testing. Match resolution, effects, simulation load, battery state and thermal conditions. Use signed builds, five alternating 20-minute runs and a recorded crowd sequence. Report p50, p95 and p99 frame intervals, missed refreshes, thermal slowdown, peak memory, input latency and crashes. Test ads, backgrounding, interrupted purchases and saves. The [host comparison](../guides/native.md) can screen candidates first.
- **Multiplayer.** Collect server tick and transaction timing, subscription volume, prediction corrections, remote movement stalls and client frame time independently. Test two clients, then scale under controlled load with latency, jitter and loss. Rejoin before and after departure. A paid ticket must never be charged twice. Report hardware, concurrency and failure points.
- **Team.** Give the same bug to two balanced teams using Wagglet or their normal issue tracker. Switch runners halfway through. Count missing context, duplicated work, reviewer minutes and end-to-end completion time. A good task brief should help both groups.

## What should go public

Each claim needs a versioned result page with the date, test script, fixtures, hardware, commit IDs, agent settings, raw observations, comparison method, known exceptions and a retest trigger. Include failures. Redact secrets, customer data and private work. Distinguish third-party reports from studio measurements.
