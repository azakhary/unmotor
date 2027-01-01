# Weather and light in the field

A convincing sky has to agree with the horizon, nearby materials, wet ground and people. The examples below give reproducible places where those systems can disagree. The values below come from local terrain bakes. Treat them as diagnostic examples. Retest the candidate build using the same coordinates and inputs.

## Compare the same frame of the sky

Set `LIGHT` to this skill's directory and run [sky-matrix.mjs](../scripts/sky-matrix.mjs) from a trusted game checkout with Node 22.18+, installed npm dependencies including Three.js, and an existing terrain bake in `public/world`. For an alternate bake set `WORLD_DIR` to its index directory. All calls are local. The script imports the game's TypeScript, clock, forecast, character lamp and terrain decoder in its own process. It does no rendering, starts no server and sends no overrides.

```sh
SKY_MS=1800001800000 node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 3570 3786 auto auto
node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 2100 2720 auto,clear,drizzle,rain 12
node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 2380 3180 rain,storm 11.6,0
node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 2580 5860 clear,rain 12,16.8,20,21
```

Pass X and Z in metres, then optional lists of kinds and decimal hours in [0,24), indoor fraction in [0,1], feet above the terrain survey in metres, then eye above the same survey. Defaults are clear and rain at 12, 16.8, 20 and 21 outdoors on the ground. The eye follows the feet unless specified. 16.8 means 16:48. Supply the actual lift for a roof or bridge deck.

- For an incident use the reported position and Unix milliseconds from the shared clock. Replace the example time in `SKY_MS` and pass `auto auto`. The first `auto` selects the deterministic forecast. The second derives the game hour from that timestamp. If only a local screenshot time is known, include its date and zone in the conversion and state the uncertainty. One real minute spans 24 game minutes. Neither a current forecast nor the screenshot's apparent darkness establishes the original hour.
- Without `SKY_MS`, time is frozen at 1800000000000 ms using the approach of `tests/climate.test.ts`. Changing just the hour selects a different sun and possibly a night row, without advancing forecast spells. Replaying the current checkout cannot reconstruct historical changes to climate data or live overrides.
- Standard error records position, underlying biome `plot`, ground, revision and time. Each JSON row on standard output reports the resolved `hour`. Read `weights` for the share of each geographic and day/night row, `rollWeights` for its possible automatic kinds and relative chances, then `scheduled` for the spell at this instant even when weather is forced. `mix` runs from the old kind to the new. `secondsLeft` measures time to the next transition, which may repeat the kind. `hazeLinear`, `personFill`, `personKey` and `personRim` are linear inputs, distinct from screenshot RGB or the final depth rim.
- Each row starts with a fresh climate instance so the geographic mix and day state are established on arrival, with initial wetness determined by that weather. There is no temporal carryover, camera-dependent shadow settling, street lamp rendering, grade, final resolve or particle occlusion. A continuous walk and a rain-to-clear transition require the running game or a stateful test.
- In an authorized local playtest, use developer console `time 16.8`, `weather rain`, then `weather`. The last command shows the forced state and underlying forecast separately. Restore `weather auto` and `time auto` when done. Never use a public override to obtain a review shot. For a location-specific preview inspect `previewPath` and `privateWeather` in `src/climate/overrides.ts`. Global developer force takes priority and can conceal a working area preview.

## Why does it rain everywhere?

At one instant Alder had rain while Ash Mill was clear. Each area was rolling its own local mix. Compare an interior point in each area at one timestamp, then sample their edges. Inspect the row names and shares before changing the schedule.

| Location | Read the following signals together |
|---|---|
| Ash Mill (2100,2720) | The underlying plot is northpine, the named share is `ashmill: 1`. Its automatic row has clear weight 100 and showers zero. At noon the sample gave cover 0, disc 1, rays 1.3, rain 0 and far fog 8000 m. |
| Alder (3570,3786) | The row uses 58 clear, 20 cloudy, 12 drizzle and 10 rain. These are selection weights. A spell can be followed by another of the same kind. A player seeing long rain is insufficient evidence of a stuck clock. |
| Briar vicinity (2380,3180) | Northpine is fully represented here on the sampled build. Full forced rain gives rain 0.495 even under complete cloud closure. |
| Goon City (2580,5860) | The clear afternoon and clear night use different rows. The wetness on arrival was 0.55 and 0.80 respectively. Wet paving alone cannot identify falling rain. |

When the desired change is frequency, edit the relevant `weather` weights in `src/climate/areas.ts`. When it is how a particular weather looks there, use the base `air` or `when[kind]` and check the resulting row. For example, explicit Ash Mill drizzle keeps sunshine on the wheat, but adding a drizzle picture does not give drizzle any automatic probability. A forced rain picture in this village still produced 0.495 rain and a closed lid.

