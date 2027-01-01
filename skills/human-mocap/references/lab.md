# Character Lab temporal capture and playback

Use this route when the performer needs detailed hands, a pose-to-pose recording, a seated hold, mood changes or a custom body clip. Read `docs/characters/editor.md` for the current lab and `docs/characters/export.md` for the baked character. The game’s existing locomotion and combat library has a [different build path](workflow.md).

Confirm the requested source and host before using the local wrapper. For authorized local work check occupancy with `python3 tools/characters/queue.py` first. Put jobs over 20 seconds or two threads behind `python3 tools/characters/queue.py heavy <command>` and browser captures behind its `browser` queue. Share these limits across workers and avoid nesting a second queue around an already queued command. Avoid running the same comparison from several jobs. Keep full solves outside the game assets.

## Recover a temporal sequence

1. Use [donor preparation](capture.md) and [the field guide](field-guide.md). For new final clips preserve the chosen A and B pictures, pose order, framing and garment details. Describe the intended motion directly. Make the connecting film with the requested provider, then capture it. Keep hand-keyed and text-to-motion probes in scratch. For existing approved footage use the film directly. Take one transition through playback on the intended body before making a collection.
2. Isolate a GEM-X environment including Native77 body and motion configuration, compatible checkpoints, motion statistics and SOMA. Inspect `tools/characters/motion/capture.py` as a recipe. It expects external directories, loads `config/native77.yaml` and hardcodes device choices. In an authorized working copy parameterize those paths and the backend. The original local wrapper built body conditions on MPS and ran the temporal predictor, postprocess and SOMA adapter on CPU. A requested RunPod solve needs the wrapper adapted to the host, with tensors converted to CPU for NumPy export. Confirm the actual device and checkpoint for each pass. Environment and weights are separate from this skill.
3. Use `normalize_video`, `VideoFrames` and `build_body_conditions` for one continuous performer. The historical static shot used a detector every third frame with the previous box in between. A fast jump, entrance or camera move can leave this box. Verify tracked feet, head and wrists and increase detection frequency when needed. Set the static-camera assumption only for genuinely fixed shots. Check sequence rate and count. The downstream lab builder assumes **30 fps**. Convert or resample with explicit timestamps if needed.
4. `load_predictor` reads the motion checkpoint, config and statistics. `run_motion` predicts a sequence. `postprocess_motion_result` adds the contact solve. Save raw and corrected streams. Evaluate `pred_soma_params_global` through `SomaFixedGs1BodyAdapter`, keeping a T pose computed with frame-zero identity and scale only. Exclude the adapter’s extra root when extracting transforms and names. Validate joint alignment by projecting a few labelled frames.
5. Archive trusted predictions beside the named take and export compressed arrays. The wrapper will reuse an existing same-name PT even after replacing the MP4. Use versioned stems or isolate old results and verify hashes. Only load prediction files created in your controlled environment. If raw predictions are missing, disclose that independent jump height has been lost.

| Array | Purpose |
|---|---|
| `names`, `place`, `turn` | Public SOMA labels, corrected world positions and 3×3 rotation matrices per frame |
| `raw` | Original joint positions before floor correction, used for real vertical excursion |
| `t_place`, `t_turn` | Matched static reference for scale and removing bind orientation |
| `contact`, `picture` | Sigmoid static confidences and 2D Native77 observations for diagnosis |

Staging the NPZ under `output/character-lab/mocap/<id>.npz` allows retargeting without repeating capture. Preserve the raw take and all prior approved clips. Do not distribute private source material.

## Fit the skeleton

`tools/characters/motion/skeleton.py` reads `output/body-lab/pack-base/rig.json`. Verify that this generated rig belongs to the destination. It supplies the non-twist joint list, parents, rest positions, tips and limits. See [shaping bodies](../../shaping-bodies/SKILL.md) for body preparation. Use metres, XYZW unit quaternions and +Y up.

