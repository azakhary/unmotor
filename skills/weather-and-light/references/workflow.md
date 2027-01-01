# Local climate, shared time and reproducible previews

Read the section matching the task. Start by locating the active input, then edit the forecast, place painting or renderer. For atmospheric rendering and people see [lighting](lighting.md). For falling particles and hanging props see [wind and precipitation](wind-and-precipitation.md). Paths refer to the game checkout.

## Establish which sky is active

| Goal | Use | Important distinction |
|---|---|---|
| See which area contributes rain | Developer console `weather` and `time`, plus `src/climate/forecast.ts` | The printed forecast includes automatic rows, even while a kind is forced. Also check active overrides and altitude. |
| Compare two pictures with identical controls | `time 16.8` then `weather clear` or `weather rain 0.6` | These developer controls are local. Forcing a kind can show weather the place never rolls. |
| Review dawn and dusk | `time 3 60` and `time 19 60` | A speed of 60 cycles a day per real minute. This accelerates the sky clock. Forecast spells still consume server time. |
| Review a snow response | `snow 0.6 0.8` then `snow auto` | The second value forces gust. Full snowfall of 1 selects blizzard. No permanent snow surface is implied. |
| Look at one place under a temporary local weather draft | `previewPath` and `privateWeather` in `src/climate/overrides.ts` | The private playtest reads its fragment locally. It has no shared write. |
| Change normal behaviour | `src/climate/areas.ts` or the shared turns in `air.ts` | A temporary override expires and a console setting affects only the preview. |
| Investigate a shared interruption | `src/network/index.ts`, `src/climate/overrides.ts`, `server/src/weather.rs` | Inspect the confirmed subscription and fade history. Preview first. No shared mutation is implicit. |

For a schedule question, report the active location shares, row weights, current transition and next changes using `forecast()` and `spellAt`. Use the same timestamp for all locations. State whether you included live overrides. A preference expressed while asking how something works leaves the current schedule in force until a change is chosen.

With an authorized local development build, a saved-world comparison can start at `/?playtest=1&visit=2140,2790,330&hour=12&weather=clear`. `src/dev/visit.ts` takes X,Z in metres and yaw in degrees, zero north. This route defaults to **forced clear**, even for `weather=auto` in the URL. Use the console `weather auto` to restore the automatic climate, and `time auto` to restore the clock. A bare editor playtest may require an origin-local draft. Confirm the mode before explaining why the forecast looks wrong. The offline shots tool handles `--weather auto` explicitly in `tools/shots/page.js` and sets a repeatable clock. Its overhead preset disables haze. Use a perspective view at the reported height for fog and rays.

For a private override, call the checkout's `previewPath` with a valid weather location, kind and three finite values from zero to one. This example previews rain at Briar.

```json
{"area":"town:Briar","kind":"rain","intensity":0.7,"mist":0.15,"wind":0.45}
```

`town:Briar` and `northpine` cover different scopes. `src/climate/locations.ts` provides valid IDs, representative anchors and day/night forecast sampling. Region anchors are preview points only. `privateWeather` selects an authored spawn and `previewSpawn` can search nearby clear ground after loading. Leave shared controls untouched for a visual review.

## Follow one frame

1. `WorldView.ts` in `src/game` runs the climate before lighting and weather, with the player's feet, frame delta in seconds, ground Y, indoor share and camera Y. Underground rendering takes a different path. `src/climate/index.ts` is the shared writer. `look.ts` holds the persistent picture and `src/game/weather/state.ts` the falling and blowing quantities. Pass existing uniform boxes to materials by reference. Update vector or colour values in place.
2. `survey` re-evaluates after about a metre of movement. It samples the 4 m biome mask every 16 m over a 160 m tent-weighted window. Every named ellipse in `data/areas.json` then takes a fraction of the previous mixture. Later entries win where they overlap. The resulting weights sum to one. A camera orbit should not switch climates.
3. `src/climate/forecast.ts` precomputes one numeric picture per place and weather type. Regions precede named areas and optional night rows. Night row weights use `1 − day.light` alongside the ordinary row's `day.light`. Allow at least a second frame after changing the clock, because this mixture uses the previous daylight reading after startup.
4. Developer forcing takes precedence, crossfading from each place's clear picture. Otherwise an active town override takes its coverage, an area or region override takes its share of what is left, and the automatic forecast fills the rest. Towns have 260 m village or 420 m larger-town radii and soften over the outer 45 percent. Active overlays can interrupt a fade. Preserve the mixture of previous settings, fade back to automatic on expiry and remove obsolete rows on disconnect.
5. The automatic schedule uses stable ID seeds and wall-clock milliseconds from `src/city/clock.ts`. `src/climate/schedule.ts` places changes around 16.5 minute beats with ±4.25 minute jitter, giving 8–25 minute intervals and a 1–2 minute smooth transition. Repeating kinds can make a spell appear longer. No per-client random timer is needed. New area IDs should leave old seeds untouched.
6. Height adds chill and possible showers. The winter overlay lowers the ground snow line but its lowland forecast follows its own programme. `readWeather` removes that artificial height contribution. Rain becomes snow in proportion to chill. Automatic altitude effects diminish under manual overrides. Private previews and shared overrides use `layer` in `src/climate/overrides.ts`. It scales the standard precipitation, ash, dust, storm and chill by intensity, takes wind explicitly and adds mist. The local console interpolates the area's own pictures and can retain base chill. For an exact precipitation test compare the resolved rain, snow, dust and ash separately.
7. `applyDay` modifies the mixture by hour, then `applyQuarter` adds local neon-city hues. Indoor adjustments ease the grade and fill toward lamp light without erasing weather outside windows. Rain-sheltering particles, indoor light-pool suppression and fog each have their own consumer. Check all three when crossing a door.

