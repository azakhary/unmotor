# Casting a readable street

[Choose people before parts](#choose-people-before-parts) · [Cast the role](#cast-the-role) · [One baker, then a street](#one-baker-then-a-street) · [Two pilots who could be brothers](#two-pilots-who-could-be-brothers) · [Local filming companions](#local-filming-companions) · [Fast fault isolation](#fast-fault-isolation)

Use this with the [workflow](workflow.md). Paths in backticks are relative to the game checkout. In the examples, set `NPC` to this skill's directory. The supplied checker works offline with Python 3. It never starts a server or edits the cast.

## Choose people before parts

**Replacing existing people.** First make a contact sheet of the current bodies beside the intended designs. Trace `data/<city>/people.json`, `data/village/*/folk.json` and `data/characters/crowd.json` through the actual packed draw. Label jobs, ages, builds, hats, facial hair, heights, poses and mismatches. Count roles, unique models and instances separately. Include children, elders, enemies and special actors such as pilots and clerks. Some have separate clips or loaders. List any exceptions before promising a complete replacement. Keep the existing cast usable during review.

For a kit redesign, compare a bare profile, the painted head and the dressed actor under the same light. Check facial relief, linework and shading separately. Map the missing types to a small set of editable controls, baked shapes and reusable pieces. On a shared machine, inventory and design while other heavy jobs run. [Coordinate the bakes](../../working-locally/references/workflow.md#coordinate-the-machine) before launching a batch.

**Proposing a crowd.** Read the place plan, opening hours, venue list and latest approved street image. Check existing costumes for reusable shapes. Include workers and customers, ordinary locals, visitors from other towns and a few memorable individuals. Adapt to the setting. For example, a port can mix visiting tailors' brass fastenings with local waterproof cuts. Use the [reference workflow](../../generating-references/SKILL.md) with the supplied art. Here is a sample brief for one batch.

> Use the street image for colours and the wardrobe sheet for existing cuts. Match the rendered villager's proportions, face shapes, fine ink and stepped cel shading. Paint five distinct adult night-market visitors. Show a different build, stance, hair mass and job cue on each. Include a visitor wearing inland tailoring with a local rain shell. Full figures on one baseline, equal scale and plain ground. Keep hair, boots, bags and tools clear of the neighbouring figures. Leave numbering to the layout.

1. **One selection image.** Cut out individuals from every batch. Remove near-duplicates across batches, especially outfits distinguished only by dye. Check that a long prop or hem stayed with its owner. Mix the survivors into **one** large zoomable grid without category rows. Add legible unique numbers in layout and keep a number-to-source index. Include any street composites separately. If the user is picking, show the grid now and wait.
2. **Lock the selection.** Record whether the numbers mean keep or drop, resolve ambiguous marks and repeat the chosen count. Keep the original numbers through crops, recipes, images and handoffs. Give each reviewer the same selection and full-resolution cuts. A rejected person must not reappear as a new commission. If a replacement changes an existing pick, keep both versions identifiable.
3. **Four separate parts boards.** Show the selected crop beside the closest existing part or lab trial. Label each part with an ID, all wearer numbers, stock ID and proposed treatment. When asked for proposals only, stop here before new models, bakes or game edits. A decision on the people alone does not approve a requested second review of their parts.

| Board | Compare against the kit |
| --- | --- |
| Hair | Group by crown, fringe, length and tied shapes. Dye changes reuse the cut. Check the silhouette under the actual hat. |
| Faces | Match head profiles and region swaps, then brows, lids, lips, beard and moustache shapes. Identify the exact feature the kit cannot reach. |
| Bodies | Show existing `build`, `frame` and `stoop` trials at one scale. Separate surface details from body shapes. Only propose a new base if the proportions cannot be reached. |
| Clothes and accessories | Split the look into layers, footwear, rigid pieces and carried props. Compare front, side, length, fastening and fit. Several colours of the same coat need one cut. |

Classify each as **in stock** (including dyes), **small change** to a family, **light NPC version** of an existing player design, or **new shape**. Preserve standout single-use silhouettes when they matter. A light version gets its own ID and need not return a retired item to the player's wardrobe.

Finish with a row per pick, for example `17 · pier courier · H2 · F4 + moustache · B3 · C1/C5/C8 · parcel · dusk`. Check the set of row numbers against the locked selection, then check each row against all four boards. Use an explicit “none” for an intentionally absent part. List missing pieces, shared pieces by wearer count and uncertain fits. In `docs/concepts/goon/people.md`, one short jacket served six different looks. The document's design notes are useful even without the original local sheets.

After approval, build reusable pieces first. If parallel work is requested, split by part family with one owner for registration and final packing. Stage one representative before repeating a new technique. Pair **reference and result** at matched scale for each pick, with a face crop and a full view. Name temporary substitutions and preserve any separate review of the technique if the owner asks to put the cast in sooner.

## Cast the role

For each important speaker read the lines, job, choices and actions. Note what this person wants, how they react under pressure, and the first impression to convey. For a homage, check the source scene or description and map the dramatic function to an original resident. Respect specified traits, age and presentation. Compare the actual rendered head, dialogue picture and posture to that brief. A face is an artistic choice, never evidence of someone's personality.

For example, a veteran who quietly admits a stranger at his own risk might keep a tidy moustache, level brows, a restrained smile and a relaxed stance. A suspicious subordinate in the same coat might lean forward and narrow the eyes. Show both with the same lens and lighting. Ask a reviewer which signal reads and why. Keep convincing faces. Stage only mismatches beside the originals, try a nose, jaw, brow or mouth change first, and inspect a neutral open-eyed frame before replacing a portrait. Preserve approved paintings.

**Ranks and uniforms.** Show authority through what people control. A sentry inspects a pass at a shuttered checkpoint while the armed watch patrols the yard. Give recruits and officers a visible family resemblance and distinct silhouettes. Show labelled variants on the same wearer beside an in-game style reference. After the requested selection, compare the [uniform](../../fitting-garments/references/field-guide.md#watch-uniform) in the reduced NPC bake and, if earnable, as separate player gear. Check that the collar clears the jaw in profile and when seated, lies flat in back and leaves the badge visible under heavy gear.

**Meeting and return.** Establish why a visitor would make the journey, why this particular guide helps, and what remains locked. Mark the actual walk-in entrance, inner threshold, guard post, guide's first meeting, daytime seat and home separately. Check the source routine and the handoff from the previous town. A contact on the left of the wrong entrance is still lost.

For a familiar route, use the [measured map comparison](../../designing-quest-routes/references/gated-hubs.md) before assigning coordinates. Show both maps at the same scale facing along the arrival axis. Compare distances to the gate and a second landmark such as the arena. Account for every displaced post, shift and quest stop on the [site plan](../../building-cities/references/field-guide.md#compare-the-walk-before-moving-a-town). If approval is requested, stop at the marked plan. After implementation check the actual climb and return in both quest phases. Give the player a landmark, time and direction in the handoff.

## One baker, then a street

Start with the [Dawn baker recipe](../assets/dawn-baker.json). This is a new variant of the trade in `data/characters/npcs/baker.json`. A pale cap and apron read as one pair from across the street. A blue work shirt separates the sleeves from the apron. The red strap stays recognizable behind a counter. The rounded cheeks and projecting nose identify him in dialogue. All the parts already exist. Compare `baker-woman.json` for the matching cuts on the other body.

1. Check `characters/npc/professions.ts` for the job, the allowed ages and which garments have alternatives. Use a saved recipe to make one named person. Change the profession when the whole trade needs the change. A seed can repeat while the catalogue stays fixed. Save the result before changing the catalogue.
2. Run the [stock checker](../scripts/check-stock.py) from the game root.

```sh
python3 "$NPC/scripts/check-stock.py" "$NPC/assets/dawn-baker.json" data/characters/npcs/baker-woman.json
```

The checker reads the two source catalogues, the face binary dimensions, the body and marks files, explicit garments, their intended body and the dye names used for colour and transparency. With only the source tree available, add `--source-only` to validate saved head and mark IDs, check child/adult region consistency and list requested pieces. It flags duplicate pieces and notes any eye or mouth drawings ignored by a child's head. An absent generated folder means the local kit is incomplete. Check its availability before designing replacement clothing.

3. In an isolated NPC Lab (`npm run npcs`), use a scratch recipe and `await lab.show([recipe])` in the lab's developer console. The screenshot tool also accepts a list of recipes. Here the expression comes from a trusted JSON file, serialized before use. The wrapper evaluates JavaScript in the page. Review any other expression first. It requires the checkout's browser automation setup. The manual alternative is to inspect the same recipes with the lab controls.

```sh
recipes=$(node -e 'const fs=require("node:fs"); console.log(JSON.stringify(process.argv.slice(1).map(p=>JSON.parse(fs.readFileSync(p,"utf8")))))' "$NPC/assets/dawn-baker.json" data/characters/npcs/baker.json data/characters/npcs/baker-woman.json)
node tools/characters/npcs.mjs dawn-front.jpg "$recipes" '{"cols":3,"turn":0}' dawn-walk.jpg "$recipes" '{"cols":3,"turn":150,"move":"walk","time":0.35}' dawn-faces.jpg "$recipes" '{"cols":3,"turn":32,"face":true}'
```

Use fresh output names. The manual console equivalent for an assortment is `await lab.sheet([1,2,3,4,5,6].map(n => lab.invent('baker', n)), {cols:3,turn:0})`. Inspect for blank cells, console errors, the nose in silhouette, hair under the cap, a floating apron strap and a thigh through the apron in stride. The sheet helper catches failures per cell. The CLI reports weights only for the first 40 subjects. A successful command alone can hide gaps.

4. Read **Near / Middle / Far** on the assembled character. The targets are **8,000 / 5,150 / 2,600** triangles, **38** moving joints and **8** draws. The lab flags values above 102% of target. The draw row shows the maximum across people, so isolate one recipe when measuring it. The five explicit garments in this example measured 848 + 406 + 688 + 512 + 440 triangles on a local bake. Hair and moustache added 1,599 + 150. Skin hidden by clothes, additional base layers and level-specific simplification all affect the total. Re-read counts from the local files. The checker reports part counts only. It cannot evaluate implicit layers, vertex order, actual shader coverage, loose-fit collisions, unregistered jobs, photos, prints or pack membership.
5. Save under a new slug when the appearance is ready. Tie it to a specific role through `data/characters/crowd.json` and the correct city's roster or village assignment. For a second resident wearing the same geometry in different colours, prefer an existing palette path. Confirm the intended body in a packed scene after the place loads, including a revisit. A substitute body can appear during streaming. A new appearance alone does not place a person, create dialogue, or provide a schedule. See [quest writing](../../writing-quests/SKILL.md) and [place loading](../../streaming-places/SKILL.md).

## Two pilots who could be brothers

Read `data/characters/npcs/pilot.json` and `airplane-pilot.json` together. Both records say `job: "pilot"`. Only the helicopter pilot is in the dedicated `pilots` list. Verify routing against `crowd.json` before assuming identical behaviour.

| Decision | Helicopter mechanic | Airplane pilot |
|---|---|---|
| Family cues | White hair, heavy brows, goggles, moustache | Repeat these at a different scale and angle |
| Shape from afar | Weight 0.75, belly 1.15, legs 0.93, head 1.07 | Weight −0.6, height 1.03, trunk 0.94, limbs 0.93 |
| Close reading | `npc-old` with a round nose, laughing eyes, smile 0.5 | `npc-long`, old-heavy eyes, downcast mouth, brows 1.8 |
| Reuse | Plain shirt, overalls, duty belt, gloves, boots, cap | Plain shirt, existing balding hair and full brows |
| Distinctive kit pieces | `walrus`, `man-goggles`, teal neckerchief | `drooping-moustache`, flight jacket, scarf, pilot cap and goggles |

The useful investment was a few interchangeable pieces. The walrus moustache and the brass goggles became reusable parts. The airplane jacket needed slimmer sloping shoulders and sleeves, keeping the gathered cuff. A bulky scarf swallowed the collar. One close wrap, fuller at the front, exposed both sides of the ribbed collar. Look at the back separately. A collar can still disappear there. An apparent lighting defect disappeared on this character after reshaping the shoulder. Check another person under the same light before changing the shared light.

For an additional original concept, request only the missing visual evidence through [reference generation](../../generating-references/SKILL.md). A useful brief follows.

> One adult dockside air mechanic in retirement, a barrel-shaped torso and short legs. A pale canvas bib overall, soot-blue neck scarf and a broad copper visor pushed onto a low cap. Repeat the same person at the same height in front, true left profile and back views, orthographic, boots on one baseline, hands apart from the belt. Large flat colour blocks, restrained shadow shapes, thin ink edges. Keep the silhouette readable at 180 pixels. Show how the visor straps cross the cap. Plain neutral ground, no lettering.

Use the sheet to choose stock first. If only the visor is missing, request a matching detail of its front, hinges and back strap. Fit each rigid lens as a unit on `hold`. Use the `clips` slot where appropriate. The rigid attachment correction can move the piece as the head changes. A clip does not flatten hair. Check the exact hat and hair pair. See [garments](../../fitting-garments/SKILL.md) for making a missing cut and [hair](../../making-anime-hair/SKILL.md) for the hairstyle.

For the mechanic, test `invite`, `wipe`, `look`, `inspect` and `fly` on his real body. Check the rag against the glove, headgear against the cockpit, and both hands through the whole control movement. `tools/flight/pilot/motion.mjs` poses those clips at pack time. `src/flight/pilot/controls.ts` also drives the vehicle. A motion-only change can use `node tools/characters/crowd/pack.mjs` with complete existing inputs. A recipe change needs a fresh take.

In `src/main.ts`, call `lightFolk` before `createTravel` constructs the pilots. Compare the pilot with an adjacent character in the same sun. If he skips out of the cockpit, watch [the same departure from the ground and cabin](../../building-transport/references/aircraft.md#the-helicopter-a-pilot-flies). Keep the root transform and lean tied to the aircraft on every moving frame, even when distant limb poses skip frames.

## Local filming companions

For an explicitly temporary, original companion, keep the character local to the developer's screen, outside world schedules and release packs. `src/dev/BuddyCheatCommand.ts` provides `buddy` (toggle), `swap` (cycle) and `buddy stop` (dismiss and clear the saved selection). Check [the intended origin and mode](../../working-locally/references/field-guide.md#pick-an-origin-and-mode-deliberately). An offline playtest can miss failures in local online play. An enabled companion returns on refresh at that origin, so another toggle can dismiss them.

For a supplied original character texture, prove **one** on the intended sculpt first. Match the expression with hair clear of the face. Compare front, three-quarter and side views. For a broad chest start with `build.shoulders` and `build.muscle`. Increasing `weight` also rounds the belly and cheeks. Check the dressed profile and preserve the approved face.

Keep inputs under `output/character-lab/npc/photos/`. In `tools/characters/photo_face.py` align the lip contact line to the mesh opening and carry the colour onto the inner surface. Check teeth and both mouth corners. For streaks on turning cheeks, match the broad shadow and skin tone before feathering the edge, preserving fine detail. Inspect both profiles. `characters/npc/photo.ts` loads the resulting maps. The `photos` mode of the take and pack tools uses separate output and still reads the existing public manifest and ordinary pilot and lake clip inputs.

For side-stepping or oscillation on a straight run, inspect `src/dev/buddy.ts`. Use the player's smoothed displacement for the following target, then turn the companion toward **its own actual travel** by the shortest angle. Camera aim and resting gaze must not steer a moving body. Use the player's clips from `tools/characters/crowd/hero.mjs` in the companion pack. Preserve foot phase across walk, run and sprint. Keep a short hold and distinct speed thresholds for switching up and down so one slow frame cannot restart the gait.

Settle beside the player and keep position through small framing adjustments. The current 1.8 m resting offset and 4.8 m restart distance leave about three metres to move directly away. When testing is in scope, run side by side at several speeds and headings, rotate the camera, stop, reposition and resume. For code only, stop your recording and disposable world and report any unverified movement.

## Fast fault isolation

- **A colour has no effect.** On a sampled bake the straw hat had a mesh part named `band` with dye `trim`. A recipe supplied `colours.band`, which never reached the part. Use `colours.trim` for that bake. Check `piece.json` again after changing a garment. Palette preset names and mesh names can both differ from dye keys.
- **Hair missing or spiky.** Men's recipe `hair.style: "short-crop"` resolves to `man-short-crop` in light stock. The beard ID is used verbatim. Other hair resolves from the corresponding body bake. Check `lightHair` in `characters/npc/person.ts`. For broken angular locks, use [the hair workflow](../../making-anime-hair/SKILL.md) on one simple cut first. Compare deliberate curved masses, tips, highlight and normals on a still head, then in motion. Get any requested approval before scaling. Crowd hair follows the head. Reusing a style for players needs its own registration and movement checks.
- **Face looks generic.** Compare region IDs against the current sex's `characters/npc/faces.json`, then marks in `marks.json`. Region choices move geometry. Marks choose linework. After a body rebake, recreate both geometry deltas and the marks atlas. Matching file sizes only show that the binary has the expected layout. Check nose, eye and mouth alignment on a smiling face too.
- **Sleeves collapse or shoes turn inside out under trousers.** Compare dressed and undressed layers of the garment. In one repair the projection search travelled straight through a limb, pulling a shoe by 97 mm. Limiting the search to 3 cm below local skin removed that pull. Inspect `characters/game/layers.ts` and `tests/character-layers.test.ts` before widening every shoe. For spikes through a hat band sample along long locks, since both endpoints can clear the brim.
- **The miller looks like the elder.** Compare the intended name in `folk.json` with the compiled body kind and palette. Find the name in the loaded `crowd.kinds`. A hand-written enumeration can be in a different order from the binary. Trace the draw range back to the packed model independently, as in `tests/village-bodies.test.ts`. The render checks can skip when the manifest is absent. Inspect neighbours too. A correct portrait proves only the portrait.
- **Lab is right, game is wrong.** Follow recipe slug → crowd list → pack selection → manifest → visible body and palette. Confirm a new take was written and the intended place loaded. `tools/characters/crowd/look.mjs` uses `line` for city bodies and `folk` for villagers, alters the scene and can load extra packs. Use a separate clean session to verify streaming and real activity. If the timeline shows a full street but the picture is empty, check clock, weather, scene visibility and any playtest suppression before adding residents.
- **Good still, broken job.** Check the exact packed clip, grip, prop and work surface at contact, plus the recovery and loop. See `src/village/bodies/names.ts` for strike phases and offsets. If several people crouch or curl one wrist in the same idle, compare the shared clip and skeleton in `tools/characters/crowd/motion.mjs` before altering each body. For route, interaction or server changes, first follow [networking](../../spacetime-networking/SKILL.md), including the public BitCraft source review.
