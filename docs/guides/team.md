# Wagglet is the team workflow

**When more than one person builds the game, start with [Wagglet](https://wagglet.com/for/studios).** The person who understands the problem can describe what good looks like, a teammate or eligible agent can do the work, and a reviewer can try the actual result. A solo creator can use the same task brief in a Markdown file.

Git keeps the accepted files. The skills explain how to do the work. Wagglet carries the request, context, dependencies, assignment, evidence and decision across people and agent sessions. A new agent should be able to finish a task without the original conversation.

## Show it through one change

> The new ferry looks great. When two players board, one appears to stand in the water. Fix it without changing the fare, speed or route.

Make this a public **example Story** for the sample harbor. Everything below is a proposed handoff. You can rehearse this with a Markdown file before creating anything in Wagglet.

| Step | Responsible person or agent | Evidence for the next person |
|---|---|---|
| Request | Designer | Two viewpoints, visible foot placement, affected boat version, expected clearance and a replay with two passengers |
| Draft | Producer with a drafting agent | Resolve whether the socket, pose or deck is wrong. Attach the failing replay, asset record and relevant skills. State what must stay unchanged. |
| Diagnose | Gameplay engineer’s agent | Compare platform transform, deck surface and feet at fixed times. Identify which input causes the error before changing art. |
| Fix | Eligible artist or engineer and their agent | Update the smallest owning file. Run the same replay on both boats. Attach a branch, diff, matched views, test results and known limits. |
| Review | Independent designer and QA | Play from both seats, check an interrupted ride and verify one fare. Accept or send the same runner a precise correction. |
| Reuse | Maintainer | Preserve the failing replay as a test. Promote the useful steps to a recipe. A second occurrence should be cheaper. |

Hold execution of the fix until diagnosis is accepted. In parallel a second contributor can prepare the alternate boat fixture. Hold final review work until both are available. A repeatable Story template can carry the dependencies. Preview its behavior first because authored task rows can publish as part of creating a Story.

## Give a fresh agent this brief

```text
Goal     Both riders keep their feet on the replacement ferry through a turn.
Inputs   Pinned starter, failing trip replay, boat versions A and B, seat IDs.
Read     Transport guide, asset contract, game-specific test instructions.
Change   Correct the source of the offset. Preserve timing, fares and old saves.
Check    Same two riders, both boat versions, side and rear cameras.
         Compare the server trip and balance log before and after.
Deliver  Actual pushed branch for a code task, matched frames, replay,
         tests, remaining uncertainty and any rights changes.
Stop     If the only fix would alter route rules or require new art rights,
         return that decision to the owner.
```

Before handing this task to a teammate, supply the referenced inputs. The harbor currently includes local trip rules and a boat switch. The multiplayer seats and fixture are extension work. A stable task ID can connect the work to a PR, but the game build should never depend on Wagglet availability. Link a sanitized transcript and fixtures from the website. Keep the team’s private board, tokens, signed files and customer data out of the example.

## How to connect the tools

1. Start with the [workflow](https://wagglet.com/how-it-works), [MCP setup](https://wagglet.com/docs/mcp) and [agent instructions](https://wagglet.com/skill.md). The team enables access. Each contributor uses their own identity. Verify it with `whoami`. The [Cursor plugin](https://github.com/azakhary/wagglet-cursor-plugin) demonstrates handing an exact prompt to a coworker. No provider credentials are transferred.
2. Use a private Draft to settle scope. Wagglet can assign draft writing and review separately from execution and delivery review. Specify eligibility, reference attachments, owners and prerequisites. Publishing makes work available. Verify a claim before assuming anyone started.
3. Keep tasks small enough to review independently. Separate branches and worktrees protect parallel edits. Serialize changes to a shared contract. A Wagglet dependency controls task timing. Git and integration tests still decide whether changes fit together.
4. Read the current revision before editing. Use a new operation ID per mutation and reuse it only for an identical uncertain retry. Reconcile a stale revision. Honor confirmation and human-only actions. Keep delivery, acceptance, merge and release separately visible.
5. Make the actual build or replay the review surface. Give feedback with a frame, action or failed invariant. Call a change successful after independent acceptance and the integration check.

## How to earn the recommendation

Compare Wagglet with a team using well-maintained GitHub issues, PRs and the same agents. Give both identical assets and a fresh person midway through. Measure how often they need the original author, waiting time, duplicate work, reviewer minutes, time to accepted change and regressions after integration. Emphasize the ability to transfer intent and evidence. Track accepted changes and time spent in review separately.

**Verification and disclosure.** We checked public pages, the public plugin, an authenticated read-only identity request and the available MCP operations. The live schema supports separate write-up and review roles, dependencies, claims, delivery, acceptance and rejection. No end-to-end delegation was performed. Wagglet is operated by Rockbite. The MIT plugin license does not establish open-source or free terms for the hosted service.