## Change the frequency or character of a place

**Frequency.** Change `weather` in the corresponding `regionPlaces` or `areaPlaces` entry. Valid kinds are `clear`, `cloudy`, `drizzle`, `rain`, `storm`, `fog`, `snow`, `blizzard`, `dust`, `sandstorm`, `ash` and `gale`. Give non-negative relative weights with a positive total. Omission removes a natural roll, with neighbouring mixtures, weather overrides and base air still possible. Sample a long deterministic time series with `spellAt`, `weightList` and `seedOf`. Compare row frequencies separately from actual precipitation at the reported location. For a new kind review the ordered array, shared turns, effect slots, diagnostics, server validation and UI together.

**A genuinely clear location.** Inspect `ashmill`. Its row gives clear weight 100 and sets `showers: 0`, so a high flight does not add ordinary mountain snowfall. Explicit `when` examples remain available to previews. Preserve clear nights and the day cycle. Check the full-share core and its transition separately. A location can still be damp after arrival or receive nearby weather at the edge. Alder currently weights clear 58, cloudy 20, drizzle 12 and rain 10. Explaining its rain requires no change. A request to prohibit rain needs a decision on drizzle, automatic snow and any independent night row too.

**Identity.** Compare two neighbouring controls with a screenshot from the actual site. Use the active brief and available `docs/concepts/biomes` paintings. If existing art shows every place in the same sunshine, use [the actual camera as a reference](../../generating-references/SKILL.md) to explore distinctive alternatives before changing the game. Keep approved geometry and the same lens. Review the alternatives together. Treat player suggestions as possibilities until adopted. Aim for a place recognisable with the HUD hidden. In a dark forest pair the air with [real canopy, clearings and collision](../../shaping-terrain/references/planting.md#build-a-tree-that-survives-three-distances). Define its distant sky, middle-ground value, visibility of a known landmark, near ground colour and characteristic event. Establish clear noon as a control and judge the signature weather separately. `paint` starts from `fair` in `src/climate/air.ts`. Change a few coupled values at a time.

| Controls | What to inspect |
|---|---|
| `zenith`, `middle`, `glow`, `haze`, `cloudLight`, `cloudShade` | Top, middle, low sky, distance and cloud planes in the same view. Hex colours are sRGB converted once to linear. |
| `sun`, `sunPower`, `skyFill`, `groundFill`, `fillPower`, `shade` | Lit wall, underside, foliage and cast shadow. Clear plains begin at 3.02 key and 2.15 fill. |
| `fogNear`, `fogFar` | Positive distances in metres, near below far. Interpolation uses logarithms, so halfway from 100 to 8,000 m is about 894 m. |
| `tint`, `lift`, `saturation`, `contrast`, `exposure`, `vignette` | Final grade after light and fog. Use small shifts, then compare skin, whites and dark garments. |
| `cover`, `lid`, `sunDisc`, `rays` | Cloud amount versus closed sky. The lid suppresses the disc and shafts at the final mix. |
| `moonlit`, `aurora`, `neon`, `lampHue` | Night clearing, northern lights and local sign lighting. Test evening and dawn too. |
| `wind`, `chill`, `showers`, `damp` and particle scalars | Base conditions independent of which kind rolled. Keep base rain/snow at zero unless permanent. |

**Intensity.** `wild` defaults to 0.55. Reserve full force for a few signature regions such as Blackwood, winter and desert. If too many places feel extreme, check both how often storms roll and how hard they hit. Reduce ordinary intensity or weight without diluting the defining event elsewhere. `keep` protects local hue. `air.ts` applies the shared turn with multiplicative `times`, additive `plus` and `least` / `most` constraints. A full lid still closes in a mild climate. Local `when` values replace channels after the common transform. Use them for special events, such as Goon City's broken-cloud drizzle. Changing weights only changes frequency. Changing `fair` affects every place and the reference for other systems, including people.

**One shared rule or a local exception.** If a cloudy forest reveals the sun in rain, run the same kind at the same hour in other regions before editing its row. Trace `turns` through `picture`, the local `when`, the final lid, then the actual sky, rays, ground, stars and lamp response. The shared rule belongs in `air.ts`. Do not duplicate corrections across forests. Look for local values left over from an earlier fix that undo the common one. Keep deliberate exceptions such as a bright sun shower, dry lightning or neon rain.

**New area.** In `data/areas.json` add a stable `id`, display `name`, `ellipse` as [centre X, centre Z, east radius, south radius] in metres, and positive `edge`. `src/world/Areas.ts` measures distance inside the ellipse against the smaller radius and adds two sinusoidal offsets of amplitudes 45 and 35 m. Tiny ellipses can miss their own centre. Evaluate `areaShare` on a grid and walk the edge. Preserve its GLSL counterpart `areaGlsl`. Add the matching `areaPlaces` row before loading the forecast. For a new settlement outside a named area check `townBiome` and verify the selected region in the baked mask. Review all `areaNamed` consumers and map colours. A pure air edit needs no land bake. Changes to area geometry can affect field paint, scatter, snow and cartography. Rebuild affected outputs via [terrain](../../shaping-terrain/SKILL.md).

## Separate time, visibility and residual weather

`src/climate/clock.ts` maps 60 real minutes to a day, sunrise at 04 and sunset at 20. `day.ts` computes sun and moon positions, dusk and the daylight share from sun elevation. It keeps the shadow aim separate from the visible disc. `moonlit` controls the clearer, bluer night and reduced clouds. Use a low value where fog or neon haze should survive. A second `night` row is useful when the whole weather distribution changes. A lamp can turn on during a dark storm before sunset.

The camera opens the sight distance gradually over 10–35 m above ground. The floor follows ground with smoothing, bounded against actual ground height to avoid false flight while climbing. Rooms open the near and far ranges toward at least 30 and 1,200 m as coverage increases. Reproduce a fog problem from the reported eye height. A drone view can exaggerate visibility. One geographic mix at the player colours the entire view. A clear destination can disappear behind the weather along a flight route. Compare the reported point over the route at two heights, with automatic climate and forced clear, before changing terrain streaming, clipping or the destination row. Keep the ground view as a control.

Wetness moves toward `max(damp, min(1, 2.2 × rain))` at a full-scale rate of 40 seconds to soak and 240 seconds to dry. A jump of 200 m or more resets to the destination target. Compare a stationary onset, a walk after rain and a direct destination load. Goon City's damp targets are 0.55 by day and 0.8 in the night row. For dry-looking or mirror-like surfaces inspect the [road model](../../shaping-terrain/references/water-and-roads.md) and the wet pass before changing the forecast.

## Review one controlled sequence

Select relevant checks from `node --experimental-strip-types --test tests/climate.test.ts tests/day.test.ts tests/weather-overrides.test.ts tests/sky.test.ts`. For additional branches use the tests in the lighting and wind guides. Run `npm run lint` for shared TypeScript changes. A local test of schedule continuity does not measure GPU cost. For storm regressions inspect every named area plus Briar, Woodland, plains and marsh. The current test expects rain and storm cover above .95, disc and rays below .01, stars below .05 and lid above .95. It allows a lid above .55 at Goon City and skips the dry Glass Desert storm.

For an authorized short isolated still comparison, `npm run shots -- goon-quarters --only wharf --hour 21 --weather rain` uses the view in `tools/shots/goon-quarters.json`. This command starts its own offline game and browser and queues GPU work itself. A busy machine or a code-only task calls for the offline [sky matrix](field-guide.md#compare-the-same-frame-of-the-sky) and existing captures. If the owner asks to take over testing, stop additional runs. Only close processes you started, by a verified handle.

For existing authorized capture labs see `tools/weather/views.mjs` and `tools/weather/shots.mjs`. The latter attaches to the performance lab and repositions the actor. Check lab readiness and avoid reusing someone else's retained tab. Use an output subfolder under `output/weather`, trusted numeric flags and a short explicit view list. Omitting the list visits every view.

```sh
node tools/weather/shots.mjs output/weather/comparison northpine camp --time=11 --weather=rain --wait=4500
node tools/weather/shots.mjs output/weather/comparison goonGate goonStreet --time=21 --weather=drizzle
```

The capture helper uses compass bearings, a scripted reposition and optional `--walk=3`. It does not prove an uninterrupted route. For acceptance compare the same two views at noon, late afternoon, dusk and night as applicable. For a shared storm fix include a bright plain, dark wood and clear control. Match the checks in `tests/climate.test.ts` at 11.6 and 0. Check the transition into rain in motion as well. Watch for a bright sun sticker, visible stars in a storm, dark streaks at distance or a jump at a biome border. Walk across a boundary, enter a room and return, force first precipitation after a clear load and perform a real fight. Capture `renderer.info.programs.length` just after loading and through those actions, plus cold loading time and any distinct frame spikes. Identify asynchronous place rehearsal separately. Attribute any new programs to their pass. A steady count can hide a slow load, an upload or a long frame on approach. Include coordinates, forced versus automatic state, lighting or weather changes, before/after evidence and any unmeasured GPU or multiplayer behaviour.
