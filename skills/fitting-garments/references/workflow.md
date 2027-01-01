# From wardrobe request to game file

[1. Pick the output and the owner](#1-pick-the-output-and-the-owner) · [2. Preflight only what the chosen route needs](#2-preflight-only-what-the-chosen-route-needs) · [3. Get reference views for a measured piece](#3-get-reference-views-for-a-measured-piece) · [4. Author, import and inspect](#4-author-import-and-inspect) · [5. Bake the requested tier](#5-bake-the-requested-tier) · [6. Integrate only to the agreed boundary](#6-integrate-only-to-the-agreed-boundary)

Work from the game repository root. Read the brief, `docs/characters/wardrobe.md`, `docs/characters/export.md` and for crowd work `docs/characters/npcs.md`. See [construction](construction.md), [material channels](materials.md), [NPC examples](npc.md) and [worked cases](field-guide.md) for task-specific detail. Uppercase arguments stand for real local names and paths.

## 1. Pick the output and the owner

| Requested outcome | Shortest route that actually delivers it |
| --- | --- |
| Another colour of an existing player cut | Existing family dye row, rebuild garment metadata and player piece including the new dye. Check the wardrobe's chosen dye. |
| Another colour for one NPC | Change recipe `clothes[].colours` on an existing dyeable part. Repack the cast only if integrating into game. |
| Different length, fullness, collar, hood, lacing or fabric | Change or add a style row, reuse the dense pattern and the same topology where feasible. |
| Exact fitted player piece | Three matched clay views, [coarse worn draft](construction.md#draft-one-cut-on-its-wearer), dense fit, controlled folds, final net and relief, player piece bake. |
| Working NPC outfit | Light family, manual body landmarks, job silhouette, lamp/insignia if essential, compact shade and second dye, light bake. Skip the dense picture extraction when a direct parametric sheet suffices. |
| Same idea for both | Start with shared design and proportions. Keep separate light topology where reduction breaks it. Build both source variants or use a measured common source with distinct bake budgets. |
| Defect in a worn item | Reproduce at the same stage, pose, body, layer and distance. Compare source mesh, fitted garment, isolated piece bake and assembled model in order. |

**When choosing a wardrobe**, split each outfit into actual wearable pieces and keep one numbered sheet with stable labels. Show each candidate once, with its source outfit and a short note on reuse, dye, changed cut or new topology. `docs/characters/wardrobe.md` and `tools/characters/clothes/pieces.json` show the distinction between outfit numbers and isolated item numbers. These are separate again from game item IDs. Match ambiguous names to the indicated picture. Show choices for selection before committing to any of the proposed cuts. On a revision keep only the latest approved direction, including which variants go to which wearer. When the old look was rejected, transfer the useful item roles onto the approved new cut instead of investing in fitting the rejected mesh.

**For a timed pilot**, read the requested method before starting the clock. A retopology tool needs an existing surface. For a direct modelling trial, record any reused pattern, measurements or generated inputs. Compare the same body, pictures and poses. Report wall time to first likeness and to the requested usable export separately. Time an additional style row only when variants are in scope. A first draft is a poor estimate for a finished fit.

**For a batch**, keep one list of number, family, body, source ID, dyes, item or recipe, and last completed stage. Leave cancelled rows marked so the numbers stay stable. Pass revisions to every affected owner and retire stale questions and assignments. Where parallel work is requested, give each family one owner, its inputs, writable outputs and a deadline. Reserve shared fitting, export and pack changes for a single owner.

Check queue occupancy before estimating. For a fast handoff, collect one shared sheet with the reference, standing and moving result per cut. Allow another pass only for a named defect within the agreed time. If work looks finished, say what is still blocking delivery and which exports remain. End optional checks, including queued work, at a stop request. Retire your own watchers when their exports finish.

Before altering a family, note the existing variants and outputs it owns. Keep an approved cut as a stable control. Preserve unrelated files and user-selected clothing. For a preview-only outfit, leave the saved loadout alone. When reproducing an existing result, check for a second generator targeting the same filename and compare modification times of maps, source, imported binary, piece files, index and served response.

**Before pruning**, distinguish the active chooser from source files, old bakes and saved inventory. Preserve untracked originals. Check every use of the removed IDs, including quest rewards. On join, `server/src/adventure/mod.rs` calls `tidy` in both `record.rs` and `gear.rs`. Unknown items can disappear from the bag and invalid equipped slots can be cleared without compensation. Settle remapping or replacement before removing catalogue entries. When permitted, compare a disposable legacy save before and after join with items both stored and equipped. Check a fresh start separately.

## 2. Preflight only what the chosen route needs

- Node 22.18+ and project dependencies. Python 3.12 with NumPy, SciPy, OpenCV and Numba for the usual generators. Inspect imports of the family itself. `sew.Body` reads `output/body-lab/pack-base/manifest.json`, standard or man position/normal binaries, index, UV and skin joint/weight binaries and for men `shape-man.json`. These generated files, lab bakes and reference folders may be missing in a clean checkout. Locate the authorized kit or follow [the body workflow](../../shaping-bodies/SKILL.md). Never change scale or use an unrelated mannequin to evade a missing base.
- `npm run characters` starts the full editor, normally port 5192. It serves the `/made/` assets under `output/character-lab/` and performs both piece bakes. `npm run hero` is the lighter baked player review, usually 5195. `npm run npcs` assembles baked NPC parts on 5198. Reuse the correct running server where available. Verify the checkout and assets it serves. Reload manually after changing files, and check whether old data are cached in an already-loaded character.
- Browser tools such as `piece.mjs`, `check.mjs` and `npcs.mjs` use Chrome via `playwright-core`. Some versions resolve the module from a machine-specific path and request Metal. Use a locally available dependency and browser backend when porting or use the lab directly. A `URL` override belongs to the specific tool's target lab. Check helper sources before using an alternate port.
- The shared-workstation helper `tools/characters/queue.py` shows occupancy. Prefix jobs longer than 20 seconds or using more than two threads with `tools/characters/queue.py heavy`. Browser and look jobs queue themselves. Batch multiple specific IDs in a single supported invocation. Several family scripts build **every row** with no argument. Check each entry point and do not overlap jobs writing the same family, palette, crowd or player pack.
- If art is present, measure it directly. New image generation requires authorization for the selected method, spend and reference transfer. A photo or illustration clothed in another pose gives proportions and styling. Matching metric geometry requires the actual rest pose.

## 3. Get reference views for a measured piece

Separate the dressed outfit, isolated design and measuring images. Record the hem at front, side and back, openings, sleeve end, cuff width, shoulder break, waistline, fastening side and the two or three largest folds. Place a pin at each construction junction. Distinguish a waist seam from a change of colour. Decide which trim must cast a silhouette.

A supplied front is evidence of the front. Mark inferred rear, quarter and profile drawings as studies. For a multi-view sheet agree on the back first, then give both front and back to the side views. Inspect the seams, print direction, mirrored text, stray trademarks, duplicate pockets and fastening side before modelling. Correct just the inconsistent region. Do not add a zipper, logo or tag to fill a blank back. For measured comparisons use the same quiet base garments on the approved model, keep hair off the cut for diagnosis and restore the intended hairstyle for the outfit review.

When authorized to generate the images, use **pictures only**. For example, with an existing isolated garment image, a short text file describing the cut and an outfit folder containing the required views,

```sh
ONLY=pictures PIECE=PIECE.jpg node tools/characters/clothes/sculpt.mjs NAME cut.txt OUTFIT_FOLDER
```

- Use `BASE=man` on the same command for the male rest shape. Match it with `Body('man')` in Python and `"base": "man"` in the source. The default shape uses `Body()`. A man-prefixed file name alone changes no geometry.
- Small item example — add `FRAME=.12,.50` for a shoe crop centered .12 m above ground and .50 m tall. A hat can start around `FRAME=1.60,.40`. Supply **the identical FRAME** to matching and any family code reading the projected pictures. With both FRAME and PIECE the isolated design substitutes for the complete outfit drawing in close-ups.
- `sculpt.mjs` captures rest views with the camera 18 m away at height .86 m and a 6° vertical field, 1080×1440 before painting. The default height is about 1.887 m. It paints 3:4 at 2K. Its front pass receives the body, description and optional `PIECE`. It never reads the outfit's `front.jpg` for that pass. Supply the approved front as `PIECE`. For a full figure it then reads `back.jpg` and `left.jpg` from the outfit folder. If the rear or profile is essential, avoid the combined `FRAME` and `PIECE` shortcut that substitutes a single image for both. Verify actual inputs before fitting.
- Condition the rear on the new front and the rear design. For the left use the frontal and rear evidence, retaining the side depth. Keep the camera, head, hands, legs and gap between arm and torso unchanged. Request matte light grey clay, pale contrasting skin, even front light, seam locations and a few large folds. Omit prints, micro-wrinkles, rib threads and cast ground shadows.
- The tool writes `front.jpg`, `back.jpg` and `left.jpg` into `output/character-lab/clothes/sculpts/NAME/`, cutouts under `views/` for front and back and `side/` for left. It caches stages by file existence. Use a fresh study name for a changed cut. A changed body also requires fresh mannequin images. The three PNGs sit one level above the study in `sculpts/`, shared across names and keyed by `body` or `man` and optional FRAME. The script checks only the left PNG before reusing the set. Preserve the original triplet together and recapture all three in an isolated workspace for the updated base. If replacing an image, also refresh its dependent cutout and any derived folds. Preserve accepted originals. `ONLY=pictures` still calls image generation and a Swift cutout tool on this setup. Omitting the flag proceeds into an external 3D workflow. That stage is unnecessary for this method. Offline, supply the three aligned JPGs directly. `match.py` can use the optional cutouts when present.
- Overlay landmarks. If the arm moved, the hem differs between views or the side depth includes the opposite sleeve, correct the art or measurement. Mask extraction relies on grey cloth against skin. A warm ground or coloured garment can produce an empty mask. Do not train a fitter to follow invalid evidence.

## 4. Author, import and inspect

For a new shape, [make one worn draft](construction.md#draft-one-cut-on-its-wearer). Check the entire outline, openings and protected gaps on the actual layer stack. Inspect the first available bound pose before committing to surface detail. For the sweatshirt script, keep the queue prefix even for a draft. It uses the checkout's compiled geometry routines and the cold compilation can take time.

Use [construction and deformation](construction.md) to choose a close wrap, sleeve cut, draped surface, rigid component or shoe. Store settings, safe ranges and trim switches in the family. Keep dense data and reusable pattern measurements separate from the final net. Preserve stable IDs, including `man-` for corresponding male parts. The settings are authoring controls. Bake the chosen rows. Expose in-game sliders only on request. For a new configurable player family, first prove one cut at the [player budget](construction.md#player-budgets). Reserve the two extra proof rows and four dyes per row for a requested family demonstration. For a single piece, build only the chosen cut and requested colours. Keep studies out of the live list.

```sh
tools/characters/queue.py heavy python3.12 tools/characters/clothes/FAMILY.py ID
# Only when the family does not already import it, or after changing the actual source
python3.12 tools/characters/clothes/garment.py output/character-lab/clothes/ID/source.json
```

`knitwear.make` already writes mesh and source and calls the importer. Some family scripts then refine the hidden skin or attachment data on the **imported** file. Re-running the importer alone can undo those refinements. Run the family again for final output. The importer's argument is the actual `source.json` file. Check bounds, maximum displacement, triangle count with hems and hidden area. Inspect outliers before baking.

For the measured route compare the same cuts using

```sh
python3.12 tools/characters/clothes/match.py ID output/character-lab/clothes/sculpts/NAME match.jpg
node tools/characters/clothes/check.mjs poses.jpg ID OUTFIT_FOLDER with=UNDER_ID poses=running,sitting
```

`match.py` reports intersection divided by union for silhouettes. Aim for .95 or higher in each applicable view, then .75 or higher normalized fold correlation in meaningful folded regions. A strength ratio close to one helps distinguish correct placement from exaggerated depth. The report only includes regions with enough support. Missing, flat or occluded regions cannot pass a fold test by omission. Red on the overlay is missing coverage and blue excess. Inspect the worst local errors, especially those near the face and joints. Identify the three largest visible differences before spending another round on minor details. Compare to the original design, as a high clay score can still reproduce the wrong jacket.

`check.mjs` shows the piece in the full editor with references when given, plus poses, clay and detail. Replace `UNDER_ID` with a compatible piece or comma-separated IDs. `with=` allows the lab's base rule without the helper's default plain briefs. Avoid slot collisions. Check the assembled stack standing, seated and running. Use crossed arms for cuffs, lifted arms for armpits, bent knees and a long stride for trousers and sharp turns for long hems. A static pose tests weights and coverage. Motion additionally tests lag, collisions and reset. Report residual extreme-pose crumpling precisely. Do not spend a batch's full budget polishing one piece before the rest are visible.

## 5. Bake the requested tier

```sh
# Editable lab card only
node tools/characters/clothes/cards.mjs ID
# A separate player piece
node tools/characters/clothes/piece.mjs ID
# Light NPC parts for both fits, when both exist
node tools/characters/clothes/piece.mjs ID man-ID npc=1
# Example of an explicit, design-specific budget
node tools/characters/clothes/piece.mjs folded-gown npc=1 triangles=1600
```

Run the appropriate branch. `piece.mjs` reads `garment.json`, groups by base, opens Character Lab and calls `window.bakePieces`. It isolates the part to prevent other clothes masking it. `who=NAME` deliberately uses a saved person instead. Cross-fit output can get a body suffix. Confirm the folder from the report. Omit `npc` entirely for players because the helper treats even a nonempty string like `npc=0` as true.

- **Editable lab** — `output/character-lab/clothes/ID/garment.json` and `garment.bin` with their maps. Cards are 240×320 under `thumbs/clothes`.
- **Baked player** — `output/character-lab/pieces/ID/piece.glb`, `piece.json` and extra `dye-NAME.glb` files. Check initial and alternate dyes in the baked viewer. Verify layer fit with the same body and wardrobe, then move the body controls and inspect all distance levels. The bake is intentionally reusable across outfits.
- **NPC** — `output/character-lab/npc/pieces/ID/piece.glb` and `piece.json`. Inspect the real six-body comparison, then an exact recipe and its total cost via [the NPC guide](npc.md). For head pieces verify any face-follow postprocessing. Specialized families such as Watch armour require their own coordinated bake.
- **Item picture** — `node tools/characters/clothes/items.mjs ID shoot` takes source photographs only. Without `shoot` this tool can generate new art and produce a 256×256 WebP. Use that route only if requested and authorized. The baked chooser reads `output/character-lab/items/ID.webp`. A lab card, an item picture and the game atlas icon are separate assets.

## 6. Integrate only to the agreed boundary

**Baked review.** Start on the requested person in the approved outfit. In `characters/game/main.ts`, compare the selected `who`, recalled `look.clothes` and baked `usual` list before testing. If a retired look reappears, correct the stale preview or chooser list without overwriting saved choices. Check fresh defaults separately.

The wardrobe needs a hero with `wears` and `figure`. A main-character bake uses `hero:true` and `apart:true`. A fixed merged outfit has no chooser. Neither replaces the NPC kit's separate light pieces. `readyFor` in `characters/game/wardrobe.ts` reads `/made/pieces/` and filters by `piece.json.on`. Its `kinds` list groups slots. Refresh that page after the bake. In `characters/game/panel.ts` keep the right panel's collapsible picture grid, worn summary and scroll position. Check the picture against its ID, click to equip, change dye, click to take off and confirm restored base coverage. Keep the left stats accessible.

**Player wardrobe.** Reconcile the approved list with the actual catalogue, including modern pieces and older remapped items. Resolve item and colour through `data/village/wardrobe.json`, including `also` components. In this checkout a jacket can use game slot `back` and garment slot `over` so it can sit over a shirt. A skirt in game slot `legs` can carry tights and a thigh strap via `also`. Use a common unprefixed garment name in the wardrobe. Check each promised fit. `src/player/people/People.ts` prefixes men's cuts and silently omits any component absent from `cuts` in `public/people/index.json`. The packer allows one-fit designs, so a successful pack can still leave a player without the item.

**Packing.** `tools/characters/game.mjs` reads the chosen dyes and base garments, checks missing files and builds all of `public/people` through a staging directory. It compresses separate garment colours with a 512 ceiling, even when local source bakes are larger. Verify the intended contrast at delivery size. Run `tools/characters/queue.py heavy npm run people` only with the complete required player bakes and wardrobe present. The job replaces the previous player directory, preserving crowd files it finds. Check compressed pieces, dye files, versions and `index.json` together. For size requests compare equivalent dressed sets, keeping source bytes, transfer bytes and GPU memory separate. Count alternate dyes and movement files separately. Compare the same pose and light on a patterned cuff and a frayed edge at final resolution.

Run [check_wardrobe.py](../scripts/check_wardrobe.py) from this skill folder with `GAME` pointing at a local checkout. To catch a whole family missing from the catalogue, take `garment=dye` pairs directly from the approved list of equippable cuts, without the male prefix. Each pair selects every matching wardrobe item, even when found only in `also`. Numeric IDs check a particular mapping. These examples cover a modern jacket, the pleated skirt bundle and the light Watch rewards.

```sh
python3 scripts/check_wardrobe.py woman jacket-red=red black-tights=black 48003 48004 48005 --root "$GAME"
python3 scripts/check_wardrobe.py man 48003 48004 48005 --root "$GAME"
```

This read-only check needs `data/village/built/catalog.json`, the wardrobe and the packed `public/people`. Each listed item is independent. Exit 0 means the effective catalogue slot from `slotOf` in `src/adventure/catalog.ts` and the wardrobe slot agree and each mapped piece and selected dye has files under the indexed version for that body. Exit 1 identifies an unavailable item or component. Exit 2 means invalid arguments or unreadable shared inputs. It does not test combinations, geometry, grant state, server sync or what a browser has loaded.

**Ownership.** Verify the requested route to acquire the item. For an authorized grant confirm the environment, character, server catalogue, bag capacity and existing gear. Preserve possessions. Read the saved state back after the change and list equipped, stored and missing pieces separately. Adding a command or packing a wardrobe alone adds nothing to a bag. For a multi-piece quest reward, check that it can still be collected after freeing space. See [interactive items](../../interactive-items/SKILL.md) for rewards and equipment, and [networking](../../spacetime-networking/SKILL.md) for server changes.

**Crowd.** Update the intended job or saved NPC recipe. `tools/characters/crowd/take.mjs` takes baked people from the running NPC lab and clears its working crowd folder first, even for a subset. Use a subset only for a study. Rebuild the full cast for delivery. Verify the full face library and outfit inputs before the authorized `tools/characters/queue.py heavy npm run crowd`. Serialize with `npm run people`. Inspect the packed actor under game light. See [creating NPCs](../../creating-npcs/SKILL.md) for casting and streaming.

**Verification.** Use `node --experimental-strip-types --test tests/npcs.test.ts` for changed NPC jobs. Select `tests/character-layers.test.ts`, `tests/people.test.ts` or `tests/people-light.test.ts` for the corresponding contracts. For shared code use the appropriate project type check and game validation. For runtime changes check first appearance, equip, swaps, actual movement and combat when in scope. The first dressed preview has its own lighting. Follow `src/lobby/Stage.ts` through `warm` to `People.prepare` and `People.rehearse`. Ensure the intended bodies actually draw behind the loading screen. Compiler completion alone misses first texture uploads and driver work. Record loaded program count, any new variants or hitch, and compare like-for-like loading cost. New garment data should normally reuse existing materials. Distinguish a completed generation job, an inspected pose sheet and a verified game change. Confirm concurrent writes have finished before capturing final evidence. If the requester reserves playtesting or says to stop after code or export, leave that step to them and state exactly what remains unverified. Do not release from this workflow.