- `retarget.py::Capture` selects the requested interval in seconds. Compute `R(t) × R_Tᵀ`. Estimate heading from pelvis forward over the first six frames or a marked facing moment. Remove that yaw once from all positions and orientations. This preserves a later twirl. Scale positions by target/source rest thigh-plus-shin length and remove the initial pelvis XZ.
- `pairs` splits torso rotation over five spine links, interpolates the two neck turns and maps shoulder and toe landmarks. For each arm and finger form an orthonormal basis from axis along the bone and a projected hinge axis. Apply the correction from target rest basis to solver T basis. Mapping directions alone loses roll. Transfer thumb movement relative to its hand and conjugate through the hand correction. Check elbow and knuckle flexion on both sides.
- Convert world to local after all mappings. Leave unmapped local joints at identity. `build.py` uses sign-aligned normalized Gaussian filtering at σ 1.0 frames for body, 1.2 hands, 1.6 digits multiplied by `calm`. Smooth the pelvis separately. Optional `chin` and `back` adjustments are split across neck/head or spine. Retain a neutral comparison first.

## Fit supports and time

For standing, `ground` compares heel and ball minima and adjusts pelvis height. For `air=True` retain raw pelvis Y changes, estimating floor only from support frames. A fully postprocessed sequence can flatten a jump. For stationary poses `balance` gently tilts excess forward lean about the feet using a weighted trunk and calf estimate with a 2° allowance. Avoid this pass on a deliberate moving lean, jump or seated pose.

`stances` detects at least four consecutive frames below the eighth height percentile plus 5 cm, moving slower than 0.22 m/s and within 4.5 cm of their mean. `plant` sets a median ball anchor with a corresponding heel pivot, allows heel roll and smooths corrections between supports. Retain measured heel elevation for high shoes. Keep both heel and ball above ground. Lower the pelvis if a target exceeds safe reach, then use `legs` to solve against the adjusted targets.

| Motion | Procedure |
|---|---|
| Walk or catwalk | Estimate path from horizontal root delta, rotate to +Z, find the best repeated pose and velocity in the useful window. Example walk uses 1.2–4.4 s of source and a 0.8–1.5 s stride search. Save forward travel per cycle, close the seam, plant across three copies and retain the centre. Subtract linear travel only after locking. |
| Idle with a natural repeat | `best_loop` compares world forward and up, velocity and pelvis height. `close_loop` distributes the mismatch to both ends. Check the final-to-first velocity, including fingers and face. |
| Reversible pose study | `loop="back"` eases into each endpoint over about 0.5 s and rests about 0.35 s. Use only where reversing the action makes physical sense. |
| Sit or kneel | `floor` selects `settle` for seat, feet and marked hand intervals. With `camera=True` it can estimate tilt from support geometry. Use `stay=True` for a held last pose. Check seat height and hand slide from the side. |
| Thick clothes | `away` requests hand clearance in front of the chest. Check the full hold with the actual garment. A fur wrap hid both hands almost throughout. Its `away=0.29` is specific to that outfit. Check bare hands too and preserve other contacts such as touching glasses or resting on a hip. |

Map `mood` changes from original seconds through trimming or reverse travel to clip-local times. Facial weights here are authored cues. Mark the card’s `moment` where the action reads best.

## Build and review

Add a matching record to `CLIPS` in `tools/characters/motion/build.py`. For an existing walk input, build the named clip and reuse a running lab or start it with the second command.

```sh
python3 tools/characters/queue.py heavy python3.12 tools/characters/motion/build.py walk
npm run characters
```

The first command needs NumPy, SciPy, the target rig and source NPZ. It skips absent inputs and can still include an old clip in the index. Confirm the intended file was just written and its contact spans make sense. The second command starts the lab. Reuse the correct active instance when available. In `output/character-lab/clips/` expect `walk.json` and `index.json`. Cached `loadClip` promises can retain old data within the page, so reload before comparing.

Record the target `rig.json` revision alongside the clip. When rest axes or joint locations change, rebuild affected clips from their NPZs and inspect fingers close up in a wave and a hand-to-face pose. A change solely to a render mesh does not require new motion inference. Recheck heel-specific clips in the intended shoes and barefoot. A high-heel capture may keep the heel raised without shoes.

Validate one root XYZ triple and one flat array of `4 × joints.length` local XYZW components per frame, finite values, known names and valid metadata. `save` omits near-rest joints and rounds turns and root to four decimals. The player normalizes keys and fades omitted joints toward identity. A loop’s period is row count divided by fps. A one-shot reaches its last sample at `(count−1)/fps`. Optional fields include `travel`, `face`, `pose` and `stay`.

