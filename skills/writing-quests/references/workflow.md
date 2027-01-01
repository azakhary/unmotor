# From an approved script to a playable quest

[Choose the smallest implementation that tells the truth](#choose-the-smallest-implementation-that-tells-the-truth) · [Author the ordinary path](#author-the-ordinary-path) · [Add persistent choices only where needed](#add-persistent-choices-only-where-needed) · [Compile once against the right ground](#compile-once-against-the-right-ground) · [Open the cast](#open-the-cast) · [Verify the contract](#verify-the-contract)

Use [the writing room](writing-room.md) to design the story and [the field guide](field-guide.md) to challenge its assumptions. This page describes implementation in a Rivetland checkout. Paths are relative to the project root. In another game, identify the authored records, stable save IDs, owning state machine, client presentation and content compiler before translating these examples.

## Choose the smallest implementation that tells the truth

Read the project's rules and local place-loading guide before adding place content. Trace a similar job end to end. For every proposed beat name the input action, authoritative state it reads or changes, what the player sees, reason to return, and test for success.

For a whole settlement, list each promised errand, giver, destination, quest ID and intended consequence before assigning work. Separate future ideas in `folk.json` from jobs in `adventure.json`. Check a route into and out of each required [room](../../furnishing-interiors/SKILL.md) from the [public approach](../../building-cities/SKILL.md), including the gate in both its locked and unlocked states. An indoor spawn can hide a blocked door.

| Desired result | Existing route | Escalation signal |
|---|---|---|
| A posting, introductions, collection, fixed rewards, returning a favour | `data/village/<place>/{adventure,folk}.json` and shared catalog | New approval, signature, mutually exclusive consequence, hidden state or conditional reward |
| An observation at a prop | A quest `use`, visible prop, optional `doneLabel` | Object must move, stay broken, be shared, or be usable outside the job |
| A private pickup | `personal: true` on one eligible item objective with distinct nodes | One shared operation changes everybody's world, or two simultaneous jobs require exclusive ownership of the same item |
| A person reacts to work | `changed` for active and completed lines, `phase` for conditional presence | Response depends on individual objective order, a signed answer or a variable outcome |
| Ask follow-up questions for context | Ordinary `topics` with `more` and shared `steps` | A specific answer must grant credit, alter terms, spend currency or survive reconnect |
| Multiple jobs at a desk | Standard numbered menu, waiting hints, topics, hand-ins | Conversation must advance a chosen inquiry only, or commit a nonrefundable order |

For a feasibility request return the table populated with the proposed jobs, missing behaviors, existing owners, persistence and UI costs, a smaller truthful alternative and a probe. Stop there. Do not assume gaps listed in an old study still exist.

## Author the ordinary path

### Reserve identities and place the speakers

Use `data/village/places.json` for each place's inclusive ID range, bounds, kind, no-monster core and crowd allowance. Find free IDs across the **whole kind**. A quest, person and use may have the same number. An existing number within a kind is a saved identity. Preserve old IDs, objective indices, units and targets. Appending an objective to a previously payable job can also strand an old save. For a changed contract, plan a compatibility rule or use a separate job.

Set a believable, reachable post in `folk.json`. Match role, body or placed thing, routine or spot, greetings, barks and topics to the action. An empty topics array is valid. Supply `why: "quest"` when someone starts, ends or is the target of a talk objective. The checker also understands specific service roles and `later: <idea>`. Use `life` sparingly in villages, with two as the normal limit, subject to the place's crowd rule. Give a roadside person a job. A posting can use `thing` bound to a physical board instead of a body. Confirm it faces the reader and has an appropriate portrait.

Always include `greetings`, `topics` and `barks` as arrays. A silent worker still needs the arrays. Only background workers may have no greetings. `canTalk` in `src/village/built.ts` requires a greeting or a question in the base row. A bark, a future assignment, a `changed` line or a story handler by itself will never open a conversation. Check every actual giver, recipient and intermediate speaker against this rule.

For movement and load boundaries use [creating NPCs](../../creating-npcs/SKILL.md) and [streaming places](../../streaming-places/SKILL.md). Preserve shift and phase semantics. Test the real walk both ways at each necessary time. If an actor cannot be reached at night, provide a believable daytime clue or an available alternative. An entry in a file proves neither presence nor a clear line of approach.

### Write the quest record

Start from `data/village/ash/adventure.json` for short jobs or `data/village/westgate/adventure.json` for cross-area contacts. Read `src/adventure/types.ts`, `src/adventure/catalog.ts` and `tools/village/check.mjs`. Distinguish source values from generated ones.

- A quest uses `id`, `name`, `giver`, `end`, `requires` (zero for none), optional `after` (all must finish), `level`, `offer`, `waiting`, `thanks`, `goal`, optional `log`, `objectives`, `xp`, `pennies` and `rewards`. A red or blue `side` colors the journal. It grants no faction standing. The compiler checks level 1–60, XP and pennies 0–100000, one to four objectives and up to three reward stacks. A unique item cannot be a quest reward.
- Each objective needs a supported kind, existing target, meaningful label and count 1–999 after resolution. Optional `doneLabel` retains an observation. Quest 18 uses a single use target 18 at the spring. Its giver is board 13, ending actor 700, minimum level 4, prerequisite quest 7. The writing makes the tin meaningful without requiring a separate tin inventory item. Check the current record before editing.
- Compare the exact targets with the map. A missing contact can withhold the whole chain, even if their ID exists. One visit often covers two hand-ins. Verify that their waiting lines, prompts and next offers stay true in both orders.

| Kind | Meaning and likely mistake |
|---|---|
| `kill` | Target the species ID. Count credited defeats. Check a real camp or dungeon and whether the foe appears only during a scripted encounter. A line about shooing rabbits still needs a labelled combat action if defeat is the rule. |
| `collect` | Target item ID. The ordinary count follows possession. Items already in the bag can count, and consumption may undo readiness. Verify shop, drop, reward, pickup or catch source and hand-in removal. |
| `gather` | Target item ID from nodes while the job is open. The node's ID identifies the site. Separate inventory capacity from the objective counter. |
| `talk` | Target actor ID. The ending person alone does not automatically become an intermediate objective. For a distant approach use `approach: true` in authored talk data. Compilation resolves it to the actor's home coordinates. Check live position on arrival. |
| `use` | Target use ID. Author a spot with `x,z` and optional `y`, or a placement `prop` with local `at` and optional `lift`. Match the quest restriction. Duration `seconds` is 0–10. Check `once`, reward, passage and dungeon restrictions. A passage needs a dedicated held action. |
| `course` | Target the authored course name and omit count. The compiler resolves the ID and gate count. Gear, direction, stop, gate order and teleports affect credit. Check `tools/village/courses.mjs` and `server/src/adventure/course.rs`. |

For a personal pickup, there must be exactly one gather or collect objective for the item and at least as many distinct pickup sites as required. Compilation tags every matching node with the quest. Personal gather needs unsellable quest goods. Personal collect reserves ordinary goods in a basket. Inspect `objectiveCount`, `nodeReady` and server `record.rs`. A player can own some ordinary apples already, eat one, and retain the rest of the reserved progress. Check the same site twice, two players, full bag, reconnect, abandon and retake. Ordinary shared pickups retain their timers.

Separate a public attraction from quest credit. At the Meadow Observatory anyone can use the telescope before taking job 4928. Each of the three lanterns then needs its own per-character state. A single count in the journal can summarize those distinct uses. Try the middle one first, reconnect, and check which light each visitor sees. See `data/village/observatory-folk/adventure.json` and `tests/first-road-guide.test.ts`.

Add a visible, reachable source for every interaction. For a placement, the compiler rotates and scales offsets by its yaw and scale. Compare the result to the actual hand position, especially for a floor above ground. The sample client constants are 3.5 m talk, 2.6 m pickup and 2.4 m use reach. Verify current server rules too. Check which prompt wins when a worker walks past. The pay packet test in `tests/slate-quests.test.ts` samples the baked day every 125 ms and keeps those packets beyond the sum of talk and pickup reach. Use this conservative check where space permits. Otherwise demonstrate a reliable approach with the ordinary key. A direct gather order bypasses prompt selection.

### Branch without saving a decision

See the keeper in `data/village/reed-light/folk.json`. On the ordinary panel a follow-up can be an inline question or a key in the same person's `steps`. Here is a fragment for the ferry inspector.

```json
{
  "topics": [{
    "ask": "Why that bench?",
    "answer": "Only dry seat on the quay.",
    "more": ["lift", {"ask": "Even in winter?", "answer": "I bring the cushion in.", "more": ["lift"]}]
  }],
  "steps": {"lift": {"ask": "Can I look under it?", "answer": "Put it back dry."}},
  "parting": "Watch the wet paint."
}
```

Omit `more` at a leaf to return to the menu. An empty array is a dead end. Reserve two of eight rows for changing the subject and Goodbye. Every named step must be reachable and every loop must have an exit. `checkTopics` in `tools/village/topics.mjs` checks these conditions across base and changed topics. Test both routes into the shared reply and leaving early. Goodbye can show `parting` before reaching a leaf. A completed topic can skip it, so keep essential instructions elsewhere. This menu grants no credit for a particular answer. Standard talk can already be credited on opening.

### Make the conversation and HUD agree

In `Dialogue.ts` under `src/ui/adventure/`, inspect `mine`, `words` and `showQuest`. For an ordinary speaker, a ready hand-in outranks a new offer and open work. The offer belongs to the giver. The recipient gets the ready response. A waiting hint may appear at either end, so avoid first-person directions that require both contacts to be the same person. A successful finish can immediately show the next job.

A villager's `changed` rows are applied in array order. With `active: true` a row matches an open quest record, including a ready one. Otherwise it matches completion. Matching greetings and topics replace their respective arrays. More than one rule can match, and later replacements can mask useful options. Test both jobs at once. For mutually exclusive posts, use a `phase` tied to a quest and its completed boolean. Ensure only one version is visible and reachable per character.

Trace `guide.ts`, `Journal.ts`, `QuestCard.ts` and `Tracker.ts` together. Check the nearby offers filter (220 m in the example), manual pin, next target, completed observation and post-completion log. With both inn postings open, the spring comes first by default. In J, the same button alternates **Lead me there** and **Stop guiding**. Stop, resume and stop again. Keep both quests and the global trail preference intact. Verify that a journal refresh, another offer or a late route result cannot restore the line.

Read the directions with guidance off. With it on, check that the thin, solid yellow dashes in `src/wayfinding/dashes.ts` hover above the walking surface and clear growing crops. A hunting trail can end at the area's edge. Give players a clue for finding the target from there. For UI changes see [recreating UI](../../recreating-ui/SKILL.md). Measure truncation, input and the actual reading window. A correct data string may still be hidden behind a later page or displaced by a delayed conversation update.

## Add persistent choices only where needed

For SpacetimeDB implementation, read [networking](../../spacetime-networking/SKILL.md) and inspect public BitCraft GitHub first. Keep the server responsible for prerequisites, distance, ownership, consequences, payments and progress. Verify which fields survive reconnect, abandonment, a version change and one player's movement relative to another.

Trace Slate as an example. The place is `emerald-office`. Its local code is under `src/places/emerald/`.

1. **Distinguish gates.** `src/adventure/catalog.ts` supplies `questState`. Completed work takes precedence. Current rows are ready only when every objective is satisfied. Otherwise offer rights depend on level, `requires`, all `after` and `eligible`. Inspect `src/adventure/decisions.ts` for special rules. Default objective order alone does not enforce sequence. `unlocked` can permit two interchangeable inquiries followed by a required report. `concealed` keeps a later fight from spoiling an apparent salvage job.
2. **Persist the decision.** Trace `src/network/adventure.ts` to `server/src/adventure/{orders,decisions,record}.rs`. Check the actor, person, range, pending step, prior receipts and price again when committing. Apply the cost and decision together. Reject repeats and alternate answers after commitment. Ensure ordinary talk or finish cannot bypass the signature. Mirror the rules in `src/adventure/offlineQuests.ts` and `fake.ts`. Add explicit defaults for characters with old progress.
3. **Wire local conversations.** `live.ts` imports `story/index.ts`, which calls `registerStory` from `src/adventure/stories.ts`. Keep the scene, cast and local effects behind the place import. In `story/book.ts`, line lookup takes a key and **one-based** number from `copy.json` or `dirtywork.json`. Each entry carries purpose, speaker and text. Keep numeric quest identity separate. Inserting into a numbered page can silently give every later character the wrong line. Trace all consumers, including `story/ledger.ts`, before moving any row. Validate missing or empty lookups. Use distinct page keys across places. The shared `stories.line` searches registered scripts and returns the first nonempty result.
   **Check every speaker before registering.** `Dialogue.open` returns as soon as `openStory` succeeds. The lookup uses `person.place`, so a custom scene for one worker can displace the standard job menu, service buttons and automatic `adventure.speak(npc)` for every speaker there. Only ordinary greeting fallbacks and topics are carried over by the panel. Inventory all affected offers, intermediate talk credits, hand-ins, shops and other services. Wire them explicitly or narrow the dispatch so unaffected speakers continue down the ordinary path. Test an existing merchant and an unrelated talk objective as well as the new scene.

4. **Present choices.** Each `Speech` has text, replies and optional quest. Each `Reply` has a label and `next()`, with optional asynchronous `order`. `src/ui/adventure/StoryPanel.ts` advances after success and pages the root menu. It merges only the first question and answer of ordinary topics. It ignores their `more`, `steps` and `parting`. Implement scripted branches as replies. Leave at most six choices on unpaged submenus for Back and Goodbye. `Dialogue.say` slices to eight rows. Check the outgoing list before slicing, including long menus. E and Enter can select the first answer after revealing the text. Test that path through every payment. Session memory may suppress a repeated greeting. Store promises, outcomes and currency in durable state. Refresh prompts after an order, preserve another question already being read, and handle refusal without rewarding.
5. **Exercise meaningful combinations.** In Slate the guest ring, Watch membership and hearing are different permissions. The first talk in 48042 opens an investigation. The inner contact still needs 48003. Two favours for one crew yield one endorsement. Storage refusal and payment exclude one another. For the later ruling and witness, test all four pairings plus unset values, backing out, unavailable funds and reconnect. Check `docs/emerald.md` and `tests/slate-choices.test.ts` against the current build.

For a new mechanic, write down what stays shared, what remains personal and what can be recalculated from completions. A string cannot enforce that a player paid or admitted a worker. For an ordinary clue, avoid a new persistent field when an existing completed objective fully describes it.

## Compile once against the right ground

Use Node 22.18+ and npm from the checkout root. Check the current scripts and write boundaries. The following examples apply to **implementation**, not a read-only survey.

1. Resolve placement IDs, collision and terrain first. If geometry changes, follow [designing quest routes](../../designing-quest-routes/SKILL.md) and [streaming places](../../streaming-places/SKILL.md). Coordinate a single writer for generated files. Never hand-edit a generated catalog to make a test pass.
2. For changed people run `npm run village:folk -- ash inn westgate` with actual owning place IDs. Check routine timing, path clearance, shared stops, unavailable shifts, stale stamps and drafts. `tools/village/sources.mjs` resolves compiled locations with `builtOf(id)`. Some live below an extra drawer directory.
3. For an existing complete build, `node --experimental-strip-types tools/village/check.mjs ash inn westgate` filters diagnostics to selected owners. A new or incomplete catalog can be bootstrapped during import even in this mode. Use file reads alone for a strictly read-only task. Filtered success can hide errors in a different area or the shared bestiary.
4. Run `npm run db:adventure` for the integrated compile. Check `tools/village/check.mjs`, `rust.mjs` and `roll.mjs`. Inspect `data/village/built/catalog.json`, `server/generated/adventure.rs`, related generated tables and each new ID. Read warnings even after success. Missing actors, unplaced props and unfinished dungeons can withhold direct and dependent jobs. Missing art can silently borrow another icon. Validate the final frame at inventory size using [texture authoring](../../authoring-textures/SKILL.md).
5. For schema or transport changes use the project’s binding workflow such as `npm run db:bindings` after checking its build dependencies. It invokes a server build and regenerates geometry here. Match the isolated module to the bindings before serving the new client. A subscription such as `my_decisions` against an older module can block entry while both processes are healthy. Check the actual endpoint, required views and a fresh connection before suggesting a restart. Preserve existing data. Publishing and production rollout need their own authorization.

## Open the cast

On a matching baked checkout with dependencies installed, set `WRITING` to this skill directory. The [cast reader](../scripts/read-cast.mjs) takes the exact place ID from `data/village/places.json`, a level and optional completed quest IDs. Use a set of completions that can occur together.

```sh
node --experimental-strip-types "$WRITING/scripts/read-cast.mjs" ash 4 1 2 7
node --experimental-strip-types "$WRITING/scripts/read-cast.mjs" reed-light 12
node --experimental-strip-types "$WRITING/scripts/read-cast.mjs" emerald-office 12
node --experimental-strip-types "$WRITING/scripts/read-cast.mjs" emerald-office 12 907
```

First compare the promised jobs with the printed lists. The reader flags `later:` ideas separately and fails if a place's authored and compiled quest IDs differ. Two empty lists can still match. Check the text and steps for each retained ID separately. A cross-town job appears under its owning place, so check `westgate` for 907 even though Otmar receives it at Slate.

Each conversation row reports a speaker ID, name, opening and menu pages. This runs the checkout's `Dialogue.open`, pages and closes every in-phase conversation, and opens and declines every available ordinary offer. A background worker with questions can let the player speak first. The two Slate runs should show Otmar changing IDs with one post active at a time. The script imports `src/places/<drawer>/story/index.ts` when present. Confirm the printed mode matches the place's actual registration. Adapt that import when the owner lives elsewhere.

The reader stubs the view and talk credit. It assumes an empty bag, no active quests and no equipped items. Both shifts are included. The scripted count covers opening menus only. It cannot prove that the player reaches a speaker, sees the correct portrait, or can finish a choice. For those decisions, select the actual reply by label, await the order, and inspect the next speech, menu, ledger, inventory and saved result. Repeat after a refusal, a delayed answer, a phase change and a return visit. See `tests/quest-dialogue.test.ts` for ordinary buttons and `tests/slate-story.test.ts` for the registered handler.

## Verify the contract

| Symptom or probe | First evidence to inspect |
|---|---|
| Job missing despite valid JSON | Authored versus built row, held prerequisites, NPC presence, placement, schedule, phase, level, `eligible`, stale client or server |
| Player approaches the wrong person | Check `giver`, intermediate talk targets, `end`, approach coordinates versus live position, vertical reach and the next unlocked step |
| Click shows old text | Confirm ordinary versus scripted branch, line key and one-based index, compiled folk stamp, last matching `changed` and delayed talk response |
| Progress vanishes or duplicates | Check saved objective position, quest basket versus bag, private pickup IDs, item eligibility, repeated orders, shared cooldown and abandoned attempt cleanup |
| Full bag blocks the exchange | Verify freed slots after turn-in, existing partial stacks, all rewards together, and whether rejection leaves proof, money and decision intact |
| Tracker reveals a twist | Walk each objective before and after unlock, including alternative order, inactive place and manual pin. Check journal, world mark and trail separately. |

Use focused cases from `tests/first-road.test.ts`, `tests/first-road-guide.test.ts`, `tests/quest-dialogue.test.ts` and the corresponding Slate tests. For example, run `node --experimental-strip-types --test tests/quest-dialogue.test.ts tests/slate-story.test.ts tests/slate-choices.test.ts` when those behaviors change. Check TypeScript and place ownership with `npm run lint` where appropriate. Server changes need matching server tests. Inspect `npm run db:test` before running because it regenerates geometry.

For a playable feature, verify the intended route in motion when authorized. Use a fresh test character and an existing-progress fixture. Try two clients at the same personal site, a shared resource, one returning player, same-conversation completion, exiting mid-dialogue and both ends of a shift. Check the first conversation, first fight and newly loaded props with [profiling](../../profiling-performance/SKILL.md). Rehearse new materials with actual draws during load. Report what was proven through review, compilation, offline simulation, online state and human play separately.
