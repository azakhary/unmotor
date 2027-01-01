---
name: integrating-sound
description: Create missing sound effects with ElevenLabs, review soundtrack takes and saved choices, bind authorized recordings to Rivetland actions, animation contacts, vehicles, UI, weather and streamed locations, and diagnose missing, repetitive, late or over-loud effects and regional playback transitions.
---

# Integrating sound

Start with one audible event and its owner. Record who hears it, when the sound starts and ends, its spatial anchor, the control that mutes it and a case that must stay silent. Inspect the current event path for existing feedback before adding playback.

Read [the workflow](references/workflow.md) for audio routing, voice limits, timing, streaming, mix and tests. Use the [field guide](references/field-guide.md) for worked examples and local resources.

- Work with authorized supplied recordings or an approved local library. Keep originals unchanged. For music, review and integrate available authorized material only. If a file is missing and the user has not approved creating one, identify the exact input and leave that cue silent. Keep unrelated audio working.
- **Creating a missing effect.** Ask whether the user has [ElevenLabs](https://elevenlabs.io/sound-effects) and permits spending credits before you generate anything. Describe the source, action, distance and length in each prompt. Make a few takes, trim the silence, match their loudness and let the user choose by listening. Record the prompt and plan beside each file. Without the service, offer licensed recordings. Synthesize in code only with the user's agreement, and say that is what you did.
- Separate listening, selecting, acquiring and wiring. An audition, a like or a choice of take authorizes no download, paid unlock, upload of a private reference or game change. On a stop request halt queued submissions and exports immediately. Follow the [selection checks](references/workflow.md#review-before-changing-the-game) before acting on a vote.
- Select the narrowest owner. A street sound belongs to a [streamed place](../streaming-places/SKILL.md). Follow the [weather](../weather-and-light/SKILL.md), [vehicle](../building-transport/SKILL.md) or [UI](../recreating-ui/SKILL.md) lifecycle for those features. For a shared event requiring a server change, follow [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first.
- Keep preferences, gesture unlock, suspension and teardown intact. A local sound must go away when its place unloads.
- For a readiness update, give the working route and name the places the user can review now. Separate merged code, missing files, confirmed playback and listening in play. For an individual effect report its event, channel and what you actually heard or measured.

## Common mistakes

- **An audition consumes paid exports.** Use the permitted preview or supplied copy. Check the requested session, action and allowance first. Stop at listening when the user reserves the choice.
- **The new take wins a review but the old one still plays.** Follow the exact recording through the active checkout, placed region, URL, build and browser decoder. Check other consumers before replacing shared bytes. See [regional playback](references/workflow.md#existing-region-playback).
- **A saved letter changes meaning.** Check its ordered pair and revision. Keep earlier constraints when revising one detail. Preserve both selections and their distinct areas when both were chosen.
- **A revision loses the character of the place.** [Check active inputs and compare whole takes](references/workflow.md#compare-existing-takes). Preserve defining sounds, distinguish a brief accent from a continuous lead and treat a request for less as a change in emphasis.
- **The preview sounds right but walking still sounds synthetic.** Find the caller in the frame loop. Replace the old trigger and check actual animated contacts, including jump, roll and recovery.
- **Only the second menu entrance clicks.** Compare a cold splash with a return from Characters. Check the gesture, decoded tick and actual source starts before increasing gain. See [the cold start check](references/field-guide.md#first-entrance-and-return).
- **A street or biome never goes quiet.** Isolate the recorded bed, scheduled calls and local emitters. Check day and night. Keep occasional speech and work sounds short, distant and separated by silence.
