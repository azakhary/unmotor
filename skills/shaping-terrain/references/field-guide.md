# Read a cross-section before moving the land

Use [profile.mjs](../scripts/profile.mjs) to distinguish a bad height source, an old bake, a rendering crack and a perfectly good hill hidden by fog. The examples below are observations from one v2 bake. Re-run them on the candidate build. Use them as comparison points and expect them to change with the land.

## Take a survey

Run from a trusted Rivetland checkout with Node 22.18+ and its dependencies and baked `public/world` present. Set `TERRAIN` to this skill's folder. The helper reads the checkout's `src/world/WorldData.ts` and `Biomes.ts`. It starts no services and writes no files.

```sh
node --experimental-strip-types "$TERRAIN/scripts/profile.mjs" 2100 2720
node --experimental-strip-types "$TERRAIN/scripts/profile.mjs" 2068 2720 2132 2720 4
node --experimental-strip-types "$TERRAIN/scripts/profile.mjs" 15000 10000
WATER_GRID=data/water/physics.bin node --experimental-strip-types "$TERRAIN/scripts/profile.mjs" 7000 5200
WATER_GRID=data/water/physics.bin SERVER_DIR=server/generated node --experimental-strip-types "$TERRAIN/scripts/profile.mjs" 7000 4583 7000 4585 0.25
SERVER_DIR=server/generated node --experimental-strip-types "$TERRAIN/scripts/profile.mjs" 9185 8751 9186 8751 0.1
```

Inputs are start X,Z, optional end X,Z and optional maximum spacing in metres. Default spacing is 1 m. Endpoints are included. For an isolated alternate bake, point `WORLD_DIR` at the directory containing its index. Supply `WATER_GRID` only if its physics bake belongs to that world. The helper cannot establish that pairing from the physics file.

- Standard output is CSV. Height and horizon are the game's bilinear survey samples. Grade is the signed change in height divided by horizontal travel since the previous row, times 100. Convert a grade to degrees with `atan(grade / 100) * 180 / π`. A straight line yields only the slope along that line. Also measure across the route, along both shoulders and under wheel tracks.
- RGB comes from the nearest metre post, identified explicitly in the row. Region and possible wild plant are the enclosing 4 m plot's two nibbles. Vegetation transforms and later exclusions still apply. A blank plant does not imply an empty rendered field.
- Standard error reports the revision, extrema and checks. Every sampled cell is compared to all its adjacent cardinal neighbours along the entire shared edge, and to the horizon at coincident 8 m posts. Both signed heights and RGB must agree there. A mismatch exits nonzero and shows up to five examples. Read `heightMismatches` and `rgbMismatches` separately. If only RGB differs along a strip boundary, inspect paint overlap and edge antialiasing before changing the height source. Long strides may skip cells. This is a local audit, bounded to 20,000 intervals.
- Decks, stairs, rooms, camera collision, placed obstacles and rendered triangle planes are separate. Record the floor actually selected by movement before diagnosing a floating foot. If debug capture uses a teleport, include a continuous crossing too.

### Compare generated heights

`SERVER_DIR` enables the [packed grid reader](../scripts/server-height.mjs). It checks the world revision and extent in `world.rs`, then reconstructs `geometry::height` from `survey.bin` and the local patches using the checkout's current Rust grid format. The CSV adds `server_m` and `client_minus_server_m`. Differences over 0.0000001 m count as `serverMismatches` and exit nonzero. The comparison is independent of the water option. It cannot tell which module is running or whether a separate floor wins. If the grid format or Rust post logic changes, recheck the reader against `server/src/geometry/grid.rs` and `geometry.rs`.

