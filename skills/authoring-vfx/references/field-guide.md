# From reference reel to playable effect

Use the [artist assignment](../assets/artist-brief.md) for the Claude agent. Supply the original clip alongside the written brief. [Generating references](../../generating-references/references/field-guide.md) describes the shot construction and how to build a numbered board. For code owners, project format and rehearsals use the [workflow](workflow.md) and [mesh and material recipes](bell-and-sword.md).

## Knock, the iron bell

This is the combat stun. The cemetery bell is a different asset. The successful work had four distinct handoffs.

1. **Direction.** The first series of lookalike gold effects was rejected in review. A dedicated Throw and Knock director studied separate references for falling mass, a brief black silhouette against a bright field, ground fracture and sound pulses separated by silence. The director made a five-second Muse 2 study with the game's own swordsman and dummy. For a second take the director widened the opening and fed back two good moments of the first study plus a crack reference. See `docs/character-fx/skills/throw-and-knock.md` and `docs/character-fx/skills/prompts/take-3/knock-2.txt` in the game. The actual video is outside the repository.
2. **Assignment after selection.** The coordinator gave the Claude Knock builder the selected second video from that round, its faster playback cut, the written design, a staging interface and a motion contact. The original was 1280×720, 24 fps, 120 frames. The speed preview preserved the opening through 0.9 s, compressed 0.9–4.2 s by 2.2× and left the tail at normal speed. That edit was for judging rhythm. The builder instead aligned the original to game time with the [20-point Knock map](../assets/knock.json) and shared it immediately with the separate motion artist, who owned the body bake. The coordinator handled shared cast, screen, lab and combat integration.
3. **Reconstruction.** The builder extracted every picture and read groups at full size, including frames 14–17, 18/20/22/24, 27/33/37/43, 50/58/72/78, 82/86/91/96 and 100/104/112/119. Consecutive pictures around landing reveal the flash length. Sparse pictures later reveal decay. The builder fitted a temporary projection, compared the original and implementation in motion, and checked bright and dark terrain separately. The apparent rim measured roughly 3 m across and the bell 4.1 m high in the study. Actual size depends on target and gap.
4. **Making it editable.** The initial prototype used custom game rendering. A separate Claude migration artist later moved the look into NixieFX after the runtime gained the needed controls. The current starting point is `vfx/particle-data/effects/skill-bell.json`, with `src/vfx/skills/bell/index.ts` driving it. A historical comparison matched 180 of 214 pictures exactly, with at most 77 differing pixels in any picture. Converting fixed shader values into editable parameters explained most of the rounding differences. A few pixels still differed when those constants were restored. This compared two implementations of the same effect. It says nothing about pixel identity to a generated movie.

### Reuse the clock, then replace it with your own measurements

Run from this skill's root. The [alignment helper](../scripts/align.py) uses only Python 3. It linearly interpolates each interval, rounds to the closest frame, and prints the sampled timestamp so the rounding is visible.

```sh
python3 scripts/align.py assets/knock.json 0,.46,.5,.54,.59,1.42,2.5 --fps 24
python3 scripts/align.py assets/knock.json anchors --fps 24 --sheet
```

With a real clip, replace `--fps 24` with `--frames board/frames.csv` from the [board tool](../../generating-references/scripts/board.py). This mode uses presentation times and checks that the clip reaches the final anchor. The constant-rate option cannot check the source length. The CSV shows the exact requested instants. For lab sheets, `--sheet` advances each request to the first available 60 Hz step at or after it and merges duplicate ticks. Each map row is **[source second, game second]**. Both columns must increase, start the game clock at zero, include contact and stop at the show length. An unrelated take needs its own map.

| Game seconds | Reference frame, zero based | What to inspect |
|---|---:|---|
| 0 | 3 | Opening stance after removing lead-in |
| 0.46 | 14 | Descending rim and space above the object |
| 0.50 | 16 | Chop, silhouette and floor contact together |
| 0.54 | 18 | First rebound, debris close to the ground |
| 0.59 | 20 | First expanding pulse |
| 1.42 | 66 | Break starts at crown |
| 2.50 | 119 | End of stun |

