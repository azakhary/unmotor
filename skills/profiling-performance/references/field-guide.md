# Rivetland field guide to slow frames, shader regressions and heat

[Frame gaps](#frame-gaps) · [View cost](#view-cost) · [Heat](#heat) · [Visual proof](#visual-proof)

Choose the observation first. A sharp hitch calls for **Frame gaps**. Steady low throughput calls for **View cost**. Good initial cadence followed by throttling calls for **Heat**. A faster build with missing pixels calls for **Visual proof**. See [workflow](workflow.md) for the wider lab and owner map.

## Frame gaps

In a development game, start with `perf`, reproduce the hitch, stop with `perf`, then use `perf save`. With `?perf` it may be recording already. Saving alone downloads a snapshot without stopping. Keep captures local because resource events can contain URLs and script names. Use the [gap reporter](../scripts/frame-gaps.mjs) from the skill directory. It reads a JSON file without launching the game and omits event payloads.

```sh
node scripts/frame-gaps.mjs perf.json 60 5
```

The helper accepts the console export, `walk.json`, a single route saved by `tools/perf/run.mjs --save` or a named route from `survey.mjs`. With `GAME` set to the checkout root, read the workflow's examples on a 120 Hz display.

```sh
node scripts/frame-gaps.mjs "$GAME/output/perf/village-before.json" 120 5
node scripts/frame-gaps.mjs "$GAME/output/perf/sweep.json" 120 5 alder
```

The summary uses frame-start intervals, combines buffer and texture estimates **on each row** before taking percentiles and shows estimated upload, draw, subdraw and triangle rates for completed intervals. Subdraws are nested in draws. For recordings of at least one minute it compares the first and last 30 seconds. Check that the endpoints show comparable work before inferring deterioration. Exclude background-tab time and pauses from comparisons by capturing a clean stretch. The recorded cadence counts callbacks admitted by the game. Confirm screen presentations separately.

Pass the **intended cadence** and how many worst intervals to show. Use 60 for a 60 cap on a 120 Hz panel, 30 for a 30 cap, or the display rate for `fps max`. Using 120 on a 60-capped capture would flag every normal 16.7 ms interval. Use the original target through a slowdown. At 60 an interval above 25 ms counts as late, at 120 above 12.5 ms. Keep the separate 8.33 ms work target per CPU and GPU. Match cap, route, camera, activity, display buffer and sample window. Report both tail percentiles and counts over the same interval.

Where available, `eventCounts` lists markers between the two frame starts. These count heavy GL calls, long animation frame starts, resource completions and changes to cells, scenery or resident programs. For example, a `programs` marker can mean a decrease. Check link counts, the original local events and their ordering before attributing a hitch. A missing marker may reflect the event limit, delayed delivery or timing across an interval boundary.

**Example diagnosis.** A synthetic sequence at 0, 17 and 67 ms has a 50 ms gap at row 2. Row 2 takes only 4 ms. Row 1 takes 44 ms, links two programs and spends 33 ms in program calls. Investigate first draws at row 1. The built-in summary orders frames by work and the helper orders them by gap. Both views matter because a quiet CPU frame can follow a large gap.

- `src/dev/perf/recorder.ts` stores start-to-start gap, elapsed work, pose, GL counters and lap columns. `t` in the dump is milliseconds since recording began. With a 131,072-frame ring, only the latest ~18 minutes at 120 Hz or ~36 minutes at 60 Hz fit. The helper's row numbers are zero-based within that retained slice. The first gap is excluded. Event frame numbers can refer to a longer run. Match event timestamps against `started + t` (`began + t` for `walk.json`), allowing for delayed observer callbacks. Inspect the marked lap columns alongside the prior and next frames.
- `src/dev/perf/gl.ts` counts calls across instrumented WebGL2 contexts. `programs` counts links in a frame. Separately sample the world's `renderer.info.programs.length` and program IDs before and after. A cache can shed an old program and add one without changing size. A first draw can also be slow without a new link.
- Zero GPU rows include unsupported, delayed, skipped or disjoint timer results. The helper only reports positive samples and gives their count. One sample in a hundred cannot establish a GPU p99. `work` includes waits. `syncMs` covers a set of potential waits. `allocations` also counts queries and shader operations. For actual JS allocation stacks and pause duration use `tools/perf/garbage.mjs` and `gc.mjs`. Heap is sampled only every eighth frame and may be unavailable.
- Texture byte estimates assume four bytes per pixel. Large GL events are logged at 256 KiB or 1 ms. Smaller transfers still count, and many small ones can be expensive. Neither upload bytes nor framebuffer binds alone identify a split render pass.

A real walk toward Alder exposed a distant rock program that missed rehearsal, with pauses of roughly 113 and 270 ms on different attempts. Changing the opening camera can hide this bug. Test the first appearance of a batch that starts empty. Register all its cuts when constructing it, before selection populates instances. Use `tests/cuts.test.ts` for the empty plant batch contract. In `src/game/WorldView.ts`, inspect how `prepare` presents cuts and their depth variants, temporarily exposes empty shadow casters, renders, restores state, and rehearses weather, portraits, trails and fights.

In an authorized dedicated lab, use `node tools/perf/late.mjs now` from up to three fresh pages when coverage varies with startup visibility. Check the ride, bag, journal, map and four headings per coordinate. Its `strike` step presses digits 1–3. In `src/ui/adventure/AdventureHud.ts` those select items during normal play. Engage a real target with a click, then trigger an available skill (default Q/R/F, X for the large skill when ready). Verify damage and the effect. Repeat the reported route. The script sorts “longest frame” by CPU work. Also inspect slow draw lines (over 1.5 ms) and captured gaps. Log entry time and starting count on both versions. Separate links during hidden [place warm-up](../../streaming-places/references/field-guide.md) from visible first use.

**A hitch every few seconds can be a succession of firsts.** Label the first rider, traveler, office, fight and sound in the same recording. A historical ride found an outfit sheet uploaded at first sight and a clerk program rebuilt at successive offices. Inspect `src/village/bodies/index.ts` and `src/housing/office/offices.ts`. Repeat the route both ways without reloading. A cost on every crossing points toward release, identity changes or a repeating job. A cold-only stall still needs rehearsal or staged delivery. Keep each city's private assets behind its own place loader.

## View cost

Examples below assume a private lab named `now` with `base` serving the comparison checkout where used. Use a real display and the same power mode. Run one experiment at a time. The lab uses a dedicated local game and private state. Do not share its state file. Check `tools/perf/lab.mjs` and `run.mjs` before reuse, since a run closes other lab tabs by default. The convenience launcher `up.sh` interrupts matching labs globally. In a dedicated checkout the foreground command `node --experimental-strip-types tools/perf/lab.mjs` avoids that and can be stopped with Ctrl-C. It requires an already prepared matching game module, generated assets, browser and local fixture dependencies.

```sh
node tools/perf/cost.mjs 2159,2899 now --yaw=1.2 --pitch=-0.05 --rounds=20 --shot
node tools/perf/pair.mjs "2159,2899,1.2,-0.05 3570,3786,0,-0.05" --servers=base,now --rounds=8 --name=views
node tools/perf/same.mjs output/perf/views-0-base.jpg output/perf/views-0-now.jpg output/perf/compare.jpg
```

1. Confirm the screenshot is populated and shows the intended workload. `cost` can use `--view=x,z,yaw,pitch` for a camera at ground + 2.6 m. The initial position still determines which cells arrive. `pair` uses orbit, pitch and zoom 4 around the ghost. Compare within the same framing mode.
2. `cost` suppresses one group at a time. Its half-resolution diagnostic halves **both dimensions**. Read the full row, medians and 25th–75th ranges. A large improvement after hiding terrain includes visibility changes behind it. It estimates what merits isolation. Never sum those deltas into a total.
3. `bench.mjs` brackets repeated pictures with a fixed workload, waits for a pixel and rescales to a 2.7 ms reference on one M4 Max. These are normalized estimates under GPU saturation. Its CPU column includes submission and possible backpressure. Never put its synchronous readback or program retention into gameplay. Use ordinary gameplay for final pacing, power and cold-start claims.
4. Trace the winning group from source population through updates, bounds, camera and shadow selection, buffer writes, passes and pixels. An off-camera plant can still cast a shadow. A culled draw can still spend the entire pose and upload cost. Compare `survey.mjs`'s calibration column and actual movement before attributing a CPU regression to code.

**If turning alone causes dips**, keep feet fixed, orbit at a constant speed for several turns, reverse and then hold the slowest heading. Compare recurring `yaw` (camera orbit in `src/main.ts`) against elapsed time and first visits, then check clocks and competing GPU jobs. At (2416, 3351), dips at different headings with steady draws and CPU work suggested clock changes, and a later AC-powered run held 120 fps for 26 seconds. The original dips had no simultaneous clock trace, so the cause remained unconfirmed.

**Historical scale.** A December 2026 survey, looking around with other workloads mostly quiet, found the following. Frame and normalized GPU measurements came from different probes. These are examples of how to report residual cost, never current promises.

| View | Mean fps before → after | Worst observed frame ms | Separate GPU ms |
| --- | --- | --- | --- |
| Forest | 63 → 121 | 26 → 9 | 15.5 → 10.8 |
| Skeld | 93 → 121 | 27 → 9 | 13.6 → 7.3 |
| Village | 83 → 108 | 25 → 24 | 9.7 → 7.4 |
| Alder | 75 → 90 | 26 → 18 | 11.4 → 9.3 |

A mountain angle hiding a city behind a ridge fell from 11.3 to 3.6 normalized GPU ms. For that class of gain inspect `src/game/terrain/ridges.ts`, cull conservative group bounds with `behindRidge`, and invalidate retained lists on `ridgeStamp`. Keep a separate shadow selection. For dense grass, count processed vertices including discarded chunks. One field reached 1.6 million corners with roughly fifteen texture reads per corner. Reduce wasted corner work before changing visible density. For sharp shade use `src/game/style/hand.ts` to test the full bounding sphere against the sun-space column. Include the edge margin and the height offset of grass on terrain. A center-only distance test loses shadows at silhouettes.

## Heat

The December 24 experiment documented in `docs/performance.md` separated three expensive mechanisms on a Chrome/Metal configuration. Validate them on the target platform. A different driver may favor a different trade.

| Symptom | Discriminator and result | Implementation to inspect |
| --- | --- | --- |
| A dense city painted a pixel up to ten times | In an eight-layer synthetic test only the front was visible. Normal early rejection drew ~0.5 W on the GPU, the sampled path drew 4.7 W and an explicit depth pass drew 0.4 W. In Alder depth alone changed GPU power from 6.1 to 4.6 W but whole-machine readings overlapped at 27.6 to 27.5 W. | Multisample sample-mask writes impaired early rejection. `src/game/style/depthFirst.ts` lays eligible depth first, switches paint to exact equality without depth writes, then `forgetDepth` restores regular drawing for other pictures. |
| Many small sends interrupted drawing | About 38 mid-picture sends became zero in the measured Alder view. Sending early avoids spilling and reloading a partially drawn multisampled target. | Register a `ready` owner via `early` in `src/game/style/early.ts`, remove it on disposal. Prepare visibility once for camera and once for sun, send changed textures before drawing. See `src/kit/cutBatch.ts` and `WorldView.render`. |
| Trace showed geometry rewritten on each draw | The flat-varying convention differed between WebGL and Metal. Considerable GPU work overlapped other jobs. Switching saved only another 0.5 ± 0.2 W in Alder. | `WorldView` requests the first-vertex convention through optional `WEBGL_provoking_vertex` before drawing. Keep flat data identical across each primitive or check both conventions visually. |

At 60 fps, alternating the first two changes together in Alder yielded about 28.8 → 25.4 W for the whole machine, paired saving 3.3 ± 0.6 W. High grass yielded 23.2 → 22.7 W, saving 0.5 ± 0.4 W. The small field result deserves another measurement before promising it. Earlier attempts at coarser ground, filtering reductions, building occlusion and alternate-frame shadows had no clear net win. Removing MSAA or cutting pixels changed the picture.

**Repeat a reversible test.** On the compatible macOS lab, use a trusted local control. This example isolates the existing depth switch only. It will not reproduce a combined historic saving. Verify both visual states and check for scene or script errors.

```sh
mkdir -p output/perf/night
node tools/perf/turns.mjs now --places=Alder,2159:2899 --pairs=6 --seconds=8 --shots \
  --on='(await import("/src/game/style/depthFirst.ts")).depthFirst.on=true' \
  --off='(await import("/src/game/style/depthFirst.ts")).depthFirst.on=false'
```

`turns` alternates order, allows 900 ms after each switch and rotates once per sample. “Saves” is mean off minus on with standard error of paired differences. Compare the median as a check on outliers. Use at least six seconds per reading. Check weather separately because this tool forces hour but leaves weather moving. A transition that needs ten seconds to settle invalidates the default switch delay. For those cases use separate stabilized runs. On this platform the older GPU Energy counter wrapped at four joules. Use the corrected GPU channel in `watts.c`.

**Prove duration only when authorized.** In a quiet lab, start `node tools/perf/ledger.mjs record` in its own terminal. It builds macOS sensor helpers with clang and appends roughly five-second samples. Verify plausible, fresh readings. In a second terminal run `node tools/perf/proof.mjs base now --city=30 --field=15 --place=Alder --weather=rain`. This can take over 90 minutes. Stop the recorder you started afterward. Inspect `node tools/perf/ledger.mjs show output/perf/night 120` and `output/perf/night/proof.log`. The ledger view covers recent wall time. Separate runs by timestamp. Preserve power source, screen settings, background workload, hour and weather with the report.

- `proof` waits for six consecutive ten-second checks at level 0, GPU below 52 °C and machine below 9 W before each version. This is machine-specific and has no internal timeout. If sensors are missing or idle power cannot meet it, interrupt your own run and report that limitation. Verify the wet state has settled and the character actually traverses the field. Output intervals are 150 seconds and can overshoot short requests. Renderer frame increments count rendering activity, which may include extra passes. Cross-check player cadence separately.
- In the historical 30-minute Alder portions, the old version reached pressure level 2 after about eight minutes. The new one reached level 1 after thirteen minutes and returned to 0 after twenty-five. Weather differed. A later steady-rain run of the new version stayed at level 0 for 32 minutes. No equivalent old steady-rain sample was recorded. Treat roughly 25 W as a local observation. For a quick local sample on macOS, `notifyutil -g com.apple.system.thermalpressurelevel` reports only the current level.

## Visual proof

**The black haystack.** A solid-depth optimization passed five views but filled the holes around alpha-tested straw with invisible depth. Up to 3% of one haystack view differed. The corrected view had zero reported difference, along with nine further spots. Reproduce against a busy background with hay, a solid wall, a fading wall, layered leaves and a moving camera.

- In `src/game/style/lod.ts`, `solid` excludes materials with alpha test or alpha-to-coverage. A custom discard can evade this check. Only mark genuinely solid cuts. Layered crowns use a separate depth path preserving coverage through the alpha decision. Match vertex deformation, transform math and invariant position exactly in depth and color. Fading geometry retains its pixel test.
- Run `node --experimental-strip-types --test tests/cuts.test.ts tests/hay.test.ts tests/ridges.test.ts tests/picture-format.test.ts` for the relevant logical contracts. For visual confirmation in the lab, compare `node tools/perf/exact.mjs "2159,2899 3570,3786" now` and `node tools/perf/ridges.mjs "2159,2899 3570,3786" --height=0`. Replace coordinates with the affected views. The first compares lean materials against full materials at a frozen instant and reports same-material noise. The second tests occlusion. Neither guarantees that the affected object was visible. Also inspect depth toggled off and on, using the exact failing pose.

**Later regression checks.** December 26 work added `UNMARKED` for models without street details, retained full paint during fades, and kept sharp filtering on modern poured roads. Compare `marked()` in `src/kit/surfaces/wear-mark.ts` with the shader's `wearMark`. Some extra layers borrow the same bits. Check a memorial, vehicle, lit shop and plain wall. In `src/game/terrain/groundShader.ts` the gradient ratio is limited to three generally and eight on sharp surfaces. Measure texture fetches and power independently of that filtering ratio.

`src/game/style/pictureFormat.ts` chooses half floats in play for lamps or a wet view. Check `src/game/style/wet/index.ts` for both ways the surface qualifies. Heated lanes near the camera can qualify in dry weather. Otherwise wetness must exceed .01 and a paving page must intersect the conservative footprint in `pavingView.ts`. Check a wide view with paving at the edge, turn away and allow ten calm seconds for the return to bytes. Warm both formats, including water. Compare a dry farm, winter lanes, wet streets, dusk, night and the return to daylight.

The historical side-by-side pass found comparable images, 217 → 226 loaded programs and about 10–14 seconds to load on both builds. The observed 34 ms maximum was at 30 fps on battery, which could hide smaller hitches. No heat measurement accompanied this change. The format change halves color bytes per sample only where bytes are active.
