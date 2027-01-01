# From event to listener

[Pick one playback owner](#pick-one-playback-owner) · [Review before changing the game](#review-before-changing-the-game) · [Compare existing takes](#compare-existing-takes) · [Prepare only authorized audio](#prepare-only-authorized-audio) · [Connect level and lifetime once](#connect-level-and-lifetime-once) · [Choose the binding](#choose-the-binding) · [Verify at the level changed](#verify-at-the-level-changed)

Paths here are relative to the game root. Check the current branch before using the settings below. They describe individual systems.

## Pick one playback owner

| Desired sound | Start here | Relevant input |
| --- | --- | --- |
| A button, dialog, rejection, reward | `src/ui/adventure/sounds.ts` and `src/ui/lobby/audio.ts` | accepted interaction or resolved outcome |
| An animal, weapon swing or hit | `src/creatures/clips.ts` and `src/creatures/sound.ts` | actor, origin, swing or resolved contact |
| Landing, scuff, sole contact | `src/app/ambience/steps.ts` | posed local body, grounded state, vertical velocity and surface |
| Weather, wildlife, biome | `src/app/ambience/index.ts`, `weatherClips.ts`, `places.ts` in that directory | player coordinates, weather, time, interior |
| A hammer or distant conversation | `src/app/ambience/spots.ts` and `src/places/emerald/sound.ts` | an actual world placement near the listener |
| A moving motor | `src/mount/motor.ts` or `src/transport/plane/sound.ts` | physical state, listener, visibility and distance |
| Regional playback | `src/music/regions.ts`, `src/music/score.ts`, `src/app/playerAudio.ts` | settled zone, previous zone and travel state |

Follow the call back to its consumer. An exported factory, an audio file on disk or a line in a design document is insufficient. Search for duplicate owners including generic widget feedback, predicted events and authoritative echoes. Decide whether the action is a local attempt, an actual contact or a confirmed outcome. Separate them when their meanings differ. A button click can be immediate while a reward sound waits for a successful result. Avoid playing a purchase sound twice on local prediction and replicated inventory refresh. Skip stale callbacks after a window closes or the player leaves. For shared action changes use [networking](../../spacetime-networking/SKILL.md), including its public BitCraft source check before implementation.

## Review before changing the game

For a listening request give the reviewer the permitted previews. If the user specified a signed-in browser, check the profile and account there before requesting sign-in. A separate preview window can be signed out. Keep the user's review tab intact and private references local.

Previewing can be free while exporting consumes an allowance. Never download for an audition, measurement or review page without explicit permission. Before a paid action require authority for the exact item, charge and quantity. After a timeout check existing results and usage before any retry. If asked to stop, halt pending actions. Report any completed unlocks and uncertainty about cost. For integration use authorized local exports.

For a location album, match every settlement and named landscape to its own map entry, picture and short description. Keep current pairs, earlier rounds, decisions and installation status distinct. Show ready pairs as they become available, with silent review controls, A/B playback, Both, Neither, timestamped notes and clear save status. For a local review use authorized files only. The existing `docs/soundtrack/review.js` uses remote players. Its UI and `serve.mjs` illustrate the ballot format. Reading the JSON requires no browser or network.

1. From the game root, run the [metadata check](../scripts/check-picks.mjs) for the requested location. Set `SKILL` to the installed `integrating-sound` directory. Omit the location for the whole album. Only pass `--feedback` when asked to use the local reviews.

   ```sh
   node "$SKILL/scripts/check-picks.mjs" slate
   node "$SKILL/scripts/check-picks.mjs" eastwatch --feedback
   ```

2. Read each relevant note oldest first. In `docs/soundtrack/`, earlier ordered pairs live in `prompts.json` under `history[].takes`, the current pair in `takes.json`. Match the exact pair to each `feedback.local` key, first the location ID, then `<id>-r2`, `<id>-r3` and so on. This is a per-location revision, independent of the album batch and of the ballot edit `version`. Feedback is ignored by Git. If unavailable, use the supplied export or report the gap. Never invent a missing vote from the track title or a like.
3. Carry forward what the reviewer liked, what must remain, and the specific change requested. A request for fewer layers can still require the instrument that identifies the region. A brief accent should leave space instead of dominating the whole take. Compare the opening, development and quiet sections at matched volume. Separate requested settings and reference choices from what was actually applied or heard. Summarize those decisions beside the next pair. Change only rejected or outstanding items in scope.
4. Preserve the prior pair, directions and notes before starting a fresh ballot. Wait for the save acknowledgement. A stale pair or version returns 409. Preserve the draft, reload and reconcile it with the correct pair. Test save, reload and stale-tab rejection on a disposable copy. The review server reads the round map at startup. A changed pair requires refreshing that server and the clients after edits have saved.
5. Check `selections.json` fields `take`, `uid` and `area` against the applicable decision. Both means two recordings with separate destinations. Neither and blank approve nothing. With `--feedback`, `reviewNeeded` flags differences between the latest valid vote and the album picks. Check for a later explicit substitution before changing either. Preserve the history and verify the actual destinations separately.

## Compare existing takes

Keep a row per version with the exact take, intended role, verified settings, listener notes and next change. For a requested trial check the scope and count before proceeding. Verify the actual model, custom mode, requested options such as Max Mode, vocal or instrumental setting, reference mode and influence. Check every active attachment against the permitted list, including absence of excluded or stale inputs. A local analysis file stays local. For earlier runs use the submission record. The reopened form can differ. Mark unknowns and identify text-only trials.

Compare the installed cue, exact favorite and candidate at matched volume. Separate the regional track from incidental sounds. Listen through the ending, marking when the foreground changes and where it rests. Check pulse against the actual recording. Count intervals between clear beats over several phrases, compute `60 × intervals / elapsed seconds` and flag half-time ambiguity. For instrument research check the composer's notes and credits. Separate documented families from audible impressions and measurements. A spectral peak cannot identify an exact horn or sample.

An example listening note might read “The opening fits the quiet camp. Later, low brass doubles every beat and makes the walk feel ceremonial. Keep the plucked replies and let a short brass accent decay into a long gap while the backing continues.” Check for the missing accent as well as a dominant lead. Compare audible timbre with the intended acoustic palette even when exclusions were set. Vary one or two things per comparison and leave the game unchanged until the listener approves integration.

## Prepare only authorized audio

1. Inventory each supplied file, use permission, intended take, duration, sample rate, channel count, peak, leading silence, salient contact and tail. Keep masters outside the runtime bundle. Inspect source and final delivery file separately. If a capture has no audio stream, check other authorized exports for the same action and compare visible contact times before cutting. A separately edited video can have different timing. Optional local checks with installed tools, where `clip` points to a working copy, are below.
2. For a one-shot, listen for the real contact, cut dead lead, keep natural room decay and apply a very short fade only where a cut would click. Retain a deliberate pickup when the animation provides advance notice. Mark the transient offset in seconds. Validate that stereo music or ambience has not accidentally been embedded in a supplied action take.
3. For repeated effects choose distinct takes at similar perceived level. Mono is a useful starting point for point sources. Preserve width where space is the sound. For a loop choose a stable body, exclude startup and shutdown, join at similar phase/energy, then listen for a rhythmic surge over many wraps. Recheck decoded length and seam after compression. Store loop units explicitly. An arbitrary duration of an encoded file is a poor loop endpoint.
4. Compare in context at the same settings, overlapping likely simultaneous events. Leave headroom for the loudest combination. A quiet voice should fall beneath machinery. Avoid normalizing every recording to the same peak or compensating for muted preferences by amplifying the asset.

```sh
ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate,channels,duration:format=duration -of json "$clip"
ffmpeg -hide_banner -nostdin -i "$clip" -af volumedetect -f null -
```

Use the consuming bank's format and naming. Existing steps use WAVs under `src/art/people/steps/`. The HUD resolves MP3 basenames through a Vite URL glob. Emerald keeps short MP3s beside its place module. Use a static URL import or a Vite-resolvable URL pattern like the one in that module. Verify both the emitted URL and decode in a build. Avoid hardcoded dev paths, new eager global imports of local packs and large data URIs.

## Connect level and lifetime once

Trace `src/main.ts` through `playerAudio` → `createAmbience` → `createPlaces` from `src/places/index.ts`. The similarly named function inside ambience selects environmental blends. The world graph starts on an accepted key or pointer gesture. Before that, the output getter may return undefined. Retain the getter and retry from the existing owner update. Skip playback while hidden, aborted or suspended. Use the output node's own audio context. Never connect nodes across contexts.

- `audio.output()` returns `{ ctx, master }`. Despite the property name, this node already uses **effects**. Footsteps go here. `PlaceWorld.outsideAudio()` is already routed through the ambience filter and gain. Indoor transitions move the low-pass target from 18 kHz to 620 Hz and the open gain from 1 to 0.5. A local outside sound follows that automatically.
- When an existing subsystem owns a separate final bus, follow `src/app/mix.ts`. It applies `audible`, authored level, master percent and the selected channel percent. Valid channels come from `src/storage/Preferences.ts` and include master, effects, ambience, vehicles and ui. Apply this once. A level of 0.8 at 50% master and 25% effects gives 0.1 before event gain. Alter a child gain for distance or envelope so preference updates cannot overwrite it. Music has its own remembered enable/volume in `src/storage/MusicSettings.ts` above the master path.
- Decode once per owner lifetime. Pass its signal to fetch, check HTTP status and check abort again after decode. A missing take must not block unrelated takes or gameplay. Avoid frame-by-frame retries. Use a fresh buffer source per one-shot and reuse its decoded buffer. Release connections on end. For loops, ramp gains on the audio clock, stop and disconnect when finished, and keep the voice identifying key stable.
- Release listeners, pending work, delayed shots, loops and buffers on disposal. Close only a context the owner created. On a fast visit and return, the old async completion must never attach to the new visit. Audio-only logic needs no rendering rehearsal. Any added visual feedback still follows the game's warm-up rules.

## Choose the binding

### Street and room

Use `yardSounds` as the model. Map real asset IDs to nonempty clip lists, reach in metres, and relative gain. Iterate `PlaceWorld.placements` once on entry, creating `{x,z,reach,gain,clips}` per matching placement. This list contains far-visible placements. For a small object absent from it use an existing parent placement and transform its authored offset to world coordinates, or get a point from the room owner. In stacked rooms also gate on room or floor since the spot calculation uses only XZ.

Return `spotSounds(spots, player, outsideAudio, signal)` as part of the place's live composition in `src/places/<place>/live.ts`. Check registration in `src/places/index.ts`. Share one scheduler across a neighbourhood if only one sound should play there. The first argument is a list, so creating an instance per hammer defeats its voice limit. This is an outdoor scheduler. For room-local cues apply the room's lifetime, indoor routing and occupancy instead.

The current scheduler checks every 100 ms on the audio clock. It picks the closest eligible source by normalized distance within 80% of reach, waits 0.7–2.3 seconds and starts loading during that wait. It gives a late decode about two more seconds. Failed URLs stay in its requested set for that visit. Silence after each clip lasts 3–8 seconds per scheduler and 16–39 seconds per spot. It avoids a direct repeat where alternatives exist. Camera right determines pan as the listener turns. The gain curve is `gain × max(0, 1 − (distance/reach)²)²`. At half reach this leaves 56.25% of the local gain. Emerald uses a forge at 31 m and 0.34 and chatter at 22 m and 0.14. These are comparison points. Shorten reach or reduce density before raising the entire mix.

For a lived-in street, use short, varied takes of work and conversation with space between them. Speech in the distance should be hard to make out. Stand still, sprint past and turn back. Crossing the radius should produce neither an instant hit nor a constant loop. A visible hammer strike needs an action contact. Check `src/village-fx/sound.ts` for the synchronized forge before adding a second hammer.

### Weather and moving bodies

In `src/app/ambience/`, trace `blend`, the `bedding` and `calling` tables, and the recording lookup. The file `books.ts` covers the remaining worker path. Check `weatherClips.ts` and `src/app/effects.ts` for recordings. Keep slow backgrounds separate from occasional animal calls, gusts and lightning events. Crossfade beds with changing intensity. Preserve delayed thunder after a strike. If a sharp tone persists, isolate beds, calls and place effects one at a time at the same weather and hour, indoors and out. Inspect overlapping bands and repeat periods. Fix the offending layer at its owner. Avoid adding generic synthetic animal or wind loops to hide a gap.

Check how the bytes were made. An MP3 can be a render of the rejected synthesizer. `tools/flight/sounds.mjs` now writes legacy references to a temporary directory. Keep it away from approved runtime recordings. When replacing synthetic effects, check worker registrations, generator outputs and remaining callers as well as the filenames. Keep clean recordings, timing, crossfades and indoor filtering. Do not restore the removed synthetic meadow bird, grasshopper or cricket loops. The recorded owl and crow calls have separate roles. If the listener wants to choose, offer short labeled alternatives at matching levels in the actual sequence before replacing anything.

For a weapon, match the actual skill and gesture first. In `src/creatures/hunt.ts` the local swing triggers immediately, replicated swings exclude the local player and a hit is a separate event. Check misses, one hit and nearby remote attacks. The line and spin gestures both use `whirl`. Replacing that file would affect both and other callers such as `src/transport/glide/sound.ts`. Narrow a one-skill change at its binding.

For locomotion inspect `createSteps` after posing. Track foot lift before accepting the next plant. Keep walk and run variations separate. Reset on body changes, teleports and airborne transitions. Avoid footsteps through a roll or a duplicate landing when the shoulder takes impact. Align the recorded transient to the visible contact. The current roll has impact 310 ms into the take and separate recovery timing. Remeasure if the file changes. Check forward, reverse, idle jump, drop, roll, a frame hitch, and different update rates and rigs. If onset drifts at 30 versus 120 FPS, compare contacts crossed per step and offset units before changing the clip.

For engines separate persistent operating states from discrete edges. The plane example uses `HeardPlane` in metres, seconds and RPM. `engine` crossfades idle/cruise/full and matches pitch to measured turns. `body` treats airspeed, rolling speed, braking and stall separately. `shoot` handles individual events. Startup hands over during 2.9–3.6 seconds in this particular recording. Its loop periods are sample counts divided by 48000, with loop start at 0.2 seconds and end one period later. Recalculate these for replacement assets. Three loudest voices, six shots, 50 ms parameter updates and a sleep path bound work. Check cockpit and bystander, throttle without movement, shutdown, a fast fly-by and moving out of range. Preserve server ownership of motion.

Check `src/transport/plane/fleet.ts` for actual state and shot dispatch. Use measured pulse rate and blade count for propeller pitch. Match the crank, catch and handover to the physics clock even if the listener arrives halfway through startup. During taxi, takeoff and landing separate wheel contact from airflow and RPM. Shutdown should replace the running layers as they fade. A demo rendered from the curves cannot verify these transitions in the fleet.

### UI

Trace `hudAudio` and `PlayCue` with the active bank. A cue in the type union may be absent from a partial bank. Lobby and in-game banks differ. Check the in-use inventory in `docs/lobby-audio.md` and reuse the established cue for each interaction. Preserve intentional silence on disabled actions, cancelled drags, redraws, skipped motion and stale promises. Test pointer and keyboard, one open/close per transition and one outcome per actual result. A throttle can hide a duplicate caller. For [plate variants](../../recreating-ui/references/workflow.md#3-reduce-to-an-asset-list), choose feedback by action even when the frames match. For [button motion](../../recreating-ui/references/lobby.md#make-the-buttons-land) listen through the full entrance at normal speed and check [cold entry and return](field-guide.md#first-entrance-and-return).

Use the single Music toggle and remembered slider in `src/ui/dialogs/settings/pages.ts`. Changing volume while disabled must leave music off. A zero slider can still mean enabled. Verify immediate control in both menu and world, then reload with the same local settings. A music-only mute should leave the motor audible. Resetting Graphics must preserve that mute. Resetting Sound restores its displayed defaults, including Music on at 100%.

### Existing region playback

Use the [replacement check](field-guide.md#when-a-region-plays-the-wrong-recording) before changing files. Trace `withDepths(musicMap(biomes, skyline))` from `src/main.ts`. `src/dungeon/sound.ts` handles dungeon coordinates first. Outside, the Goon City wall polygon overrides ordinary zones, then landmark circles precede towns, then the lake shore and biome or geographic fallback. Open ocean can be silent. Inspect actual skyline anchors and the latest placed gates, entrances and work areas. A marker-centre check can pass while the street just inside the gate plays the wrong theme.

Check entry and wider exit in both directions. The wall has a 1.6 m exit margin. Ordinary changes sample about every 0.2 seconds and require 1.5 seconds of stability. Jumps over 120 m and wall crossings can switch on the next sample. Riding the trike keeps the regional music and adds vehicle sounds. Older documentation describing a mount song is superseded.

`score` holds two decks and resumes saved positions. It keeps the outgoing performance until an available incoming one starts, frees silent decks on rapid changes and fades during travel. Ordinary completed performances rest 24–50 seconds and errors back off for 15 seconds. Keep full recordings lazy. Test A → B → C, direction reversal, travel, hide/resume and leaving during load. Use the fake players in `tests/score.test.ts` for late callbacks, pauses and errors.

## Verify at the level changed

Choose the relevant tests from the game root. These cover spot scheduling, step contacts, region changes, deck state and preferences.

```sh
node --experimental-strip-types --test tests/slate-sound.test.ts tests/steps.test.ts
node --experimental-strip-types --test tests/music.test.ts tests/score.test.ts tests/preferences.test.ts
node --experimental-strip-types --test tests/ambience.test.ts tests/lobby.test.ts tests/lobby-motion.test.ts
npm run places:check
```

A deterministic fake audio clock and camera are useful for no early load, voice counts, pan sign, rest, stop and cleanup. See `tests/slate-sound.test.ts`. Also check that the final filenames and bytes reach the intended build via [local development](../../working-locally/SKILL.md) if imports changed. For an authorized listening pass hold system settings fixed, use in-game controls to isolate the bus, restore them afterwards and listen to the real action with other layers present. Include entry from silence, restart, repeated use, crossing indoors, tab suspension, mute, unload and revisit as relevant. Record any unverified audio quality, timing, device or network conditions separately.
