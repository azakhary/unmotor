# Solve timing and mix problems with recorded effects

[When a region plays the wrong recording](#when-a-region-plays-the-wrong-recording) · [First entrance and return](#first-entrance-and-return) · [Read a recording before changing the controller](#read-a-recording-before-changing-the-controller) · [Fourteen movement takes, one event per contact](#fourteen-movement-takes-one-event-per-contact) · [A quiet forge that stays on the correct side](#a-quiet-forge-that-stays-on-the-correct-side) · [Diagnose a wind loop that disappears during a storm](#diagnose-a-wind-loop-that-disappears-during-a-storm) · [Helicopter idle that survives the handover](#helicopter-idle-that-survives-the-handover)

Use only authorized supplied recordings or an approved local library. Keep originals intact. This guide ships no audio. Re-measure the examples after a change of take, speed or encoding.

## When a region plays the wrong recording

1. **Confirm the decision.** Follow the [review workflow](workflow.md#review-before-changing-the-game). The [metadata check](../scripts/check-picks.mjs) checks distinct destination labels and reports picks and file presence. With `--feedback` it checks ordered pairs and reports each vote and version without printing notes or recording IDs. Exit 1 indicates inconsistent metadata, exit 2 a usage or input error. Read the output even after exit 0. Investigate missing files, absent ballots and any `reviewNeeded` flag. A later explicit replacement can explain a difference from a ballot.
2. **Map all consumers.** Search both the cue and old basename in `src/`, `tools/`, `tests/` and `docs/soundtrack/`. In Slate, the town uses `slate-a` and the mine uses `slate-b` around the actual `emerald.works` hoist. The previous town recording also served boss rooms. Those keep it as `stone-by-stone` in `src/dungeon/sound.ts`. Preserve that independent path. For a complete substitution, remove obsolete routing and fallback for the target. Keep unrelated recordings and review history.
3. **Check the installed source.** The normal URL map in `src/app/playerAudio.ts` keys on MP3 basename. Match the authorized export to the selected ID using its provenance, since both takes can share a title. For a new empty slot, `node tools/music.mjs <approved-id> <local-export.mp3>` verifies selection metadata, codec, full decode and duplicate bytes. It trusts the supplied file-to-ID association and refuses existing targets. For a replacement preserve the master and update the intended runtime copy and selection together.
4. **Check the handoff.** Before moving checkouts, use `git ls-files -- <runtime-path>` and `git check-ignore -v -- <runtime-path>` on each required file, including companion data. Confirm the destination or release source contains the permitted files. An ignored local override can vanish on transfer. Verify the built asset list includes the replacement and excludes the retired fallback.
5. **Check the actual player.** Verify the page origin, serving checkout and emitted URL for the active cue. If the served module still lists the old files, check the running server's asset discovery and [refresh the relevant process](../../working-locally/SKILL.md) if needed. Reload the intended page once it serves the new mapping.

The Music line in the debug overlay reports the requested cue. `waiting for first input` precedes world audio, `muted` means the music level is zero, `quiet` means no desired cue and `awaiting import` means no corresponding URL. `waiting` can cover a rest, pending start, playback block or failure backoff. Check context state, network response, actual decode, playback progress and output gain through the completed fade. Even a playing deck may have a muted master.

**Route test.** Probe both sides of each gate, the camp, hoist, bench, chest and a boss room. Check the first lookup and a return with the prior cue. The current Slate radius comes from `settlementRadius` in `src/game/landmarks.ts` (110 m), and the hoist radius is 46 m. Use current placements in `tests/score.test.ts` and the actual skyline after a rebuild. Recheck moved landmarks before extending a radius into a neighbouring area.

**Dedicated wall loop.** Goon City uses the tracked pair `src/art/music/heel-to-toe.ogg` and `src/art/music/heel-to-toe.bin` outside the MP3 list. `src/music/goon-wall.json` marks the real rampart. Keep the existing pair for ordinary routing work. The staging tool also rewrites the wall and requires private inputs. Avoid running it as an installation or diagnostic step. When changing the loop, verify the authorized recording and spectrum came from the same take. In `src/music/goon.ts` the byte count must be divisible by 36 and the resulting frame count must match decoded seconds × 60 within two frames. A different take of equal length can still pass this check.

Enter from outside the wall and arrive directly inside. Check a gapless wrap, moving `goonMusic.time`, changing bands on audible passages and quiet lights on mute. The lighting clock follows the deck position with output latency compensation. It must continue between throttled motor updates. Exit, reverse quickly, suspend and resume. The loop should fade and resume its position without a second copy or an old song taking over. File presence and a route test alone cannot verify that.

## First entrance and return

An unlocked return from Characters can conceal a silent first entrance. Trace `src/entry.ts` → `src/ui/UiLayer.ts` (`attachLobby`) → `src/ui/adventure/sounds.ts` and the wait in `src/lobby/index.ts`. Log the timing of the first trusted press, listener registration, context state, decode, menu motion and actual buffer starts. A splash click can predate the audio listener. Reproduce that order before blaming autoplay.

- Use a fresh test profile with normal browser policy for cold playback checks. Keep the user's signed-in profile intact. Try a press during loading and a separate run with no input. The lobby starts decoding while scenery loads. The in-world HUD waits for input. If the lobby context remains suspended, the UI gain is positive and motion is enabled, hold the existing canvas splash at `waitForInput` before advancing the animation. Capture the pointer or eligible key, resume on the gesture and continue. A repeated or composing key must not advance the prompt. Avoid an extra gate when already running, muted or using reduced motion.
- In `src/ui/lobby/Transitions.ts` and `Plate.ts` each visible entering plate crossing progress 0.46 emits `land` once. Compare the four-button layout on first entrance and return. Both should give four subtle hover ticks. Single-button states need only their visible count. Reduced motion skips the drops and ticks. Leaving, redrawing or resizing must add none.
- Use the same recording, rate and level as hover. Keep `land` distinct through scheduling. Hover throttles at 85 ms, while two landings crossed in one frame schedule at least 43 ms apart. Pending lobby requests are keyed by cue and expire after 150 ms. A late decode can collapse several pending landings. Check readiness at the first drop instead of replaying stale clicks or stacking a metallic hit.

## Read a recording before changing the controller

Set `SKILL` to the installed `integrating-sound` directory. The [effect inspector](../scripts/inspect-sfx.py) runs locally with Python 3's standard library. It reads uncompressed PCM16 WAVs, up to 12 million interleaved samples each. It prints one JSON object per input, numbered in argument order. For other formats, measure a decoded PCM16 working copy made from the supplied effect. A conversion that clips or adds padding can change the diagnosis. Check the actual browser decode too.

```sh
python3 "$SKILL/scripts/inspect-sfx.py" walk-a.wav walk-b.wav --threshold -40
python3 "$SKILL/scripts/inspect-sfx.py" rotor-decoded.wav --loop 0.2 5 0.2
```

The second command uses **start, period, guard**, all in seconds. Its cut runs from 0.2 to 5.2 seconds. It needs at least 5.4 seconds of decoded audio. At 48 kHz those boundaries are frames 9,600 and 249,600, with 9,600 guard frames. The loop end is exclusive. Do not enter 5.2 as the period.

| Output per channel | Interpretation |
| --- | --- |
| `onsetMs` | First sample at or above the absolute threshold. Compare −40 and −30 dBFS if room noise triggers it too soon. Null means there was no crossing. Listen or inspect the waveform for the meaningful contact. |
| `peakDbfs`, `rmsDbfs`, `railSamples` | Sample peak, whole-file RMS and count at either PCM rail. Long silence lowers RMS. Rail hits justify inspection for flattening. These figures cannot establish perceived loudness or intersample peaks. |
| `beforeErrorDbfs`, `afterErrorDbfs` | RMS of the differences between corresponding guard intervals around start and end. Null means exact digital agreement. A more negative value means less error. Lossy coding can introduce small differences even with a valid master. |
| `wrapStepDbfs` | Size of the single sample change across the wrap. A steep but continuous transient can produce a large value. Compare against ordinary adjacent samples and audition at several rates. |

A zero crossing at both ends does not guarantee a convincing loop. A perfectly periodic guard can still carry a swell that attracts attention on every repeat. Inspect the source alone, then the ramp, then its repeated operating state in the actual mix. Keep browser and system volume unchanged.

## Fourteen movement takes, one event per contact

In `src/main.ts` follow `ambience.motion` to the local mover after posing. Riding and swimming pass no body. Remove any parallel distance-driven trigger. Exercise both rigs at 30 and 120 updates per second, including reverse travel, armed and standing jumps and running rolls. Render a brief listening comparison from those emitted events if needed, then verify the same WAVs reach the runtime bank.

Map the supplied takes and verify offsets in `src/app/ambience/steps.ts`. The motion callback in `src/app/ambience/index.ts` sends these to the effects output. Surface state affects the step level. It does not select another set of recordings here.

| Event | Gate | Playback detail from the current example |
| --- | --- | --- |
| Walk or run | Lift exceeds 0.10 m, then drops below 0.01 m while grounded. Clear the latch before testing speed. Ignore speeds below 0.3 m/s. | Four walk and six run takes, with separate last-take exclusions. At 3.4 m/s switch to run. Start 12 ms into the recording. Pan each foot by ±0.06, vary rate from 0.98 to 1.02. |
| Push-off | Grounded → airborne with positive vertical velocity | Start 20 ms into the take. Clear the swing latches. |
| Landing | Arm on push-off or descent faster than 3.5 m/s. Wait for visible contact after the collider lands. | One landing with 22 ms skipped. For a direct roll, use the quieter roll-entry branch and consume the pending landing there. |
| Roll and recovery | Once on roll entry, then once at clip time ≥0.41 s | Start the roll at the current clip time. Its shoulder transient is at 0.31 s. Start the recovery scuff at `clipTime − 0.41`, with its attack 70 ms into the take. |

**Work the late-frame case.** The first update past the recovery threshold arrives at 0.443 s. Start the scuff 0.033 s in. The remaining 0.037 s to attack puts the sound at 0.480 s, when the boots return. A fixed delay from that update would land at 0.513 s. For a new take, compute the trigger as desired contact minus the measured attack at the chosen playback rate. Convert elapsed animation seconds to buffer seconds if the clip and audio rates differ. Skip a wholly expired take.

A short test vector for adapting `tests/steps.test.ts` follows. Drive `createSteps` with a logging callback, keep the same body identity and vary the left sole while the right stays planted.

```text
grounded, speed 2.45, free 0.000 → 0.110 → 0.035 → 0.009 → 0.002 → 0.008
expected  one left walk, on 0.009
repeat with speed 4.2
expected  one left run
arm at 0.110, move body 4 m between updates, then report 0.002
expected  no catch-up impact
pass undefined while mounted, then resume with both feet down
expected  no retained swing
```

Do not confuse repeat variation with guaranteed alternation between legs. Test both independently. Log event time, foot, lift, pose state, selected take and sample offset before decoding. A correct event log paired with silence points to delivery, gain or audio context state.

## A quiet forge that stays on the correct side

Follow `src/places/emerald/live.ts` → `yardSounds` → `spotSounds`. The repeatable fixture in `tests/slate-sound.test.ts` places a mock forge at X 100 and a mess at X 180 on Z 0. It fixes the random source to 0.5 and the fake decode duration to three seconds.

1. At time 0, X 0, expect no requests. At time 1, X 95, expect one forge request and no start. With reach 31 m, the scheduler's initial radius is 24.8 m. The deterministic delay is 1.5 s.
2. At time 3, still X 95, expect one source. A source 5 m to the right gives pan +0.78 and local gain about 0.323 before subsequent routing. Turn the camera by π at 3.5 s and check that pan changes sign while the same source plays.
3. Walk to X 180 at 4 s. Gain targets zero. End the first source. At 8 s the neighbourhood is still resting. At 13 s the original forge remains on its longer personal cooldown. Choose the mess at 14 s, hear it at 16 s, then dispose. Check that disposal stops the source.

This fixture verifies scheduling, selection, gain, pan and teardown using a stub context. It reads local files but fakes the decoder. A real playback check still needs an unlocked context, a production-resolved URL, an outdoor-to-indoor crossing and departure before a slow request completes. An effect heard from a room above needs floor or room gating. The outdoor scheduler knows only X and Z.

## Diagnose a wind loop that disappears during a storm

In one test a combined blizzard and rainstorm requested six continuous layers. The quieter wind disappeared because `lay` in `src/app/ambience/index.ts` keeps up to five. Trace `blend` in `places.ts` to each bed's requested value. Below 0.02 the goal is zero. Otherwise rank by request times authored volume, with earlier rows winning ties. A sixth-ranked bed can stay unheard even with a healthy audio context. A previously audible source can occupy a slot for over 7.2 seconds while fading to silence. Occasional calls have their own two-voice limit.

Try rain and blizzard separately, hold each past the fade, then combine them. Check `weatherClips.ts` for the requested recording group and actual clip name if an eligible layer stays missing. Listen to each isolated loop for accidental birds, chirps or thunder before blending. A stray call baked into a drizzle take repeats at the same point every cycle even with all live calls disabled.

## Helicopter idle that survives the handover

Audition the idle chuff in the full startup sequence before adjusting it. The helicopter has five loops.

- `src/flight/travel/sound.ts` uses periods of 5 s for engine and rotor, 8 s for crawl, 6 s for swish and 9 s for wind, each with 0.2 s wrapping context at both ends. Compare the guard errors on the original supplied master and decoded deliverable. Do not include the two guards in the period.
- The fast-loop share is smoothstep over pace 0.32–0.58. At 0.45 the share is 0.5. Hold those three points while listening for double pulses, a level dip or an implausible pitch jump. Compare the audible engine rate against the moving machine through startup and shutdown. Align both representations to the same state variable.
- At 40 m the distance function gives `0.75² / 2.4 ≈ 0.234` before subsequent gain. At 160 m it reaches zero. A correct fade while motion is frozen followed by a jump on fly-by suggests voice reassignment. Watch the three loop voices and five one-shot slots, then leave range and check the six-second rest path.
- A muffled vehicle and a loud UI can both be operating correctly. Check the vehicle slider, master and the authored event gain before editing a sample. A gain change on the master affects unrelated sounds.

Run only the fixtures matching the change, from the game root.

```sh
node --experimental-strip-types --test tests/steps.test.ts
node --experimental-strip-types --test tests/slate-sound.test.ts tests/ambience.test.ts
```

For delivery, distinguish recorded event timing, successful file decoding, modeled attenuation and a human listening judgment. A fixture covers only the stages it actually exercises.