Use the Move page or `Motion.playClip` from `characters/motion/index.ts`. Review with zero fade, regular fade, mirrored playback, pause and seek, walk in place and with travel, then stop and check the underlying pose. The pose under a clip can change through editing. Preserve it. Inspect the last-to-first seam, hands and clothes in profile and front, with and without secondary motion. Check `/made/clips/index.json` and the named file on the same lab origin if the picker is empty.

When browser tooling is authorized, `cards.mjs` and `look.mjs` can generate 240×320 cards and inspection strips. They rely on a separate Playwright dependency, Chrome, ImageMagick’s `magick` and platform-specific launch settings. Adapt those lookups and the lab `URL` to the available environment first. With the lab running, an example is `node tools/characters/motion/look.mjs "$SHEET" walk 0,90 8` where `SHEET` ends in .jpg. The inspected strip tool seeks individual poses. Its header mentions a tissue switch that the code never reads. Compare secondary motion by playing continuously from the same start with the actual lab controls. Use `node tools/characters/motion/cards.mjs walk` to update its card.

## Make the baked person use it

`characters/editor/bake/moves.ts` loads valid clip JSONs in the directory, including files outside the visible picker list. Keep experiments out of that directory until selected. Bake the intended person with their established export recipe so `output/character-lab/baked/<person>/moves.glb` includes the named animation. `tools/characters/bake/bake.mjs` requires the running lab and the browser setup above. Check `docs/characters/export.md` for the specific person’s options before replacing a bake.

`characters/game/gait.ts` maps the game’s 52 joints to the body’s joint chains. `characters/game/moves.ts::withOwn` samples GLB tracks at 30 Hz, multiplies grouped local turns in chain order and appends fitted rows. `ownMoves` selectively replaces move names. The inspected woman uses idle, playful, shoulder and stretch for idle, look, shift and stretch. Other moves stay shared. A locomotion override can supply `{clip, stride}` where stride is metres per round divided by the fitted hip height. A missing clip logs a warning and can leave the shared clip visible. Check the actual selected name and cycle.

## Inspect the dressed body in motion

Use `npm run hero` to inspect both baked bodies. A manually selected clip plays through a mixer. Exercise real walk, run, dash and jump inputs through `characters/game/play.ts` and `hero.ts` so the game’s mover drives the blend. Use the displayed key bindings. Switch bodies, then wait through the standing gestures and try a moving reversal with the original outfit on each. The preview uses a flat floor. Report preview FPS separately from game performance. In the game `src/player/Players.ts::loadCast` takes the fitted libraries from the loaded people. Check the selected body and clip again in that path. `characters/npc/person.ts` has its own walk override.

- **Hand inside a skirt.** Compare the same pose and blends in the editor and baked view, in base layers and in the exact worn stack. Trace `characters/game/hero.ts` into `arms.ts`. `Arms.wear` measures lateral clearance after a garment or figure change. `step` eases a shoulder correction only where needed, capped at 20°. Check both hands through idle, sit, run and direction changes. Watch for flapping, lost intentional touches and brief brushes. Separate [garment deformation](../../fitting-garments/SKILL.md) from a clip that fails even without the outer layer.
- **A knee snaps in heels.** `characters/clothes/shoes.ts` already applies shoe height. Sweep from flat to raised and back while walking. Check the actual heel and ball in profile, calf, tendons and largest adjacent knee angle change before adding an offset. Confirm the sole returns to its original pose when the shoes come off.
- **Loaded soles stay rigid.** `characters/muscle/press.ts` prepares heel, ball and toe adjustments. `characters/game/feet.ts` mixes them on the posed body. Check the named bodies through support, swing, landing and blends, including nails, stockings and shoes. Enumerate the requested clips separately from the people. A few sampled moves cannot verify all of them.

`npm run people` packages approved baked files into `public/people` and depends on the full garment inventory. Reserve it for an intended game asset update. It does not perform the temporal capture or replace the shared player packs. See [creating NPCs](../../creating-npcs/SKILL.md) for that integration.