Use the last command as a regression check for an unexported cut. On a build missing the Reed End grade, Rain Wharf had matching revisions and perfect cell edges, yet the client arrived at 4.09 m and the server terrain stood at 63.33 m. Both heights should agree after correction. Trace the [post-sampling grade](workflow.md#protect-a-grade-added-after-survey-sampling). At each bad point inspect the water drop, foundations, excavation ceiling, decks and immersion in `solid_floor` and `floor`. Compare the actual arrival Y to the floor one walking tick ahead. On dry land a rise over 0.4 m immediately rejects a grounded step in `server/src/motion.rs`. Smaller rises can still fail the 42° grade check half a metre ahead. The 0.42 m deck reach selects a possible support. It does not guarantee a legal step.

With both options, the reader also samples `water-level.bin` and `water-drop.bin` as in `server/src/geometry/water.rs`. Compare `server_level_m` and `server_drop_m` with the client. A dry/wet disagreement or difference above the same tolerance increments `waterMismatches` and fails the check. The bank example moves from dry to a level of 110 m over a bed still above the water. A negative depth there means dry feet. At exactly X=15000 or Z=10000 Rust returns dry with zero drop while the client can read a wet final post. Compare just inside the boundary before blaming a stale export.

### Check the land and weather together

At Reed End keep the village streets above the water and the valley open to the wharf. From `docs/reed.md` and `data/reed/site.json` mark the village, bends, wharf, cliff stairs, lighthouse, cargo yards and marsh. Check height and water at the landings. Independently verify [permanent rain and fog](../../weather-and-light/references/field-guide.md#make-rain-and-fog-permanent-across-a-whole-destination) over that route. A developer `visit` forces clear even with `weather=auto` in the URL. Restore `weather auto` in the console.

Check the resolved weather at the actual stops and between them. On this survey the Drowned Marsh arrival (8402,7704) got all its weather from `reedend`. Also sample (8318,7612) inside `reedmarsh`. The cliff stairs (9549,8570) blend `reedshore` and `reedlight`. Inspect rain intensity and fog distances outdoors at noon and night. A fog forecast can carry rain, and a rain forecast can carry fog.

## The heightmap is loaded but everything looks flat

An early village build had about 2 m of relief near spawn and fog cut off a mountain range over 3 km away at roughly 950 m. Rebuilding the same weak scale would have changed neither symptom. The successful correction preserved the image, removed small-scale noise before increasing relief, and opened the view in clear weather. A run on the revised road climbed from 319.54 m to 325.29 m through two cell boundaries. This historical run and the east-west slice below follow different paths.

1. Check the served index revision against disk, the editor and the data used for collision. If revisions differ, fix the publishing or serving path before sculpting anything. Compare a known low shoreline, a town and a high summit. Movement across a boundary is more informative than one peak reading.
2. For a new source, align the geographic plan and the survey in the same 3:2 rectangle. Pin north, the corners, lake mouth, river junctions and at least two passes. A small rotation or crop can put a river on a hillside. Inspect with contours and two profiles. Look for a reversed axis, a bright halo beside every ridge, false terraces at equal elevations and JPEG blocks. Keep the accepted source immutable until a replacement has been reviewed.
3. For draft art with a registered layout supplied, adapt this instruction. *Return one full-bleed orthographic elevation field. Retain every coastline, island, river confluence and pass at its supplied position. Encode height as a single linear intensity. Reserve near-white for narrow summits. Grade the foothills toward dark shores and cut branching valleys between connected ridges. Equal heights on opposite faces must have equal gray values. Omit light, shadow, cast texture, lettering and borders.* Check the actual file channels and bit depth. A visually gray RGB illustration fails the source contract. The geographic drawing constrains placement. Explicit grading subsequently establishes the real lake level.
4. Trace the current conversion. `tools/survey.mjs` reads 8-bit grayscale at 500 cm per gray step and performs two rounds of horizontal and vertical radius-four box filtering on the whole array with clamped ends. Keep floating values through resampling. Never apply display gamma. In `tools/bake.mjs`, `u = x * (png.width - 1) / worldWidth`, with the same rule for Z. Bilinear interpolation then rounding to signed centimetres keeps both endpoints. A signed 16-bit field would wrap above 327.67 m.
5. If the source has relief but the player sees none, compare `height_m` against the ground beneath the camera. Check the loading fallback, camera pitch, view reach and [climate](../../weather-and-light/SKILL.md). Keep the distant range on the actual terrain. If the post audit passes but a crack opens while moving, trace neighbour step changes in `src/game/terrain/TerrainBatch.ts` and the clipped final sections in `tests/terrain.test.ts`.

On the 64 m east-west slice above, two cells met at X=2112. There were 455 comparisons on seven shared edges and 162 horizon comparisons, all exact. At X=2100 the fine height was 319.54 m and the horizon was 319.61 m. That difference is expected between shared posts. At X=2112 both were 320.05 m. The last corner (15000,10000) was cell 36894 with only 25 × 17 posts, including both ends. A decoder that assumes 65 × 65 everywhere fails here.

## Give a desert one memorable skyline

The successful dune pass enlarged a few individual landforms and cleared the ordinary ripples around them. Adding more identical crests had reduced the apparent scale from ground level. Try this section first.

```sh
node --experimental-strip-types "$TERRAIN/scripts/profile.mjs" 12180 5150 12580 5150 40
node --experimental-strip-types "$TERRAIN/scripts/profile.mjs" 12360 5150 12490 5150 1
```

- A real `data/layout.json` great dune is `[1242,515,44,44,[46,56],-0.06]`. Read the mixed units in `tools/dunes.mjs` before copying it. The centre is (12420,5150) m and crest length is 440 m. Height is 44 m, bow and wave are 46 and 56 m, turn is −0.06 radians relative to the wind. The summit is offset along the crest. Changing the centre coordinates to metres in the row moves it off the map.
- The coarse section sampled 340.01 m at X=12260, 379.53 m at 12420 and 358.14 m at 12460. The last interval falls at 53.475 percent, about 28 degrees. Sample every metre near that face. The coarse maximum can miss the peak. On the 1 m section the steepest interval ended at X=12478 with an absolute grade of 61 percent. The observed relief includes underlying grade and clearances.
- Trace `tools/elevations.mjs` in order. Raise ranges, prepare the desert floor, preserve the natural survey, grade settlements and rivers, then apply the dune cover and marsh. The current `tools/sculpt.mjs` switch is on. The earlier staging switch was temporary. Avoid toggling it to compare a single crest.
- For one new shape, tune bow and turn first. The long windward side and steeper lee in `great()` compensate for base slope and bending. Its `quiet` envelope reserves space. Keep `tools/keep.mjs` clearances, pads, fades and the post-resampling slope limiter. A new placement can change the pads under an otherwise unchanged desert. Compare the exact placement set if tests start failing after a scenery merge.
- Use the tests in `tests/dunes.test.ts` as design checks. They separate pre-existing banks from newly unwalkable slopes above 42 degrees, check the bias toward lee faces, test pad perimeters and compare road slopes to the original land. For mountain edits, inspect the relief stamp in `tools/mountains.mjs`. Reusing a preserved historic alignment is justified only when the new road is demonstrably outside the affected relief. Never suppress a real stamp mismatch.

## Locate the road and the water independently

At (2100,2720) the road post read RGB (215,176,120) in a northpine plot, while the atmosphere was fully Ash Mill. This is normal. The road paint, scatter and named sky are three different signals. A dirt crossing that has dark parallel lines needs investigation of the joined wear mask, shoulder transition and material at normal and oblique angles. Flattening the terrain cannot remove a seam painted into the mask. A road that visibly changes shape at a distance needs the same comparison while crossing a detail threshold.

For a bridge, inspect the line beneath the deck too. The country span in `tools/ways.mjs` requires the original route to run straight between the two endpoints. Its narrow lateral test can miss a curved line. The ground trace stops under the bridge, while `crossings` supplies the missing graph link in `tools/road-map.mjs`. Verify the placed deck and supports separately. Walk both ends in both directions, including off-centre lines. An approach that lands on a deck when entering can still strike a support when leaving. See [water and roads](water-and-roads.md).

At the open lake (7000,5200), the optional water query returned the following layers.

| Quantity | Metres | Meaning |
|---|---:|---|
| Survey | 110.00 | Original post with RGB (64,139,153) |
| Collision water level | 110.35 | Open sheet lift of 0.35 m here |
| Bed drop | 6.65 | Maximum open-water drop |
| Candidate bed | 103.35 | Survey minus drop |
| Depth | 7.00 | Level minus candidate bed |

The dry sentinel produces blank level and depth. Test the bank at fractional coordinates. `src/world/Water.ts` interpolates drops across all four neighbours but normalizes level weights over wet contributors only. Averaging a dry sentinel as zero creates an artificial diagonal waterfall. Compare `src/city/waterside/bed.ts`, the drawn bed in `src/game/terrain/bed.ts`, the baked sheet and `tools/water/physics.mjs`. A gentler drawn shelf can leave stale depth attributes on the sheet until regenerated. Distinguish that from a stale collision grid. The helper does not model the swimming state or special floors. For authority work, first follow [networking](../../spacetime-networking/SKILL.md) and inspect the public BitCraft GitHub source.