The opening uses 13 source-frame intervals for half a game second. From contact to the start of the break, 50 intervals fit into 0.92 s. Uniform 2× playback would shift the chop. For a 60 Hz review film, render game sample `i / 60`, invert the appropriate adjacent pair of anchors and take the closest original picture. The historical film used 150 frames, each side 960×540. Compare the endpoint separately. A repeated source picture can be correct when the clocks differ.

### Recover framing before judging size

On a static first frame mark both boots, head, dummy base, horizon and the extremes of the ground circle. Measure the hero's pixel height. On the bell study a faint floor grid survived. A practical fit is to subtract a broad blur from a fine one on the ground only, find the grid directions, project a known plane and circle through trial cameras, and score normalized grid correlation plus ellipse-edge error. Sweep azimuth coarsely, then refine elevation, distance, target, focal length and image offset together. Overlay several grid lines and check both near and far feet before accepting the result. When the horizon is absent or the generated grid drifts, record a plausible range and use relative scale.

The builder reported approximately 62° around, 7.9° above, 3.9 m away and 70.4° field of view. Grid correlation was about 0.78. These values describe the study harness. The lab camera in `tools/vfx/studio.ts` starts at 33°. The three-number view argument controls orbit and distance only. Match the projection in a disposable harness for strict reference comparison. Use the stock lab for readability in the actual game.

### Separate impact, rebound and status

Use the contact-relative clock in `src/vfx/skills/bell/beats.ts`. At game 0.50 s, age is zero. The 0.17 s descent accelerates. The flash faces the camera **behind** the bell on the eye-to-bell ray. A flash in front hides the silhouette at the only moment that sells the impact. Pin the pivot to the rim, rotate the body, then translate by `pivot − rotatedPivot`. Let the pivot travel around the rim as the tilt reverses. The clapper lags. A centre pivot would pull the lip through the floor.

The requested two strong sways developed into three wave departures at ages 0.09, 0.64 and 1.00 s, the last a smaller echo. Break the crown before the rim from ages 0.92 to 1.26 s. The mark over the head can keep following the target until age 2 even after the bell is stationary. On a miss the fallback point lies two metres ahead, with no dazed sign. Check three different ends here. The gesture frees the player at 0.95 s and lasts 1.5 s, while the show runs 2.5 s. Truncating the show to the body clip erases the status cue.

## Make the comparison film

For a new effect, hand Claude the original selected file and the frame board together. Have Claude return the source and game contact, visible materials and layer order, and any camera mismatch. Keep the speed cut separate. If a recording contains several attacks, preserve the sequence for the final review. Use the one-action helper below for individual diagnosis, then check the uninterrupted combo and transitions in play.

From the game root, set `SKILL` to this skill directory and `WORK` to a private folder outside the checkout. The example assumes the original approved Knock clip at `$WORK/knock.mp4`. For other takes substitute the actual clip, a new map in the [same format](../assets/knock.json) and the fitted camera. Use the action ID as `move`. Each side should have the source aspect ratio. The [review helper](../scripts/review.mjs) needs Node 22.18+, the game’s installed packages, Python 3, FFmpeg with libx264 and the same browser support as the lab. The [board tool](../../generating-references/scripts/board.py) also uses ffprobe.

```sh
python3 "$SKILL/../generating-references/scripts/board.py" "$WORK/knock.mp4" "$WORK/board"
node --experimental-strip-types "$SKILL/scripts/review.mjs" --map "$SKILL/assets/knock.json" \
  --frames "$WORK/board/frames.csv" --view 208:12:6.4:1.3:.8 --light Shore \
  --size 640x360 --out "$WORK/knock-pair.mp4" --check
```