For a suspected abrupt change, profile a line across the boundary at 2 m steps. Reuse the same climate, advance the test clock by 1/6 s per update and record shares, fog in log space, color channels, wetness, cover, rays and precipitation. `tests/climate.test.ts` shows the normalization behind its 0.06 step budget. Do not apply 0.06 directly to fog distances in metres. The spatial survey uses tent weighting across 160 m, then overlays named areas in array order. The edge wanders. Cross the actual blended boundary instead of assuming a perfect ellipse.

## Make rain and fog permanent across a whole destination

A dry village layout can still have rainy weather. Treat floodwater, standing puddles and the sky as separate decisions. At Reed End, configuring only the shore and lighthouse leaves the village, valley and marsh outside the requested weather. Read `data/areas.json`, `src/climate/areas.ts` and `docs/reed.md` together.

| Row and sample X,Z | Only automatic kind | Rain in the picture | Outdoor fog near–far |
|---|---|---|---|
| `reedend` (8820,8080) | rain | 0.8 | 6–175 m |
| `reedshore` (9250,9000) | rain | 0.8 | 8–210 m |
| `reedlight` (9505,8450) | fog | 0.7 | 6–150 m |
| `reedmarsh` (8318,7612) | rain | 0.7 | 6–170 m |

Give one kind the full weight. Set the simultaneous effect in its picture, such as `weather: { fog: 100 }` paired with `when: { fog: { rain: .7, moonlit: 0, fogNear: 6, fogFar: 150 } }`. Two positive weights would alternate spells. The other three rows use the opposite arrangement with fog distances in `when.rain`. All four suppress moonlit clearing. Keep a clear sightline to a village door and judge the beacon from the actual road.

Check the IDs together before investigating a missing atmosphere. One missing area definition can fail every query at import. Put the broad area first, then layer local ellipses over it. The table gives authored values. Prove permanence from the allowed kinds and their pictures, then sample the route in automatic weather. Use `--weather auto` for the shots tool or console `weather auto` after a local visit. A forced rain view hides gaps.

Use actual stops from `data/village/places.json` and `src/game/landmarks.ts`. At noon and 21 the village (8640,7830) had full `reedend` share. So did the Drowned Marsh arrival (8402,7704), even though the marsh centre had about 96% `reedmarsh`. At Cliff Stairs (9549,8570), about 65% lighthouse and 35% shore gave 0.735 rain and 169 m far fog. Check the village, vineyard, valley, both ends of the cargo route, wharf, stairs, light and marsh. Look for any contributing row that could clear the sky at dusk or later.

```sh
node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 8640 7830 auto 12,20,21
node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 9549 8570 auto 12,20,21
node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 9505 8450 auto 12,21
node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 9505 8450 auto 12 1
node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 9505 8450 auto 12 0 0 300
node --experimental-strip-types "$LIGHT/scripts/sky-matrix.mjs" 9505 8450 auto 12 0 300
```

At the light, automatic fog held at 6–150 m by day and night. Inside, visibility opened to 30–1200 m while surrounding rain stayed 0.7. If drops cross a ceiling inspect `cover.sheltered` and roof data in `src/game/weather/particles.ts`. Raising just the eye by 300 m opened far sight to about 1746 m. Raising the feet as well added some snow through the altitude calculation. At ground level at noon, forcing clear removed the rain and kept the short sight from base air. Check falling rain and the scheduled kind independently.

## Rain with rays, white bamboo and wet streets

Separate the weather, material and resolve passes before tuning any of them.

**Rays in rain.** Scaling every weather property by the local mildness factor left blue sky and shafts above falling drops. A forest-only patch hid the same defect elsewhere. In `src/climate/air.ts`, distinguish the force of the weather from cloud closure. For a full lid, `closing = wild + (1 - wild) * lid` reaches one even with `MILD = .55`. In `src/climate/index.ts` the disc and rays are attenuated by `1 - lid`. At Briar, rain gave cover and lid 1, rays and disc 0 at 11.6 and midnight. Stars were 0.04 at midnight. Do not force exact zero everywhere. Goon's rainy night preserves neon with lid 0.6, and Glass Desert has a distinct dry storm. Check both exceptions before changing global rain logic.

**Fog that never feels thick.** Use `marsh`, `blackwood` or `bamboo` from `tools/weather/views.mjs` and explicit fog. Confirm the area share. Inspect a dark near trunk, a known object around 30 m, a landmark around 100 m and the sky, from the ground at 15 and 23. These fog pictures close around 95–100 m. Crisp clouds or a clear view after sunset point to `closedSky` and `moonlit`. Northpine and Woodland have no automatic fog. Their rainy mood comes from a slate sky and deep greens, with cooler pines and softer leaf green. Keep the woodland grass from turning fluorescent. Do not weaken the dark woods to match them.

