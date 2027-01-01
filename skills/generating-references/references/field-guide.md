# Working reference sets

Choose the closest case below, adapt the [shot briefs](../assets/shot-briefs.md), then return to the [workflow](workflow.md) for the available production route. These settings describe successful historical runs. Check the current provider schema and price before any approved submission. Neither a prompt nor an earlier job authorizes another upload or charge.

## What one selected take needs

Record the exact local source, which parts the user chose, what each input controls, model and exposed settings, requested duration, real frame count and timestamps, and the edits the artist should make deliberately. A useful file set contains the opening still, individual guide crops in input order, the text actually used, an untouched silent source or the original plus a silent review copy, a review board and a short decision note. Do not share private manifests, provider responses or temporary media links. When a source is supplied for analysis only, keep it local. Use an original study for any authorized external reference input.

### Build a numbered board from a short local clip

Run from this skill folder with Python 3, FFmpeg and FFprobe on PATH. [board.py](../scripts/board.py) reads one local video stream, extracts every frame at its original cadence into a **new** folder, and writes a local `index.html` and `frames.csv`. No network, web server, browser automation or paid service is required. The existing clip remains untouched. Default limit is 360 frames. Raise it deliberately for longer local studies.

```sh
python3 scripts/board.py study.mp4 board
```

Open the board locally. Each still links to the full-size JPEG. Use the CSV's zero-based `frame` and `seconds` relative to the first picture. Presentation timestamps account for variable spacing. Do not treat a frame number burned into the original and the generated sequence index as interchangeable. Use the master for colour-critical or fine-edge work. The board is a lossy review copy. If decoding fails or the counts disagree, inspect the source and retry in a fresh folder.

