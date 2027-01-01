# From a local problem to a script ready for review

## Start with the action

Write a sentence the player could say after leaving the conversation. Include a person, a particular place, an observable task and a reason to return. Then write the sentence that becomes true when the player finishes. If only the count changed, look for the person who now owes something, gets access, changes their mind or puts the result to use. Small practical relief can end a quest.

Use a place's existing work. A laundry needs water. An inn packs meals. A weigh station records the cost of a load. Make two people care about the same event for different reasons. Give the player an action that exposes the difference. If the world keeps spawning the threat, bound the promise to this shipment, this meal or this shift. If a puzzle needs deduction, name what can be observed and what competing explanation it rules out. Test the action against a supported objective before drafting a speech around it.

For a quiet village, try one short job that brings the player back to a familiar trade. In `data/village/ash/adventure.json`, introductions at the kitchen and forge open Dorrie's rabbit hunt. Four defeats earn buns and 40 XP. Dorrie points to the orchard and the smith's missing iron. Check that the hunt gives credit at both suggested locations, the smith actually works at the forge and the new offers open on return. Keep the empty yards. Route changes to [routines](../../creating-npcs/SKILL.md), [forge effects](../../authoring-vfx/SKILL.md) and [combat and progression](../../combat-and-progression/SKILL.md) to their owners.

### Make the journey worth starting

Read the adopted route, the previous hub's last conversation, and the place's own work, conflicts and opening hours. Distinguish the sender's home, the source of the danger and the destination. Resolve an ambiguous place name against the map and the latest correction before moving the story. Draft both a referred visitor and a curious stranger. Can each find a next step at their actual level? Can either leave and come back?

For a reference-inspired commission, make a row for each important encounter, including the ones off the main road. Record what the player remembers, the social role, action, cost, alternative and later change. Compare with what is already playable. Mark gaps separately from proposed work. Preserve the requested relationships and recognizable cues. Invent local causes, people, dialogue and consequences. When the original pressure came from confinement, a traveller free to leave needs a different motive. In Slate a warning from another city explains the journey, a personal debt explains the help, and the people who control access need the player's work.

Read the shortest route before adding side jobs. If lives are at risk, what buys the player time to do favours? Otmar stops the test shot at the gate because Faber saved his daughter. The other stones are still headed for the pumps. Keep the debt, the reprieve and the unfinished errand on the required path. Leave the details of how Faber saved her for a player who asks.

Check tone against the stakes. A rivalry built on practical jokes should leave both crews around to answer back. Show a brutal employer through the wages withheld and the guard who enforces it. A knowing nod can be a moment's hesitation or a ridiculous price dropped twice. Keep most asides optional and let players unfamiliar with the reference understand the exchange. Remove the aside and confirm that the same decision remains, with the same information and price.

## Build a cast sheet small enough to use

For each actor record ID, visible occupation and prop, post and accessible hours, immediate need, person they depend on, belief they might be wrong about, private cost, first thing they notice, sentence rhythm and one line they would never say. Include their leverage over the player and what would make them switch tactics.

Write what the person does if the player ignores them. Give the cast artist a visible cue and a reason grounded in a decision or habit. Compare the portrait, street model, uniform, actual post and voice together. A mentor who first meets you outside and later works inside needs a recognizable face and a line that explains where to meet again. Keep a different worker's existing job distinct.

For a promotion, show how a new visitor can recognize the rank across the street. Carry agreed identifying details from the cast sheet to both posts. Where the user wants a choice, show [uniform studies](../../generating-references/SKILL.md) before [modelling the garment](../../fitting-garments/SKILL.md). Check the approved cut on the guide, patrols and player. Name the issuer and verify the player can earn and wear all the pieces before making the reward claimable.

Make a second table with one row per reveal. Track fact, evidence source, who saw it, earliest valid quest or objective state, optional route that can miss it, strongest justified inference and words to use if unconfirmed. Include the player. Keep possession separate from knowledge. A player can read a maker's mark and later leave the tin at the inn. A city contact can recognize their own work without knowing the player visited the orchard.

Treat an informant's claim, the physical clue, the player's deduction and a signed decision as separate events. For multiplayer, mark each fact as private, public or temporary. A private decision may affect that person's conversation while another player at the same desk hears the default response. A real shared change needs its own rule and recovery path.