**Flat yellow bamboo.** The original issue intensified with lanterns because lighting multiplied the fog in front of the bamboo. Face the red gates, keep the camera fixed and compare fog versus drizzle with and without lamp contribution. Inspect `src/game/style/Contours.ts`. The lamp acts on the material remaining after subtracting the laid air. Water in front of the object gets its own treatment. Keep a dark, outlined near silhouette and let the green mist gather farther away. In `src/climate/areas.ts`, the bamboo base uses 20–240 m fog and its fog picture 4–95 m. Verify at (12156,2110) with `cloudy,drizzle,rain,fog` at noon. The sampled far distances in order were 219.48, 208.53, 180 and 95 m. If sky data looks right but the gate is still white, isolate lamp composition before repainting the gate.

**A bright strip beside a wet street.** Lock the camera, hour, sign state, rain and wetness. In the road lab hold the seed fixed and disable one layer per comparison. In the game, sample two small patches the same distance from camera, away from streaks, ink and emissive pixels. If the strip follows the top of a quay, check the model's paving treatment in `src/kit/surfaces/paint-glsl.ts` against the neighbouring road before moving a lamp. A successful 21:00 drizzle comparison measured the strip at sRGB (130,77,67) and adjacent ground (129,75,64). This was a local continuity check. Tune the water line and street bed in `src/surfaces/road/water.ts` if puddle coverage is wrong. If coverage is right, inspect the wet mark in `src/game/terrain/soil/wet.ts` and the mirror in `src/game/style/wet/`. Compare initial rain, saturation, the first clear frame and two minutes later. A continuously updated surface soaks at up to 1/40 per second and dries at 1/240, toward a target that includes local dampness. Teleporting 200 m or more resets this history.

**Bronze blotches or a mirror across the road.** Isolate the reflection and view the puddle mask before replacing textures. A sign's reflection broken up by noise can look like old asphalt. Compare a bright sign, its image in one puddle, the broken reflection along the shallow edge and an equal-size area of damp asphalt between pools. Watch the last patch in motion. In light rain the grain and cracks should stay dark and stable. Distinct mirrors belong in depressions, with narrow glints in low cracks. Preserve the heavy rain film and distant sheen where intended. Follow `roadBedAt`, `roadWater` and `roadFilm` in `src/surfaces/road/water.ts`. Use one [height field and water line](../../shaping-terrain/references/water-and-roads.md#make-a-wet-street) across the road material. Return from the lab to the same in-game view before judging fidelity.

**Crooked stones with flat lighting.** Check the actual near mesh and the slope where the plot meets the street. Compare low sun, an isolated lamp and a reflection. Trace the height and normal through each consumer. Parallax can shift the surface sample without changing the silhouette. Follow `groundHigh` through `src/game/terrain/soil/wet.ts` to the film mark in scene alpha. Inspect the neighbouring film samples in `src/game/style/wet/shader.ts` for reflection breakup. Judge [steam](../../authoring-vfx/references/workflow.md#effects-attached-to-a-place-or-surface) separately by its attachment to a vent, rise, size and drift in motion.

## A good night portrait can still fail in daylight

The original night issue combined repeated shading on prelit skin, street color multiplying the finished character, and a second regional grade. A subsequent afternoon comparison at Moon Bridge showed yellow skin even with street lamps disabled. At 16:48 the dim sky had driven red and green gains to 2.25 and 1.76 before highlight compression. Once those channels flatten, a later tint cannot restore detail.

1. Use a single character preset, clothing, pose and camera. Compare the same running scene with one contribution removed and restored, especially if another artist is changing the street. Capture a close profile and a full figure under clear noon, 16.8, dusk and 21. Include a resident. Compare a cheek patch, a neutral cloth fold, saturated cloth and the bright outline independently.
2. Check `src/player/people/light.ts`. The reference lamp is captured before climate updates. Sky fill and direct sun blend independently with 10 percent local influence. The key has a 0.8 multiplier. The regression test in `tests/people-light.test.ts` changes only the sky to 0xaab6dc at power 1.55. Key and rim must stay fixed while the fill cools. Comparing clear and rain changes several inputs and cannot isolate that invariant.
3. Trace resolved alpha in `src/game/style/people.ts` and `Contours.ts`. Tag 253 identifies a person and 254 the ink. Both preserve their prelit base throughout the day. Only the surface receives the extra depth-based night rim. Keep the existing depth samples, occlusion, water in front of the body and distance fog. Any new tag must avoid existing foliage and scenery values.
4. Compare the night profile after final conversion to display color. Convert a wide-gamut reference to the same sRGB space as the capture before sampling cheek, shoulder and edge. One matched cheek measured (161,129,138) against (159,128,137) in its reference. This calibration belongs to one pose, light and preset. Label any other complexion as a separate pair. Swapping the model between views can look like a shadow regression.
5. Open and close the portrait and equipment view. The shared lamp and pen must return to world settings even when drawing fails. Confirm a run, dusk transition and fight without growth in warmed shader programs. A stable CPU matrix says nothing about first-use GPU work. Use [performance profiling](../../profiling-performance/SKILL.md) for renderer evidence.