Remove `--check` to render when a browser run is appropriate. The check validates the map against this checkout’s gesture contact and checks the indexed character models without starting the lab. The helper includes the [comparison adapter](workflow.md#proof) for character files. For `impact` use the `cut` clock, for `impactHeavy` use `chop`. A continuous action such as `sprint` can use zero as the contact anchor. Confirm the take by eye too. A different movie of the same duration can pass these checks.

The renderer uses `tools/vfx/compare/side.mjs` for a single continuous seeded take from the checkout’s saved `vfx/` and bindings. Unsaved lab drafts and a separate `VFX_PROJECT` do not appear here. Independent sheet stills can reroll the particles on every frame. The film labels the result on the left with game seconds and the reference on the right with the matching zero-based frame number. It runs once at 1×, without sound. Keep the original at native speed for inspection, since compression may skip source pictures. Review a slowed copy after watching at game speed.

The example view is the standard Knock test view for judging readability. It is **not camera matched**. The first three numbers are orbit, elevation and distance, followed by target height and forward offset. Fit them to the source landmarks before judging size. For a different lens or moving camera, adapt the camera in an isolated comparison harness or label the mismatch. Check the result actually shows the requested action and the correct installed version. The film does not test damage, network timing or game frame rate.

## Wide Swing, the golden sword

The earlier Wide Swing used paper and a blue line. For its replacement Claude studied a fresh set of references, generated a new take and built the gold ring from that video. The new choice applies to Wide Swing alone.

- A six-example board separated short tilted contact, full spin, oversized burst, trail breakup, ground rings and ordinary strike. The selection combined the **full circle, large sweep with rolling dust and thin floor rings**. A clean lower-arc crop replaced an attempted icon removal that left a smear.
- Muse 2 received the game's four-dummy opening, broad crescent, brightest sweep and ground rings in that order. The first result supplied the desired colour and material. Capture the corrections with the approval. The study turned twice, tipped nearly upright at 1.2–1.5 s, made boxy dust and finished facing the camera. The intended result was flatter and faster. Use the current game clip for facing. A full circle of light can accompany a level cut.
- The artist checked weapon motion against the sword socket. The original whirl dipped low then went overhead. The level `lineCut` was suitable. Compare the actual grip and tip, since the wrist alone misses blade roll. The current effect tracks those two points for blade light, keeps the major ring on its own near-level plane and lays its ground geometry on sampled terrain once the swing starts.
- The first implementation accidentally replaced the area skill Clear the Room. The correction restored its storm and put gold on **Wide Swing, skill 2, move `line`, effect `skill-sunwheel`**. Old design notes, old effect files and a key alone are ambiguous. Inspect `src/vfx/skills/index.ts`, `src/vfx/skills/sunwheel/index.ts`, `src/player/gestures.ts` and the actual loadout. Check both skills after wiring. An area-shaped picture alone does not change damage. Refer separately to [combat](../../combat-and-progression/SKILL.md) and [networking](../../spacetime-networking/SKILL.md) if gameplay is in scope.

The comparison used these paired seconds. Use these pairs for matching the look. Read exact contact from the gesture clock.

| Original | 0.50 | 0.58 | 0.67 | 1.00 | 1.42 | 1.62 |
|---|---:|---:|---:|---:|---:|---:|
| Game | 0.34 | 0.38 | 0.46 | 0.60 | 0.88 | 1.02 |

The game hit sits **between** the first two samples at 0.36 s. Inspect the 60 Hz steps bracketing it too. These six pairs describe comparison views, not measured anchors for a complete movie. Aim for a fine outer white line around a wide yellow body, a bright inner front, warm torn ends and two lower, thinner floor rings. On a dark background, check the width of the white clipped core. In daylight check that the coloured band still carries the arc. For each angle measure the proportion of screen covered, the inner and outer radius along an unobstructed ray, and the time when the last connected arc breaks. A thin ellipse from behind at low elevation is correct for a horizontal circle. An ellipse that becomes a standing hoop during rotation indicates an anchor problem.

### Reproduce the checks

From the game root, with the lab's browser prerequisites available, these commands produce sampling sheets. The first uses the historic sword review framing. The second checks gameplay readability at the bell's decisive moments.

```sh
node --experimental-strip-types tools/vfx/sheet.mjs --action line --times .35,.366667,.383334,.466667,.6,.883334,1.033334,1.183334,1.6 --view 200:24:8.5 --light Studio --size 640x360 --frames --out output/sunwheel-review.jpg
node --experimental-strip-types tools/vfx/sheet.mjs --action bell --times .466667,.5,.55,.6,.85,1.15,1.433334,1.766667,2.3 --view Behind --light Shore,Night --size 640x360 --out output/knock-review.jpg
```

Use `--miss` separately. Inspect the Wide camera for ring closure and play at 1× for rhythm. A lab compilation on first preview deserves attribution to the actual linked program. Confirm rehearsal in the game by measuring loading time and program count before and after, then watching a previously unused cast in a real fight. The original gold session observed no new programs in the offline fight after correction. It did not verify several authoritative online hits. A manually injected flash proves only that the visual can play.
