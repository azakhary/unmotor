# The room behind the window

[Find a specimen before changing the generator](#find-a-specimen-before-changing-the-generator) · [From one camera to nine seeds](#from-one-camera-to-nine-seeds) · [Check a venue against its use](#check-a-venue-against-its-use) · [Fit the household, then let it tell a story](#fit-the-household-then-let-it-tell-a-story) · [Model one reusable prop](#model-one-reusable-prop) · [Doors and lift landings](#doors-and-lift-landings) · [Two regression walks that caught real defects](#two-regression-walks-that-caught-real-defects)

Use the [workflow](workflow.md) to trace the implementation. Use these cases when the planner fills the space but the place feels wrong, or a lab pass disagrees with a walk in the game.

## Find a specimen before changing the generator

Run [find-room.mjs](../scripts/find-room.mjs) from a trusted game checkout with Node 22.18+, the game dependencies installed and `SKILL_DIR` set to this skill's directory. It imports `interiors/catalog.ts` and `interiors/state.ts`. No running lab, database, scenery rebuild or account is needed for the search. It writes JSON to stdout only.

```sh
node --experimental-strip-types "$SKILL_DIR/scripts/find-room.mjs" --type alder.house.12d --wealth poor --household painter --count 3
node --experimental-strip-types "$SKILL_DIR/scripts/find-room.mjs" --type alder.house.long --purpose workshop --count 1
node --experimental-strip-types "$SKILL_DIR/scripts/find-room.mjs" --place alder.loom-e.52 --piece shelf
node --experimental-strip-types "$SKILL_DIR/scripts/find-room.mjs" --place reed.inn --piece reedBed
```

- **Generated sample.** Defaults are Guild House, the type's home city, modest wealth, seed 1 and nine consecutive seeds. Use `--city`, `--start` and `--count` (1–100) to change them. Select a low count for a tower or Long House. Requested household and purpose reach the planner as lab overrides, then the helper inspects the resulting residents. A forced sample proves feasibility, never prevalence. For natural selection omit the household and purpose and inspect what came back.
- **Real placement.** `--place` takes a placement ID from the checkout. Only `--piece` can accompany it. It uses the actual plan, including authored seed overrides and street rules. Names for `--piece` are exact `Prop.kind` values, including older fixtures. The search covers `plan.rooms[].props` only. A decorative submesh, door leaf, separate fixture or cellar outside that array may be present in the game despite zero matches.
- **Interpretation.** Exit 2 means no matching rectangles in the selected range. Record `planKey` and check `lacks` even at a real placement, where the lab can return a blank `caveat`. Read `caveat` for an incompatible request. A room can use several rectangles. Each row is one span, indexed within its floor. Group by sample, floor and room before counting spaces. Group by sample and dwelling to count residents' units. A shared hall may have no dwelling at all. The URL scopes a whole flat when possible, so several rows can legitimately share one query.

In this checkout the first painter result was `?wealth=poor&show=flat-8&household=painter`, a shared layout whose living area carried a straw bed, small stove, crate table, easel and stool. The first Long House workshop was `?type=alder.house.long&floor=0&show=flat-1&purpose=workshop`. It contained a cobbler's bench even though the room kind was `living` and the layout `studio`. Filter by **purpose** to find a workshop. Room kind describes the space, layout describes the plan, household identifies the occupant. For the real Guild House, the ground-floor shop returned `?place=alder.loom-e.52&floor=0&show=flat-1`. Recompute after edits.

### An inn the building draws itself

Use a real placement for a bespoke shell. The lab's synthetic placement prefix can fail to select the regional planner. In the Reed End example the search returns four upstairs guest beds, each in a different bedroom. These are usable fixtures with no resident unit implied. The helper omits the lab query for `layout: 'forge'` because `interiors/model.ts` refuses these layouts. Check the approach and use the bed in the game.

Trace `src/kit/regions/reed/inn/plan.ts` for the front opening, porch, stair and guest-room measurements. The taproom floor is 0.9 m above the pivot and the guest floor is 4.15 m up. In `solids.ts` compare the visible bed, blocking box and the `reedBed` prop. In `rooms.ts`, the building registers its own drawn plan and binds the prop to the lying pose with an explicit pillow offset and reach. The local room pack reaches the game via `src/places/reed/rooms.ts`. For a new inn, derive all three representations from one set of measurements. Check the porch from both directions, climb without jumping, verify each pillow and exit space, and ensure a player on the floor below cannot claim the bed.

## From one camera to nine seeds

For a proposal, start with the current game views and a floor plan to scale. Mark the swing, standing space, windows, stairs, existing props and sightline from the door. A long low block should show its full hall and both stairs. A tall one needs a vertical section showing the lobby, setbacks, served floors and lift core. Check before suggesting that adjacent buildings merge. Their floor heights, street grade, party walls and existing addresses must permit the connection.

For an indoor report, lead with a view inside the affected room. Use the street for orientation. For boards, `tools/boards/locations.mjs` and `rooms.mjs` match world XYZ to the plan, floor and room bounds. Keep the eye inside the walls with a clear line to the marker. Check `review.json` for uncertain matches. Use two angles in a tight room before widening the lens beyond the tool's 46–63° vertical range. An outside board can still describe an indoor problem.

For requested art studies, supply approved style images and current views of both the room and the exterior at the same address. Pair the design for the room with its street entrance. Show one representative pair for approval when requested before making a batch. Revisit that pair at player height once built. For stair studies, frame the rail in profile and the tread edges in grazing light. Compare the rounded silhouette, normals, grain and wear with the actual woodwork in `stairway.ts` and `balustrade.ts`.

1. Start or reuse `npm run interiors` and append an emitted query to the root of the lab on port 5191. Save a cutaway showing entrance, room footprint and windows together. Rotate with Q/E and check diagonal views as well. The lab lowers *tagged wall faces*. A hanging sheet that vanishes with full walls can be an untagged lining or corner cap. Inspect `interiors/cutaway.ts` and `tests/interior-lab.test.ts` before cutting new holes into game geometry.
2. In **Nine seeds**, compare the same household first. Then clear that override and vary wealth and city separately. A row of identical plans with new colours still reads as repetition. Compare partitions, entrance sightline, furniture groups and the way occupants use light. Select **Real building** to return to actual placement rules. **Props** is good for checking proportions and silhouettes across tiers. The shelf has different illumination from the furnished room.
3. Double-click a floor or use **Walk inside**. Check eye-level legibility, pan back toward the entry, cross a landing and inspect where a player would pull out a chair. Lab walking is a camera review. Test game movement separately. Press Escape to return. For a reproducible note, select the object, record what it blocks, and use **Save note with picture** if writing feedback is appropriate. The lab saves settings and a JPG in `interiors/feedback/`. Reopening reruns the current planner. The old picture is the baseline. A red reload banner leaves the previous image visible, so confirm it clears before judging a change.
4. For art direction, supply the actual eye-level image and measured cutaway to [generating references](../../generating-references/SKILL.md) when authorized. A useful edit brief is *Keep this camera, window apertures, floor area and uninterrupted route from the landing. Put the painter's stool and easel at the side light. Show mended upholstery, a hand-worn rail and rubbed stair nosings, using broad marks visible at three metres. Put bright colour on one canvas. Keep the bed behind a screen and the doorway clear.* Reject images that invent a wider flat to fit everything.

## Check a venue against its use

Describe the activity, audience, sightlines and upkeep separately. For Goon City, keep adult nightlife prosperous and well maintained. Give a private booking room a screened approach, a shut door and privacy from the street. Keep crowds out of private rooms and family scenes out of nightlife studies. Use stage lighting, fittings and circulation to distinguish a club from a generic spa. Extra grime changes the apparent wealth of the venue. When a motif is rejected, retire it from the name, signs and queued studies too. Keep the stable ID.

Check `data/goon/sites.json` by address. In this revision 36 of 72 `commercial` sites are `For rent`. Homes and civic services stay out of that denominator. Recount after a conversion, remove the outgoing business's props and signs and refresh the matching plan and pictures. Check any directory or search against what the player can find. In `tools/goon/check-rooms.mjs`, compare `report.cabinets` by site with `machinesIn(plan)`. Each casino needs reels, each prize shop claws and capsules. Check that each theme is recognizable from the entrance and that a player can reach the controls. Count venues separately from machines.

## Fit the household, then let it tell a story

The initial Alder rollout proved shared entrances and stairs. Its repeated flats still looked alike. The improvement came from separating shell, layout, purpose, household and means. Start from the painter case above and trace the following owners.

**The shell.** In `src/interiors/plan.ts`, inspect `siteFor` before moving any lot. A named override may be pinned. A rural site can use its placement ID, a single-purpose registered building its asset, and ordinary lots the asset plus X and Z. Reordering a catalogue and relocating a building have different consequences. A new lab request goes through `planFor(item, wanted)` without replacing the normal cached plan. Keep overrides out of gameplay and server geometry.

**The flat.** In `src/interiors/homes/index.ts`, the caller provides the floor and outer walls, wall around the entry, deck and front door. Give the entry its own `to` ID and reserve `homeIds` consecutive IDs, currently eight. `fitHome` adds internal walls, doors, rooms, props and solids. Send window centres along X for faces 0/2, along Z for 1/3. Mark glazed doors explicitly. Supply actual lining thickness and an annex if space wraps behind the stairs. Let `homes/frame.ts` normalize the footprint once. Mirroring only the furniture leaves the door and lights on the wrong side.

**The occupant.** In `homes/households.ts` the painter has relative odds 2, 2 and 1 across poor, modest and rich. These are weights among eligible households. A poor painter keeps a recognizable work group, even if the double easel and wall gallery cannot fit. A new household needs a small identifying group, an optional focal group in a large room and ordered alternatives for the living or work area. Sketch this as a recipe before writing a new model.

| Constraint | Example to adapt | Reason |
|---|---|---|
| One prized possession | `desk('easel', 'cratestool')` | A matching seat occupies floor space. |
| Window work group | Try `row(['easel', 'easel'], .7, 'window')`, then `row(['easel'], .7, 'window')` | The smaller option preserves work and access. |
| Wall decoration | Try three pictures, then two via `gallery` | Keep the fixture clear of the door head and window. |
| Large room | `workplace('easel', 'canvases')` or a centred desk | Occupy the interior only when circulation survives. |

**The placement.** In `homes/fit.ts` a group has an along-wall span, outward depth, approach depth (`reach`) and a preferred location (`spot`). `row` joins side-by-side solids with a 3 cm default gap. `desk` reserves a turned chair 5 cm beyond the bench. The fitter rejects occupied lanes and required use space. Its window test rejects tall furniture over 0.99 m within 0.5 m of an overlapping window and keeps 0.75 m clear at a glazed door. A window preference still has to satisfy that test. For large freestanding arrangements the current `WAY` and `CIRCLE` constants are 1.2 and 2.5 m. Read their uses before changing either. A smaller alternative is often sufficient.

**The smallest home.** Test an occupied hut separately from an apartment. Trace `purpose.ts`, `country.ts`, `countryGoods.ts` and `purposeRooms.ts`. A decorative set can fit easily while leaving no bed. Reserve a viable sleeping place before optional purchases, keep its approach clear, then check the final props for an actual bed or mattress. Do not assume the first living rectangle has it. Check the whole dwelling, including an upstairs bedroom. For a poor hut try a straw bed, pot stove, crate table and stool. Never solve that case by adding beds to barns, offices and empty leases.

**The fallback.** `homes/moving.ts` tries the poor kit alone for a poor home, modest then small for modest, rich then modest then small for rich. The early build let richer pieces appear in poor samples. Check the final props and the effective home style, especially fallback groups. Preserve the essentials. In the bath, tentative tub arrangements roll back if the remaining fittings fail. After six such attempts the essentials can go alone. Reuse that bounded pattern. Do not retry until success on the first frame of entry.

**Non-homes.** `setUp` in the same file uses `purposeRooms.ts` needs before optional wants. Early benches were lost against distant walls in flats eight or nine metres wide. The revised fitter targets a point ahead of the player, attempts a freestanding focal piece where the main rectangle exceeds 28 m² and clears circulation, then falls back against a wall. Check the first view from the door. A workshop needs tools and storage, an office a work surface, seat and filing, a studio an easel and canvases. See the executable alternatives in `tests/interior-purpose.test.ts`. Counting every unit as a bed overstates housing.

## Model one reusable prop

A useful commission contains a key, role, width along the wall, depth into the room, height, front direction, use space, solid or soft behaviour, eligible styles, palette, reference and a close view in its room. Give each model one owner. The planner controls position, rotation and gameplay bounds. Use [interactive items](../../interactive-items/SKILL.md) if an object can be operated.

**Example.** The reel cabinet in `src/interiors/props/gc03/casino.ts` is 1 m wide × 0.9 m deep × 2.05 m high. Its registration is `piece(.9, 1, 2.05, gcReel)`. The helper in `props/goonParts.ts` takes the across-room dimension first. In `props/living/shapes.ts`, the local stage faces +Z with its feet at zero. The standard piece frame turns ±π/2 into the room. That is why the numbers appear reversed. Keep trim and the control shelf inside the box. Derive variation from the supplied roll and venue. Share a working barrel or frame across venues and vary the crest, cloth, cabinet profile and palette. Recheck the controls after changing the front.

For a shared piece inspect `props/piece.ts`, the relevant collection and `props/index.ts`. Catalogue registration supplies a drawing. Role/wealth suitability and explicit planner wishes decide where it appears. A place-exclusive drawing enters through its furniture pack, e.g. `src/places/goon/furniture.ts`. Follow [streaming places](../../streaming-places/SKILL.md). Give a rug or wall light soft behaviour. A nominally soft wardrobe hides collision mistakes. Use bevels, edge highlights, gentle wood variation and compressed contact shadows before spending triangles on trim. Keep colour and baked illumination in the room mesh.

The living-prop tests exercise three wealth levels, both facings, ten seeds and fits of 0.88, 1 and 1.12. They check bounds, overlapping faces, degenerate triangles, deterministic output, seed/style variation and rotation about the intended pivot. Targets there are 150–500 triangles and up to 900 for designated showpieces. Inspect the relevant family's tests before applying these to a different collection.

## Doors and lift landings

First identify the surface. Compare the real street model, the same opening viewed from inside and a moving leaf at two angles. Leave the collision and network path alone when the defect is solely the paint.

| Symptom | Early check and repair |
| --- | --- |
| A purple door on a green building | Trace `doors/facade.ts:facadePaint`, then `doors/kinds.ts:lookOf` and any `Special.paint` or `door` override. Sample the completed bay and its neighbours. If the frame itself clashes, correct both at the exterior source. For a stone surround take a real joinery accent elsewhere on this façade. Check shop, rear and residents' leaves separately. |
| A penthouse has a service door in a corner | Look from the lift at the actual landing. For a requested central entrance, align the opening with the usable approach and give the frame, leaf and hardware the hotel's own design. Trace `goon/gc03/homes.ts` from the unit number to its door and fitted suite. Preserve the unit key, wall returns and swing. Check for bespoke end entrances before applying a change to every penthouse. |
| Boards turn into a blank sheet or speckles as you approach | In `leaves.ts`, street leaves fade over `doors/models.ts:broadOf` at 28–34 m, then the broad pieces fade over a two-triangle panel at 84–96 m. Sweep both bands and their midpoints. Leave the coarser layer whole underneath and recessed. Match paint, wear, glass brightness and sun-facing side between levels, including the reversed second leaf. Check `doors/paint.ts` at dusk so outdoor leaves darken with the street. Compare colours in the same patch on either side of the blend before changing the dither. For draw checks count the **visible** instances. |
| Several little rooms appear in the door glass | Moving leaves show both sides. Use `doors/joiner.ts:glazing` with plain highlights or frosted fill. Reserve exterior room mapping for actual window apertures. |
| An arch or window outline shows through indoor plaster | Inspect the exterior side door, light, backing and reveal against the **inner** wall plane. `src/kit/regions/alder/houses/flanks.ts` keeps the deepest surface just 1 cm in, accounting for the leaf's own offset. Measure the thinnest instance of the family. Correct the recess there and keep the casing proud. Recheck mesh repairs across every affected place. |
| The lift has a frame and call prompt, but a solid wall fills it | Check the **lining cut** even if movement and row tests pass. `towers/core.ts` uses `WALL.front` from `towers/liftShaft.ts`. The +Z landing face in `runs.ts:openings` must be within 3 cm of `lift.z + lift.d / 2 + .30`. The sliding door plane at `.20` is different. A 10 cm error can close every visible opening. Use the shared wall and `HOLE` dimensions. A new orientation also needs an oriented cut in the renderer. |

From a trusted checkout, run [check-landings.mjs](../scripts/check-landings.mjs) on **placement IDs** with Node 22.18+ and the game dependencies. It checks each indoor stop for a matching opening in `facesOf(plan)`, reports the expected plane and actual wall planes for failures and exits 2 if a check fails or a building has no indoor stops. A missing placement or absent lift is an input error. It reads local plans only.

```sh
node --experimental-strip-types "$SKILL_DIR/scripts/check-landings.mjs" highgate.exchange goon.air
```

Inspect terminal roof stops separately. They lie on the final boundary outside the indoor face loop. Compare `goon/gc03/shell.ts`, `headhouse` in the exterior contract and `liftRows` in the server export. Verify the open cabin from the lobby and closed doors from another floor. Call, enter, choose a destination, turn around during travel, walk off, then call it back from a different landing. The destination must be prepared before exit and passing floors must stay inaccessible. Test roof access only on the serving shaft. A hole count cannot establish that either player can ride.

## Two regression walks that caught real defects

**Guild House → alley.** The opening survey found street furniture on 22 of 198 direct approaches. The actual doors were offset from nominal lot markers. Dressing moved 19 objects and omitted six tables. A downhill rear exit still needed a deeper landing. Test both directions against placed scenery, including one spot crossing a cell boundary such as `alder.loom-e.52`. Approach cold, open the street door, hold the threshold with another player, walk upstairs, reconnect and descend. A local two-player pass confirmed hold and close behaviour. The original cold build still took about 26 ms on the main thread despite cheap routine street updates. Check worker delivery, first visible frame, fallback frequency and retained sections on re-entry. For any SpacetimeDB changes follow [networking](../../spacetime-networking/SKILL.md) and inspect public BitCraft first.

**Long House → both stairs.** At `alder.mason-3.long`, the 50 m block replaced five short sites. Four corridor levels serve 9 + 12 + 12 + 12 flats. A mail unit overlap required separating the boxes. Two apparent lamp overlaps turned out to be fixtures on distinct nearby doors. Inspect IDs and world positions before removing detail. In `tests/long-house.test.ts`, each corridor exceeds 49 m in length, has 3 m or more depth and over 3.1 m clear height. The test checks a window per flat, unique ownership, travel up and down with W, room reachability and both corridor ends. Recheck the reverse turn in the live camera. An unobstructed movement capsule can still leave the camera staring at the character's head.

Run the focused checks that cover the change from the checkout root.

```sh
node --experimental-strip-types --test tests/interior-homes.test.ts tests/interior-purpose.test.ts
node --experimental-strip-types --test tests/props-living.test.ts tests/interior-lab.test.ts
node --experimental-strip-types --test tests/entrance-access.test.ts tests/long-house.test.ts tests/interior-streaming.test.ts
```

Finally inspect the same room through closed glass, from its threshold and inside in daylight and at night. A past transition showed a daytime room behind a warm night window. Verify the actual address and appearance through the fade. A lab screenshot alone cannot confirm streaming, daylight response or multiplayer movement.
