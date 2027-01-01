# Field guide to quests a player can enter halfway through

[Start with two arrivals and one payoff](#start-with-two-arrivals-and-one-payoff) · [Write a line the speaker has a reason to say](#write-a-line-the-speaker-has-a-reason-to-say) · [Worked arc 1 — an address before a city](#worked-arc-1--an-address-before-a-city) · [Worked arc 2 — being allowed through a gate](#worked-arc-2--being-allowed-through-a-gate)

Use [the workflow](workflow.md) for implementation. This guide is for a table read, a rewrite, or diagnosing a line that sounds fine in isolation and fails in play. The history checks require only Node.js and their input files. Set `WRITING` to this skill directory. Run checkout examples from the game root with its dependencies installed.

## Start with two arrivals and one payoff

The [ferry draft](../assets/ferry-draft.json) is an original miniature. Use it as an editorial template with provisional IDs and rewards. It omits the people, fixture binding, landing geometry, item catalog and any journey across the river. The ticket is represented by the quest. A real inventory transfer or boarding sequence requires additional implementation.

**Arrival A.** Someone has punched both ends of a ticket. A sister is stranded on the far bank. A ferryman could take her across, but an inspector is watching. A player now has a reason to care what is under the inspector's favorite cushion.

**Arrival B.** Meet the ferryman first. His irritation over the one dry seat motivates the same investigation. The inspector's missing blanks are funny on their own. Later the second job gives the discovery a use.

**Payoff.** Only after both conversations can the player explain the double punch to the inspector. He offers to backdate a fresh ticket. The ferryman accepts the fiction. Read it again with job 2 completed before job 1. The inspector's “you say?” implies a report. For an explicit player reply, add “Her ticket was punched twice. Can you issue another?” before the offer in a supported conversation. Nobody else has told him about the sister. The ending promises a ride. It should never claim the player watched her come home.

Try changing job 2's offer to “I heard about your sister.” That breaks both routes. The visitor may never have taken job 1, and the relative belongs to the requester. A dependency change could address only one of those errors and would close a useful entrance.

### Run the editorial questions

```sh
node "$WRITING/scripts/check-history.mjs" "$WRITING/assets/ferry-draft.json" "$WRITING/assets/ferry-checks.json"
node "$WRITING/scripts/check-history.mjs" data/village/built/catalog.json "$WRITING/assets/first-road-checks.json"
node "$WRITING/scripts/check-history.mjs" data/village/built/catalog.json "$WRITING/assets/slate-checks.json"
```

The [history checker](../scripts/check-history.mjs) reads an object with a `quests` array and a second file of questions. The [ferry questions](../assets/ferry-checks.json) run anywhere. The [first road](../assets/first-road-checks.json) and [Slate](../assets/slate-checks.json) sets require their quests in a matching catalog. A single place file can lack dependencies owned by its neighbors.

Each question asks whether the quest at `earlier` must have been completed to receive the offer `at`, using the transitive closure of `requires` and every member of `after`. Set `required` to the expected boolean. Use `note` to explain the line at risk. A false expectation deliberately protects a possible entry from becoming a mandatory sequence. An OK result establishes only the recorded dependency relationship. Check eligibility functions, faction decisions, old saves, location, current counters and whether a particular speaker saw or heard anything. The tool cannot read prose or infer a character's knowledge.

In a scratch copy remove `"after":[1]` from ferry job 3. Expect a REVIEW and exit code 1 because the stranded traveler is now optional. Missing referenced IDs, duplicate quest IDs and cycles reached during a question also fail. Do not repair a failed check by adding a gate until someone confirms the intended experience. Often the better fix is a greeting that works for either arrival.

## Write a line the speaker has a reason to say

| Moment | Weak draft | Playable revision | Reason |
|---|---|---|---|
| Ferryman's offer | “Can you help me uncover a secret?” | “The inspector wants the dry seat again. Lift the cushion on the bench by the ramp.” | The second sentence gives the player an action. “Again” tells us what these two think of each other. |
| Player wanders back | “Any luck yet?” | “Bench by the ramp. He's in the ticket booth just above it.” | A repeat visit often means a lost player. Add the second landmark. |
| Discovery | “You've discovered the inspector's corruption.” | “A bundle of blank return tickets.” | Let the player see the evidence before deciding what it means. |
| Inspector on return | “As you can see, I sometimes misplace things.” | “Well. That's where I put those.” | Give him a moment to save face. |
| Journal | “Uncover the truth.” | “Lift the bench cushion by the ramp and report to the inspector in the ticket booth.” | Retain verb, object, landmark and recipient when every speech bubble is skipped. |

For a fresh cast, draft each voice against an identical inconvenience. A ticket clerk counts missing halves, a ferryman notices which steps are wet, and an inspector cares which date gets written down. Hide their names and shuffle the answers. If a reader identifies everyone only by a catchphrase or accent, give them different interests and different sorts of evidence. Then remove the punchiest line. If a turn-in still pays off, the joke can stay. If the only clue went with it, move that clue into the goal or reminder.

### A practical editing sequence

1. Read only the goal and waiting line while looking at a map from the giver's facing. Cross off every prop, direction, number and interaction that is inaccurate. Turn around at the destination and repeat from the return direction.
2. Read the same character's offers, refusals, reminders, greetings and after-lines together. Underline claims that other speakers also make. Keep a shared phrase only if someone is quoting, misremembering or challenging another person.
3. Read chronologically with **optional** exchanges hidden. For every reveal, mark the earliest action that could teach it to the player, the witness and the first speaker who may repeat it. A button title, map pin, portrait title, quest name or journal summary can spoil a fact before dialogue does.
4. Read a second time after skipping the introduction, questioning witnesses in reverse, declining help, returning overnight and abandoning halfway through. Test hands full, a lost connection at payment, and a repeat visit after the consequence. Write the shortest honest line for each visible state. Some states need no new line.
5. Remove acknowledgments that repeat the player's previous button, opening pleasantries that delay urgent news, lore the listener already knows and interchangeable maxims at the end of every exchange. Keep odd pauses, evasions and incomplete thoughts when they change the listener's interpretation.

## Worked arc 1 — an address before a city

In `data/village/ash/adventure.json`, job 7 gives the player an orchard and the absent Hallams. Job 18 needs 7 and level four. The posting describes a dirty pie tin. A use at the spring reveals a name and street on the cleaned tin. Its `doneLabel` preserves the clue. Marit can then recognize a former neighbor. There is no requirement to have saved a pie from the orchard reward.

Use the object three ways across `data/village/westgate/adventure.json`.

| Owner | Fact they can supply | Player action and limit |
|---|---|---|
| Rusk and Ada, 900 | He has a freight count. She knows why there are thirty-six tins, one pie a month for three years. | Ask for confirmation. The city opens at level one even with no delivery from the inn. |
| Ada and Cem, 901 | Ada knows the stack rattles. Cem has been drying seeds because he wants a garden. | Lift the top lid. The player sees the pips before Cem explains them. An item with ID 900 is a separate namespace from the use with ID 900. |
| Cem and Jo, 902 | Cem can propose a workaround. Only Jo can confirm the freight rule. | Set the brake, then ask at the quay. A private use can acknowledge the click while leaving the cart in place for everyone. |
| Jo and Marit, 903 | Jo can send word uphill. Marit can account for thirty-five tins sent on and the remaining one with a sprout. | Deliver the message when passing through. Keep the ending intelligible for a visitor meeting Marit here for the first time. |

The reveal works because three people have different jobs. Giving Rusk the shipping solution would turn the entire walk into repetition. If the journal says “deliver thirty-six tins,” the player will look for an inventory stack the game never grants. The job is to confirm a count, inspect the stack, secure the cart and relay news. Check each verb against its own objective.

At table read, swap the two inn postings, skip both before the hamper, then start directly at 900. In `tests/first-road.test.ts` the two complete trips reach the quay after twelve hand-ins. The early visitor can finish the three city jobs for 200 XP, then return uphill. That path is a stronger test of the writing than reading every line in numerical order.

## Worked arc 2 — being allowed through a gate

The pay investigation alone gives a visitor little reason to travel to Slate. The arc starts in Alder with an urgent mechanical danger, a person able to stop it, and a letter intended for people behind a second wall. Use the premise test before polishing another speech. Ask a cold reader why they left, who will meet them, why this stranger helps and what remains undone after that help.

Give the reviewer the real start. At level 12 find Dr. Emil Faber beside the violet lamp west of Jo on Dyers’ Quay in Alder. Take **By Hand**. The suspect stone came from Skeld. Its twin threatens the gun in Slate. Follow the warning to Otmar at the fire outside the north gate. An early arrival without the letter should learn where to begin. Mette weighs the loads later. Starting a new visitor at her scales skips the reason to travel and the introduction that unlocks her work.

| Player state | Dramatic obligation | Probe |
|---|---|---|
| Faber offers 907 | Explain one dangerous observation, identify Otmar at the fire outside the north arch and name the final recipients. | Can the reader distinguish warning the guide from delivering the letter? |
| Otmar hears the warning | A personal debt explains the risk he takes. Warn first, finish the exchange, then award one guest ring. | Close between responses and reopen. Equipping the ring grants entry. A player may have another trinket equipped. |
| Otmar moves from 48193 to 48194 | The same person now receives the visitor under the red sash, uphill on the left. The letter still has work to do. | Check both phases with two characters. End the outdoor conversation without needing another click on an actor who has already left. |
| 48042 is active | Mette's answer about the stones starts the investigation. Her other small talk should grant no credit. | Ilse's step remains unavailable until Mette's counter and 48003 are complete. The whole job can be accepted before 48003. |
| Dreel judges the print in 48003 | The print matters because he recognizes his own scar. Credibility requires two distinct crews. | Try two favors for a single crew, one for each of two crews, then an already-appointed player returning to deliver the letter. |
| 48043 pays the uniform | The uniform recognizes membership. All three pieces need space. | Try two free slots, make a third, retry, then replay an old confirmation. A refusal must leave the whole reward available. |

The geography carries part of the script. Confirm the primary approach by tracing the public entrance straight toward the inner gate. A hut on the left of a side gate can pass a visibility check from the wrong arrival. Here the exterior fire, the 56 m approach rising 8.70 m, the red sash and the inner gate let the guide give short useful directions. After a layout change search the offer, reminder, greeting, choice label, log, route marker and test for the former entrance. Check from the opposite direction too. The porch on the left when entering is on the right when coming back downhill. Use `docs/emerald.md` and the compiled positions to resolve discrepancies. Check that every prerequisite can be earned on the public side of its own barrier. A hint for a locked destination should name the missing evidence or a reachable crew, as in `src/places/emerald/story/ledger.ts`.

### Check the choices around the urgent job

Keep a second list for the optional encounters. Verify that the player can still pursue the main purpose after each one. Count mutually exclusive records separately from jobs a single character can do.

| Decision | What to try | What should change |
|---|---|---|
| Bredt's locker | Inspect both terms and back out. Confirm with insufficient funds, then try each outcome on separate characters. | Looking costs nothing. Paying eight pennies closes refusal and its follow-up. Refusal costs nothing and opens Kipp's salvage offer. The journal represents one demand. |
| Kipp's invitation | Ask Otmar for a warning or skip him. Inspect the journal and tracker before opening the chest and again afterward. | Preserve an opportunity for suspicion. The chest reveals the collectors. Earlier kills cannot satisfy the ambush. Check recovery and retry at ordinary equipment strength. |
| Pip's challenge | Decline, then accept, talk to someone else, walk away and take the practice bout. | His persistent company is the nuisance. He waits through conversation. The player starts the fight. Check how abandoning or completing the bout changes his behavior. |
| Elske and Venn | Accept an invitation, pause at the departure point, cancel the hold, then complete it. Try the other journey later. | Conversation alone cannot transport anyone. Credit follows landing. Each destination has its own contact, return access and hand-in. |

For a signed ruling, draw two columns for who got the money and two rows for who joins them as witness. A pencil mark can change. Only the signature commits. Read the selected pair back at the gate, in the journal and with the people affected. Test a stale confirmation after another outcome already succeeded. See `tests/slate-storage.test.ts`, `tests/slate-walks.test.ts`, `tests/slate-passage.test.ts` and `tests/slate-journal.test.ts` for individual probes.

In this checkout `src/places/emerald/story/book.ts` indexes dialogue rows from one. A menu selection can carry an action and a later reply. Check all positional references when inserting a line into `copy.json`. `letter.ts` chooses the relevant hint from missing evidence. `src/adventure/decisions.ts` owns separate offer and step checks. A local “already heard” flag is suitable for a repeated joke. A durable promotion belongs to authoritative state. For any SpacetimeDB changes follow [networking](../../spacetime-networking/SKILL.md) first, including its public BitCraft review.

For a matching baked checkout, the focused offline checks can be run together.

```sh
node --experimental-strip-types --test tests/first-road.test.ts tests/slate-story.test.ts tests/slate-choices.test.ts
```

Read `tests/slate-story.test.ts` as a template for a button-driven read. It uses the registered story handler, selects replies and waits for actions before inspecting the next state. It checks a maximum of eight answer buttons in that view. These tests cannot prove a new player notices the sash, reads the line before the actor moves, or finds the porch in rain. Reserve those claims for an observed walk.