A useful two-minute review starts with frame 0 and the final pose. Scan at about one picture per 0.1 s, then read every frame across the event. Mark the last quiet frame, first change, peak coverage, first break, final residue and return to rest. A flash can live entirely between samples on a coarse board. For timing conversions, use [the effect artist's alignment tool](../../authoring-vfx/references/field-guide.md) on the original timestamps. Never derive joint contacts from a sped-up preview.

## Nano Banana stills

### One environment, many separate model sheets

The Ash Mill precedent used Nano Banana 3, square 2K and three batches of ten props. See `docs/concepts/ash-mill/props/prompts.md`. In order, the courtyard, arrival and last-light paintings anchored the family. A shared paragraph controlled proportions, hand-inked line weights, material values, joint plausibility and wear. A separate paragraph named just one object and gave its dimensions for proportion. Keep that distinction when adapting the prompt. If all wells inherit identical roofs from one painting, change the object description before replacing the entire style set.

The well sheet used a near-orthographic front-right view about 15° above level, straight verticals, about 8% clear space, uniform #bdbdbd background and a small contact shadow. Its 3 × 2.5 × 3.4 m envelope included cross-braced posts, crank, bucket and trough. The right side had to stay free for a separate pump. Group a gallery by reusable families and mark optional additions. Keep a rendering comparison of outlines, light bands and clouds separate from prop approval. Budget detail levels and draws with the [scenery artist](../../modeling-scenery/SKILL.md).

For a city-wide change, first vary **function and lighting** while holding the style source fixed. A city study used one entrance painting to test a commercial street, a narrow alley and an interior. The exterior and alley then supplied the venue direction once revised. This exposes a mismatch between glamorous concept lighting and a worn working street before it is repeated across every facade. Return the selected street, actual blockout capture and fixed bay dimensions to [city construction](../../building-cities/SKILL.md) or [interiors](../../furnishing-interiors/SKILL.md).

### UI geometry before style

In `docs/hud/README.md`, Nano Banana 3 first received a measured 16:9 geometry guide, producing a grayscale study. The next request used **grayscale layout → finish reference → ground-level game capture → numbered donors**. The result was a 2720×1530 concept for a 1920×1080 logical layout. It redrew text and scenery. Use the known bounds for implementation. For instance a 392×120 plate should occupy about 555×170 concept pixels if uniformly scaled by 17/12. Review generated displacements before changing hit regions.

In `docs/hud/vitals/README.md`, the actual approved top-left crop measured 626×226, including surrounding context. That crop alone guided individual 1K requests. The circular bezel used a square canvas, the other four components 16:9. Pull out empty frames, rails and fills separately. Do not ship a portrait or a gauge value painted into a background. Route to [UI reproduction](../../recreating-ui/SKILL.md) for the actual widget and [texture authoring](../../authoring-textures/SKILL.md) for matte removal and reusable slices.

Keep planning mockups out of minimap style inputs. The map uses actual terrain and scenery, the portrait uses the live character, and the historical action bar has since changed. Check the current UI before extracting a part from an old study.

For competing themes, cover the same screens and states before requesting a choice. For a map, hold geometry and labels fixed across every option. Try flatter, smaller pins on a busy street. Check selection contrast, nearby labels, hit area and translucent layers against the actual background at both scales. Compare the running screen with the chosen study at equal size before any requested release review.

For inventory sheets follow `docs/objects.md`. Use a labeled 5 × 5 layout for item identity and a separate approved sheet for finish. For one replacement, include neighbouring icons. When replacing a rejected style, use the layout alone for order, show one new style pilot, then reuse it across sheets. Keep gaps on the magenta matte and check each packed cell against its item ID in the dark bag and hotbar at display size. Even a clean silhouette can depict the wrong mushroom.

### Drawing the parts the camera cannot see

The wardrobe study used a front 16:9 T-pose, produced the back first, then supplied both to constrain the three-quarter and two side views. Character left and right refer to the wearer. Record every invented rear closure, logo, seam or strap as an inference. A generated reverse view cannot establish the actual hidden construction. Check different sides of an asymmetric accessory with the front held visible. See `docs/characters/wardrobe.md` and [garment fitting](../../fitting-garments/SKILL.md).

Inspect the final artist inputs too. A front-only modeling pass invented a rear zipper even though the wardrobe board already had a back. Pass both approved views to the artist. Check fold direction, depth, badges and seams separately from the outline. Test one fitted piece with arms down and raised before scaling. For a redesign, show isolated, numbered cuts and record which old IDs they replace. Preserve saved wearers when retiring old options. Label supplied, inferred, rendered and approved views.

For hair, supply the bare head from front, halfway, side and back. Request a second copy without shine or shade to separate masses from highlights. Compare roots and exposed ears across views before tracing. Show a close-up of one simple cut on the real head beside the painting, at rest and in a turn. Wait for requested approval before extending the method. See `docs/characters/hair.md` and [anime hair](../../making-anime-hair/SKILL.md).

For a standardized lineup, edit one chosen figure and vary only named features. Align crown, shoulders, knees, ankles and soles. If flat light erases anatomy, try soft light from one side. Compare torso, hands, knees and feet in registered crops before multiplying the figures. The six-adult study in `docs/characters/proportions.md` changed both resolution and anatomy direction. Its 4K output and 7.75-head trial are examples. Verify the chosen standard.

## Higgsfield and Muse 2 motion references

The combat study route used Higgsfield model identifier `muse_video_2_0`, a five-second 16:9 request and four ordered image inputs. In the historical CLI these corresponded to `--duration 5`, `--aspect_ratio 16:9` and four successive `--image` inputs. Image 1 was described as the exact opening in the prompt. Check first-frame alignment visually because the prompt alone cannot enforce pixel registration. No seed, explicit output frame rate or resolution was required in those requests. The selected Knock file measured 1280×720 at 24 fps. Prompt wording about 60 fps meant brisk action. It did not determine the media timebase. The older four-second gold experiments are poor templates for distinct skill identities. A fallback model under discussion was not the source of these two results.

### Knock before and after

| Input | First reference-directed study | Selected refinement |
|---|---|---|
| 1 | Own swordsman and one dummy | Wider opening, with room above the bell and space between fighter and impact |
| 2 | Bright ground impact | First study's own impact near 0.875 s |
| 3 | Cracks spreading through the ground | First study's own ringing silhouette near 1.95 s |
| 4 | Cold white-cored light | Original fracture guide |

The designer reframed the opening at about two-thirds the initial subject scale. For the two self-references the designer isolated the bell side of the frame and trimmed the first crop further to remove extraneous subject detail. The new direction made the whole profile readable, from rim to loop. This is a useful retry when one failed take contains two good poses. Reuse those poses selectively, preserve one independent material reference and target the framing defect. The matching game records are `docs/character-fx/skills/prompts/take-3/knock.txt` and `knock-2.txt` in that directory. The accepted animation handed to the Claude artist was the original second take plus a timing preview. The [Knock case](../../authoring-vfx/references/field-guide.md) includes the separate game-time map.

### Wide Swing on the first directed attempt

A new six-choice board separated one fast tilted cut, a full circle, a large dusty burst, a long torn trail, a pair of thin floor rings and a small ordinary strike. The selected combination used the circle, burst and floor examples. A clean partial arc was more useful than an entire arc with a smeared interface icon. In order, the generator received the four-dummy opening, a clean band sample, the bright dusty crest and the fine floor lines. See `docs/character-fx/skills/prompts/take-4/golden-swing.txt`.

The first 2 s were inspected in 0.1 s increments, then the tail at 0.375 s intervals. The colour was accepted. The selected clip still tipped vertical, turned twice and lingered. The artist could correct the plane and clock directly. A new take would make more sense if the approved material or silhouette were absent entirely.

Name Wide Swing (skill 2, move `line`) in the handoff and preserve Clear the Room (skill 6, `storm`) and the basic hits. Both can hit four targets. Check the character's current slots in `src/adventure/loadout.ts`, IDs in `data/village/bestiary.json` and timing in `src/player/gestures.ts`. Follow the active registration in `src/vfx/skills/index.ts`. In this version `sunwheel` supplies the golden effect for `line` even though a separate `line` folder exists. See `docs/character-fx/skills/README.md` for the prior look.

### Motion transfer when a supplied video defines the action

A horse study started from a roughly 60 s, 25 fps source. The initial Muse 2 requests paired a marked side view with a silent segment at 24 fps, mode `generate`, 16:9. Starts were 0, 5, 9, 14, 22, 30, 37, 44 and 50 s with lengths 5, 5, 5, 8, 8, 7, 7, 6 and 8 s. That is 59 s requested, 58 s of distinct coverage and a one-second overlap. Record retries separately. For the final fall a retake used two pose images and a shorter segment.

The selected edit kept 120, 96, 120, 192, 192, 168, 168, 144 and 120 frames respectively, or 1,320 frames across 55 s at 24 Hz. It omitted the source's final hold and fade. Report the cut and any inferred contacts. Preserve the entire source when the full duration matters. See [the motion capture table](../../animating-animals/references/capture.md).

For a false stop at a cut, check the source, proxy and fitted rig at the same instant. If the proxy eased early, retake only that piece with extra footage. Here a 6 s request supplied the first 5 s. Align by foot contacts, inspect both sides of each seam at speed and show the revised comparison before the next gated step.

Report the retake cost and the proposed next operation. Approval to re-read bones from a revised take covers that solve. It need not involve another training run.

When the painted design came next, the inputs changed roles. One supplied bay horse fixed the animal's identity and markings, the actual clay rig fixed stance and limb spacing, and three other paintings supplied rendering style only. Four generic explorations became obsolete. Carry the selected bay into every turnaround and leave the proxy's tracking colours out of the final art.

Keep source, proxy and game pose in separate tracks. Test limb identity across crossings, phase at ground contact and head shape during grazing. A fixed camera and contrasting marker colours aid measurement, but a model can still invent a step or shift by a frame at a join. See [animal animation](../../animating-animals/SKILL.md) and [human motion capture](../../human-mocap/SKILL.md) for downstream fitting.
