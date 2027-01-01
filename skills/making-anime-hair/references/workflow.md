# From a picture to a wearable cut

Read by phase — [inputs](#inputs), [sheet](#sheet), [tracing](#tracing), [lighting](#lighting), [NPC](#npc), [player](#player), [baked try-on](#baked-try-on), [maker](#maker), [review](#review). Tool paths below are relative to the game checkout. Treat strings such as PLAN and ID as variables to replace. See [the field guide](field-guide.md) for examples.

## Choose the scope

- **One cut or repair.** Follow the approved sheet → connected shell → painted atlas → reduced versions path in `tools/characters/hair/`. Older notes about clipping a sculpt or growing separate procedural locks describe retired tools. Verify the actual face, body, hair and clothes before judging a default. Exclude retired looks from the review even if their files remain for compatibility. Check permission for hair separately from the body. If a donor style cannot be used, trace an authorized original design and check the fit beneath any headgear.
- **Likeness.** Judge the bare head first, respect clay-before-colour review and keep identifying features readable. Leave accepted features fixed. A heavy neck in a study can come from the stand-in body. Confirm it on the intended wearer before changing the [body](../../shaping-bodies/SKILL.md) or [face](../../sculpting-faces/SKILL.md).
- **Roster proposal.** Start with the [cast and parts inventory](../../creating-npcs/references/field-guide.md#choose-people-before-parts). Compare only selected wearers on the hair board. Sort by part, length, fringe and tied masses. Distinguish dye-only reuse, small plan edits, existing player plans needing a crowd export and genuinely new shapes. Map each source number to a choice. Stop at the board for selection. Full beards and moustaches need [garment geometry](../../fitting-garments/SKILL.md), even when their colour follows the hair.
- **New technique.** Before writing code, compare an existing plan, its unpainted mesh, UV chart, material and moving result with the relevant examples under “How others do it” in `docs/characters/hair.md`. For research, inspect the named study and published wireframes or tool demonstrations. Identify which steps transfer and what the tool leaves unsolved, such as paint or reduction. For a reasoning-only comparison, stop there. The project's measured 1,017-triangle example was a townsman. It supplied neither playable hero geometry nor exact spring settings. Where only drawings survive, use the [wireframe comparison](field-guide.md#polygonal-edges) on the local control and label any inference about the source.

For a requested proof, keep the original wearable untouched. Use a simple center part under a study ID and show **source / before / after** in matching views. Include a near player crop of the crown, arch and pointed ends, alongside the crowd version when relevant. Show the wireframe for corner problems and an actual player turn for movement. Send that comparison as soon as the method can be judged, name the largest mismatch and wait for the requested approval before replacing other styles. Passing checks alone do not approve the look.

## Inputs

Work from the repository root. Read the project brief and `docs/characters/hair.md`. Check `package.json`, `tools/characters/hair/` and availability of the inputs below before promising a bake. The source checkout alone need not contain the local art library.

| Purpose | Required inputs and dependencies |
| --- | --- |
| Build the form offline | Python 3.12 with NumPy, SciPy, OpenCV and Numba. `build.py` imports `tools/characters/clothes/npc_head.py` and `sew.py`. It reads the kit's drawn head and body from `output/character-lab/npc/bodies/<sex>/hero.glb` even for a player. Use the same kit revision throughout. |
| Reduce and pack | Node 22.18+ with project dependencies installed, including `meshoptimizer/simplifier`. `thin.mjs` runs as a child of Python, `pack.mjs` calls the game's own TS packer. |
| Draw and compare | `npm run npcs`, default port 5198. `heads.mjs` and `see.py` use `look.mjs` and need the real NPC kit, recipes and the neutral clothes in `frames.json`. Lighting previews use a local browser even for player density. |
| Make a player | `npm run characters`, default 5192. `bust.mjs` needs the two kit body recipes in `hero.json` and the full editor assets. Card rendering with `thumbs.mjs` requires ImageMagick's `magick` command and uses stock clothes and faces. `npm run hero`, default 5195, reviews actual bakes. |
| Export a study or NPC | Template `piece.glb` and `piece.json` under `output/character-lab/npc/pieces/man-curtains` or `long-loose` for the chosen sex. Export clones the kit envelope. Preserve those originals. |

Run `node --version` and `python3.12 -c 'import numpy, scipy, cv2, numba'` for a cheap preflight. Reuse the correct running lab when available. Browser helpers launch Chrome, resolve `playwright-core` using a machine-specific module location and may request Metal. On another machine adapt the helper's import to a locally available package and the browser launch to the actual system, or review manually in the appropriate lab. The `URL` override must point to that helper's own lab. Some tools assume macOS including `cp -c` in the flat step. Where unsupported, copy the selected image byte for byte with a standard file copy and use the same flat brief. No unrelated workspaces are needed for the hairstyle design.

Inspect `tools/characters/queue.py`. Route jobs over 20 seconds or more than two threads through `tools/characters/queue.py heavy COMMAND ...` on a shared workstation. Browser and look helpers already queue their own browser work. Run one plan per Python process. The sheet configuration changes global frame, origin and view offsets. Keep each style in its own plan and output folder, preserve selected images across experiments and check free disk before batch generation.

## Sheet

1. Create `tools/characters/hair/plans/PLAN.py` with a unique importable module name like `quay_sweep`. Avoid a name used by a tool module. Keep import free of writes. Make an inventory of character's right and left, part location, peak, exposed brow, ear coverage, temple shape, nape height, length, number of dominant groups, crossing order and tip directions. Describe the gaps as carefully as the hair.
2. Define `SEX` as `'woman'` or `'man'`, `FRAME` as `'head'`, `'bust'` or `'long'`, `UNEVEN` as a Boolean, `REFS` as a list of approved image filenames (empty for a written brief), `COLOUR` as a phrase for the flat fill and `HAIR` as a short, specific drawing brief. Some old plans only contain geometry and require the original selected sheets to rebuild. Hair colour here calibrates paint extraction. The wearable dye is set elsewhere.
3. Start with the neutral head sheet for that exact frame. `node tools/characters/hair/heads.mjs woman-bust-even` illustrates the naming. `sheet.py` creates the matching sheet if absent. These are 2048 square, 2×2. Use the saved sheet in `output/character-lab/hair-study/heads/`, or make equivalent perpendicular views with the coordinates in [curves](curves.md). A style photographed in perspective supplies design cues, never literal depths.
4. If suitable matched lit and flat artwork exists, reuse it. Otherwise, when image generation and transmission of the references are authorized, use the project's configured generator or an equivalent image editor. `sheet.py` calls `tools/art/nano.mjs` with the bare sheet first and the references after it, 1:1 at 4K. The following example requests **two** independent lit drawings and **one** flat edit. Pause between lit and flat to select a winner. Check files and dimensions after each job. The wrapper waits for children without checking every exit status.

```sh
python3.12 tools/characters/hair/sheet.py PLAN lit 2
# After inspection, if candidate b wins
python3.12 tools/characters/hair/sheet.py PLAN flat b
python3.12 tools/characters/hair/sheet.py PLAN grid
```

The style folder is `output/character-lab/hair-study/styles/PLAN/`. Offline equivalent — supply aligned `lit.jpg` and `flat.jpg` there, ensure the bare sheet exists, run only `grid`. Keep equal square quadrants and the same order. For hand painting, hold the entire head still and add hair only. Use one middle value, a second value beneath overlaps, clean strokes tapering toward the roots and a broken highlight band around the fullest turn. On the flat edit remove that band, cast shading, rim and crown-to-tip gradient. Keep the thin dark separations and narrow soft lap shadows. Preserve all lock borders pixel for pixel. Avoid skin-coloured hair in extraction studies if the mask cannot separate it from the face.

**Choice rule.** Trace one feature from each side through the other views. Does the big temple lock end above the same ear point? Does the tie keep its height and side? Is the forehead opening the same width? Choose the candidate with consistent structure even if another front is prettier. If both fail, simplify the brief or correct the sheet before spending time tracing. A painting that changes the head shape is unusable. In `check.jpg` the bare and lit ears, chin and neck should coincide. Compare lit to flat too, as `check.jpg` compares only the lit sheet to the bare one.

## Tracing

Use `grid0.jpg`, `grid90.jpg`, `grid180.jpg` and `grid45.jpg` or `grid-90.jpg`. `CUT = {0: (220, 120, 804, 704)}` enlarges the front grid while preserving the 1024-unit coordinate system. Re-run only grid after changing a crop. Read the top silhouette, side depth, main part and shared borders, then cut tips. Follow [the curve guide](curves.md) for point formats and an efficient order. Never auto-trace every colour change into a strand.

```sh
python3.12 tools/characters/hair/try_.py PLAN shape.jpg
python3.12 tools/characters/hair/try_.py PLAN jaw.jpg turns 0,90 cut 220,250,804,834 plain
```

Give outputs unique paths in an existing scratch folder. The fast CPU board deliberately skips the unwrap, textures and final reduction. Compare across four views. Check the envelope and part before tip placement. The coloured patches are a construction aid. Use `plain` to judge the contour and the slots between tips. Add `turns 30,120,210` to inspect hidden crossings. Angles absent in the sheet have a blank reference tile. A good form survives removing every line.

## Measure one edit

Keep the same wearer, layers, camera and scale. Save **target / previous / candidate** at identical crop. Give each defining feature a named owner in the plan. Trace both edges through the bend, mark their shared notch and keep the root and the neighbouring gap as controls. Use [the pairing rules](field-guide.md#pair-the-views) and label inferred spans separately. Check an ambiguous point in a third view before editing.

Run this example from the skill directory. It compares the [approved curl](../assets/curl-points.json) with a [draft](../assets/curl-draft.json) and deliberately exits 1.

```sh
python3 -B scripts/pair_views.py assets/curl-points.json --against assets/curl-draft.json
```

Both traces use the same frame, pair, symmetry and unique labels in path order. Add an optional `control` string to a target point to print its owner. First resolve any `RETRACE` row, which flags a disagreement within one trace. Then use `ADJUST` for differences between the two. The reported vector is **target minus candidate**, positive right and down **in each sheet**. The example calls for moving the end 4.38 mm left and 4.38 mm down on the rear drawing, 2.19 mm left and 4.38 mm down in profile. The four earlier points hold. In plan grid units that is a move from `(355,530,544)` to `(347,526,552)` for the last BS triple. Keep the adjacent notch fixed, regenerate the two tip edges together and check if the ear still reads. These sheet displacements do not measure contact with the neck.

Use the same `--mm` tolerance for previous and candidate. Keep the edit if it closes the local discrepancy without losing the protected opening or another view. If only the reduced version fails, compare the [exported scalp and gaps](coverage.md) before changing the original trace.

## Lighting

```sh
tools/characters/queue.py heavy python3.12 tools/characters/hair/see.py PLAN out npc.jpg
tools/characters/queue.py heavy python3.12 tools/characters/hair/see.py PLAN player colour '#221c23' out fine-dark.jpg
tools/characters/queue.py heavy python3.12 tools/characters/hair/see.py PLAN level 1 turns 0,90,180 out middle.jpg
tools/characters/queue.py heavy python3.12 tools/characters/hair/check.py PLAN
```

Choose the relevant jobs. `see.py` rebuilds on each call, including angle changes. Default board is `board.jpg`. It estimates a tint from the side flat painting. Use explicit `colour` and a common `cut` for before/after comparisons. `level 0` is near, `1` middle, `2` far. Set the player flag separately when testing those budgets. Review the [paint pipeline](paint.md) if lighting or ink breaks the design.

Without `as` the script still writes an NPC-format study into the kit, typically `study-PLAN` or `man-study-PLAN` with optional `-player`. Keep studies out of production selections and pack jobs. `as ID` overwrites a real NPC piece. Even with `player` this remains an NPC envelope at a different density, with NPC skinning. Use `player.py` for actual player work.

`check.py` rasterizes 12 angles, both export budgets and three levels at 512 square. It counts **pixels** on visible back-facing hair triangles and reports larger totals with peak angles and coordinates scaled back to the 1024 grid. It includes skin as an occluder and requests rim strips at both budgets, while the actual NPC export omits them. It cannot certify the absence of bald spots. Run the [separate scalp and opening check](coverage.md) on the requested export. Check the results visually, including ear rims, the crown from above and the nape from below. Some visible undersides are intentional.

## NPC

```sh
tools/characters/queue.py heavy python3.12 tools/characters/hair/export.py PLAN ID
```

Use a hyphenated piece ID and prefix men's files with `man-`. `export.py` packs three index lists into the kit's `Cloth` primitive, keeps distant accessors under mesh extras, sets maps and writes `output/character-lab/npc/pieces/ID/{piece.glb,piece.json}`. It calls `follow` from `npc_head.py` for the drawn head. Refresh those bindings after rebaking a kit body. Check that the shelf sees the piece and select it on a real recipe. `characters/npc/person.ts` resolves a man with `hair.style = 'curtains'` to `man-curtains`. The recipe supplies `hair.colour`. A missing light piece can switch the loader to another bake path. Inspect the actual file read.

For in-game NPC delivery, update or select the intended recipe under the [NPC workflow](../../creating-npcs/SKILL.md). When the kit, selection and required lab are ready, `tools/characters/queue.py heavy npm run crowd` takes and packs the cast. A piece unused by that cast need not appear in the game. Coordinate the shared export with other kit owners and avoid overlapping with `npm run people`. Review the intended wearer at all relevant distances with hats, beard and face variation.

## Player

```sh
# Once when kit head measurements are missing or have changed, with Character Lab running
node tools/characters/hair/bust.mjs
tools/characters/queue.py heavy python3.12 tools/characters/hair/player.py PLAN ID
# After adding the style in the editor registry
node tools/characters/thumbs.mjs hair ID
```

`bust.mjs` writes both `output/character-lab/hair/heads/kit-<sex>/{skull.bin,place.json}`. `player.py` transforms the kit metres into head-relative space and writes `output/character-lab/hair/ID/{hair.json,hair.bin,paint.png}`. Register `{ id, name, colour }` in `characters/hair/styles.ts`. Use a real key from `colours` there. The thumbnail belongs in `output/character-lab/thumbs/hair/ID.webp`. Load the card on the target face, change expression, test the relevant body and outfit, then reload and confirm the **actual** hair. The editor can silently substitute `long-waves` or no hair if a file is missing. Check `characters/editor/parts/hair.ts`, the network response and the group's name. See [controls and movement](motion.md).

## Baked try-on

The try-on lab (`npm run hero`) uses complete face/hair pairs. Inspect `people`, `pairOf` and `meet` in `characters/game/main.ts`. A standalone bake can be opened with `?who=FOLDER`. For a selectable style, supply a bake for each offered face and register the actual folder under `baked[face][hair]`. Keep Face and Hair independently selectable. Existing recipes in `characters/game/people/` show how to preserve each face and give a combination its own name. For example, the twist uses `main-twist` and `main-hana-twist`. A fresh `main+half-up-twist` bake writes a **different** folder.

Use the hero-only flags below with the intended recipe path. To rebuild both existing twist pairs, the command would replace their current bakes. Preserve working files before a repair.

```sh
node tools/characters/bake/bake.mjs characters/game/people/main-twist.json characters/game/people/main-hana-twist.json '{"full":false,"game":false,"small":false,"stills":false,"hero":true,"apart":true}'
```

Check `hero.json` for the correct recipe and `hero.glb` scene extras for `figure` and `wears`. An empty `wears` array is valid. Without `apart:true` the wardrobe can disappear despite a successful bake. When repairing shared hair, include every affected face in the requested target.

- **Fidelity.** In **Level of detail**, select **LOD 0**. Compare the editor and bake at the same portrait scale, light and pose, then at the same point in a turn. If only the bake fails, inspect `characters/editor/bake.ts` for the finished hair geometry, retained skin and spring setup. Fix shared export faults there before tuning cost. Compare LOD 1 and 2 at the failing angle. Restore the prior setting afterwards. A held level persists across reloads and disables automatic distance selection.
- **Selection.** Change face with hair held, then hair with face held. A new style takes its own colour, while build and outfit remain. Reload the same origin **without a forced folder in the URL**. Switch bodies, refresh and switch back. In `meet`, save the loaded folder as `pair.<body>` and the body as `who`. In `lastOf`, restore it only if the folder still belongs to that body. Keep this independent of the editor draft and online maker.

## Maker

Only continue when requested to integrate a player option. Preserve the saved recipe. Bake only the target body with the explicit style. Examples show existing names and would replace their bakes.

```sh
node tools/characters/bake/bake.mjs main+side-bun '{"full":false,"game":false,"small":false,"stills":false,"hero":true,"apart":true}'
node tools/characters/bake/bake.mjs man+man-curtains '{"full":false,"game":false,"small":false,"stills":false,"hero":true,"apart":true}'
```

- `bake.mjs` loads the saved body, overrides hair, strips `man-` from the suffix of the bake name and writes under `output/character-lab/baked/`. The examples become `main-side-bun` and `man-curtains`. Inspect the bake report and `hero.glb`. A successful process alone is insufficient.
- Connect the maker key to the actual baked folder in `tools/characters/game.mjs`, `bodies[body].hairs`. For instance `bun` points to `main-side-bun`. The first style on each body is already in its base model. In `data/village/looks.json` append each new choice to `styles[body]` and each new key once to `hair`. Keep the order, defaults and reserved `own` entry.
- Check [character controls](../../recreating-ui/references/lobby.md#character-controls) and `src/ui/lobby/Maker.ts` before adding a choice. The current grid has five 60-unit boxes per row and two rows per body. Leave unused boxes visible, dim and inactive. Switch bodies to check focus, selected art and clicks. An eleventh choice would require a layout change.
- **Visible but rejected on save?** `hairs(body)` in `src/player/hero/looks.ts` sends the index in the global `hair` array. A tile's position in its body grid can differ. `resolve` falls back to the first style for an incompatible choice. For an `Unknown body or hair` refusal, compare the sent numbers to the bounds in `server/src/adventure/gear.rs`. Trace the generated `HAIR` list through `tools/village/rust.mjs` and check which module the client actually reached. Repacking art cannot update that module. For changes to networking or stored selections, follow [the network skill](../../spacetime-networking/SKILL.md) including its public BitCraft inspection before implementation. Coordinate any authorized server update. Verify the selection survives a save and reconnect before claiming persistence.
- In `tools/lobby-art.mjs`, map the three positions in a sheet under `docs/concepts/lobby/maker/` to style keys, keeping empty positions as empty strings. With the source paintings available, `npm run lobby:art` processes the whole lobby, including `assets/raw/ui/lobby/hair-KEY.png`. Review the diff before `npm run build:atlas`. The editor thumbnail is separate.
- When all player and wardrobe bakes exist, `tools/characters/queue.py heavy npm run people` rebuilds **all** `public/people` via a staging directory. It strips `Body`, `Face` and `Clear` from extra hairstyles, copies crowd files, then replaces the output directory. Check both the stamped `index.json` and the actual compressed files. Keep those together for any authorized delivery. Never publish as part of art review.

## Review

For a blocking pass, show the whole set once in game light with matched front, three-quarter and back views. Keep a separate row for each destination when fidelity differs. Label unfinished details and wait for feedback. Give any parallel contributors the same stopping point and assign one person to pack.

When the reviewer takes over, keep the installed styles fixed. Identify pending replacements and anything unverified, including motion or an inaccessible signed-in screen. For a quick fix, isolate one failing style with the [smallest relevant check](motion.md#smallest-discriminating-validation) and skip unrelated suites and captures. When asked to finish only the active export, start no further checks or exports. Track that batch's output, including any pack step already attached. Distinguish queued work, completed lab files and installation. [Account for your background jobs](../../working-locally/references/workflow.md#coordinate-the-machine) before saying they ended. Leave the review server running.

A useful handoff gives the plan and asset names, selected sheet, same-scale front/profile/rear comparison, gameplay-size read, biggest remaining mismatch, counts for three levels including edge strips, packed size, applicable motion check and the exact lab or build inspected. For a shared tool change compare `man_curtains` again and one contrasting affected style. For shader, streaming or solver changes also check [runtime behaviour](motion.md). Keep evidence proportional to the request.