Follow each piece of evidence through acquisition, inspection, delivery and reuse. A thumbprint can show a scar on the pad. It cannot show a split nail. If another witness later asks to see the signed roll, establish who handed over a copy and who kept the original. Read the return line immediately after the click. Time for a later shift, a repair or a public celebration must actually have passed before someone can report it.

## Draft the full reading path

Use one row per state and speaker. Suggested sheet columns are `scene key | quest ID | trigger | speaker | line | player reply | action | success | refusal | fact gained | next key | visible on HUD`. Keep IDs stable while cutting prose. A branch can return to the common path and still leave a recorded consequence.

- **First meeting.** Show what the person is busy doing. Give even a visitor with no prerequisites a truthful line. If the first offer carries the premise, the player may never see a random greeting.
- **Offer.** Include enough to decide whether to help. Name the destination or give a recognizable clue. A board uses the text of a posting with a credible author. If the board is a separate actor, check its portrait.
- **Decision.** Label what the player will do. State irreversible costs before asking for a signature. Let a question seek information without spending money or taking a side. Make refusal, walking away and a locked answer distinct. In standard Rivetland dialogue the generic buttons are supplied by the UI. Use custom replies only where the game supports them.
- **Active.** Give a waiting hint with landmark, direction and action, verified from the actual approach. Keep exact counts and verbs in the objective and journal even when the NPC speaks loosely. A completed observation should retain the clue. Keep hidden developments off pins, card text and completed labels until revealed.
- **Ready.** Write the recipient's response to what they can inspect. Standard dialogue shows this before the player confirms the exchange. Avoid claiming a reward has already been paid. Write a short failure response where space, money or timing can block the act.
- **After.** Show a changed greeting or consequence, next lead, finished log and later callback if appropriate. Include abandonment, retake, reconnect, return visits and arrival without the introduction. Decide what persists. Omit unused states from the implementation, keeping them visible in the review sheet if they reveal a gap.

### Original specimen for a paper review

A ferry dispatcher suspects the lamp was left empty. The player can inspect a lantern and speak to a deckhand in either order. The wick is wet. The deckhand filled it. The dispatcher now owes him an apology. This assumes a real berth with a green ramp and a visible lamp. Verify those before using the instructions.

| State | Script or interface |
|---|---|
| Dispatcher, first meeting | “Mind the rope. It’s under your heel.” |
| Offer | “Pell says he filled the stern lamp. I sent him home for leaving it dry. Would you check?” |
| Goal | Inspect the stern lamp at the green ramp. Ask Pell by the net shed. Return to the dispatcher. |
| Waiting at either stop | “The green ramp goes to the stern. Pell’s at the net shed.” |
| Inspection, use complete | The wick is wet. The glass has a crack below the rim. |
| Pell, before inspection | “Filled it to the second notch. Left room for the wick.” |
| Pell, after inspection | “A crack? Hold it to the light. I’ll get another glass.” |
| Ready, dispatcher | “Wet all the way up? Then I owe Pell half a shift.” |
| After hand-in | “I put him back on the sheet. You can tell him I said so.” |

The inspection can use a `doneLabel`. A different answer from Pell when only the inspection counter has changed needs an objective-aware branch. Ordinary quest-active greetings alone cannot distinguish those two visits. For a data-only version retain the before-inspection line for both. If the player must report a crack before Pell reacts, add an explicit reply that conveys it. Do not imply a wage transfer in the player economy unless the game actually pays one.

## Direct the passes

Public references include [Anti-slop](https://github.com/kjmagnan1s/anti-slop), [Narrative Design Skills](https://github.com/Stanestane/narrative-design-skills/blob/main/README.md) and [Game Narrative](https://github.com/myshenoy/skills-open-source/blob/main/game-narrative/SKILL.md). These are optional.

When the user names a skill, open its `SKILL.md` and any references needed for the pass. Otherwise choose the relevant rows below. Use the method in the same row if a tool is unavailable and say which pass you performed yourself. For an audit, report the defects with scene keys and evidence. For a rewrite, preserve clean lines and explain important changes.

| Optional skill names | Pass and deliverable |
|---|---|
| `game-narrative`, `design-quest-structure` | Draw a playable chain of need → action → discovery → complication → decision → changed state. Mark what the player actually performs, the price, the reward and any unsupported dependency. |
| `design-relationship-matrix`, `design-dialogue-intent` | Pair speakers. Write what each wants from the other and what they dare not ask directly. Identify the beat where a tactic or balance of power changes. Cut greetings that repeat the offer. |
| `design-information-state`, `audit-impossible-knowledge` | Walk each reveal table backwards to the earliest source. Find a valid play order that omits that source. Condition the line, supply the information earlier or let the speaker ask. |
| `design-player-choice`, `audit-choice-quality` | State what each reply means, what information supports it, who gains and what is lost. Check for a dominant answer, misleading label, hidden payment or branch with no consequence. |
| `design-foldback-branching`, `audit-narrative-state` | Map distinct outcomes onto the smallest saved facts. Rejoin at a common task while preserving a changed line, recipient, payment or route. Check every reachable combination including zero, refusal and old saves. |
| `audit-character-voice`, `audit-dialogue-subtext` | Mask names and swap lines. Mark speakers who become indistinguishable. Replace one neutral observation with something only this worker notices. Ask what the speaker is trying to avoid saying, and whether the line changes the scene. |
| `anti-slop` | Protect essential instructions, names, clues, dialect, deliberate repetitions and dry jokes. Read several consecutive speakers for identical setup, cadence and endings. Remove ceremonial greetings, generic gratitude, explanations of visible facts and one-size-fits-all moral summaries. Recheck meaning after each cut. |
| `audit-quest-variety`, `audit-setup-payoff` | Sort by verb, terrain, opponent, effort and payoff. Follow each promised object or name to its resolution. Keep repeated trips where skill, risk, purpose or knowledge changes. |
| `audit-narrative-consistency`, `audit-narrative-production-cost` | Read the integrated route for chronology, geography, relationships, naming and consequences. Price new lines, branches, bodies, art, motion, scheduling and server rules. Identify a smaller playable version if a dependency is unavailable. |

For larger casts, assign each speaker to one writer and one editor for crossings between hubs. If independent reviewers are available and authorized, give each the script, visible location and starting state without the intended joke. Split voice and brevity, knowledge and chronology, and originality and consequences. Ask them to return `scene | reachable path | problem | smallest edit | protected fact`. Keep a single owner of final text and generated outputs. With one writer, separate passes by speaker, play order, then mechanical state.

For a voice review send the old and new lines together with two accepted lines per speaker where available. Try this brief.

> Read the offer, refusal, reminder and hand-in as one person. Then read straight through to the next desk, skipping every optional reply. Flag a line another worker could say unchanged, a cut that costs us a clue or a joke, or an incident that depends on knowing the reference. Show the smallest repair and what the player now knows.

### Cut without losing directions

A draft says “Brave traveller, our livelihood hangs by a thread. Please venture down to the docks and discover the truth about the mysterious darkness.” A dispatcher could say “Third boat’s due. Check the stern lamp by the green ramp.” Keep the word “third” only if that schedule makes sense. If the speaker is ashamed of blaming Pell, leave the admission in the offer. A shorter line can be worse if it removes the reason to care.

Keep an untouched draft. Compare the changed lines as a set, including barks, player replies and board copy. Read each exchange aloud from the interruption onward. Replace stock comparisons with something the speaker saw. If “He’ll ask her Thursday” is the first mention of a marriage proposal, put the proposal back. If a cook tried waiting for the potatoes to peel themselves, a plain report about kitchen hours loses the joke. Keep the character's simplest good line even if a pattern search flags it. For copy-only work, compare the structured data and verify IDs, conditions, amounts, order and rewards stayed fixed.

## Review before implementation

Prepare a plain reading packet or an offline reader keyed by scene, with start state, current evidence, speaker, replies and visible consequences. Show a single uninterrupted path with unchosen answers hidden, a full script with conditions and alternatives, and each speaker's lines together. Keep stage directions separate. Include Back, refusal, replay and branch selection. Compare the reader against every approved row, counting reachable lines and exercised paths separately. Read all mandatory lines while skipping optional topics, then read with every question. A repeated explanation in consecutive scenes usually belongs in the first, with the second moving to a demand. Read later reactions after each possible decision, including the refusal path. Confirm every prompt has a destination and every terminal state returns control.

For a reveal that depends on optional knowledge, run the [field guide's checks](field-guide.md). For a writing-only request, mark each unsupported branch and stop at the reviewable script. For approved implementation, use [the compiler and runtime guide](workflow.md).
