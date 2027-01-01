# Move weather and props with one wind

## Pick the owner

`src/climate/index.ts` resolves steady wind, gusts, rain, falling snow, ash, dust and storm into `src/game/weather/state.ts`. `src/ecs/wind.ts` turns climate strength into a moving local wind vector in metres per second. `src/game/weather/index.ts` distributes it to visible weather. A vanishing umbrella of rain, a rigid swinging prop and a missing footprint belong to different systems. Inspect them separately before tuning the shared forecast.

| Symptom | First inspection |
|---|---|
| Correct forecast, nothing falling | Resolved intensity, chill conversion, `cover.roof`, camera shelter, effect visibility and instance count |
| Rain visible behind the sky or reflected twice | Stage selection, premultiplied alpha and depth comparison in `particles.ts` |
| Ground splashes floating after travel | `survey.ts` full refresh at activation and after a jump, sample pitch, terrain and water level |
| New snowfall, clean ground | Permanent snow depth, elevation, winter ellipse, heated lanes, lake ice and grass exclusion |
| Cloth moves but canopy points elsewhere | Local axes and yaw, shared wind heading, camera-relative versus world-space displacement |
| No motion in editor | Preview uses resting mesh. Check a playtest near the rig, then inspect user-visible transitions. |
| Piercing buzz in fair weather | Solo day and night beds and occasional calls in `src/app/ambience/places.ts`. Keep the continuous grasshopper and cricket loops out. Preserve wind, night owls and local cues. Listen through dusk and a weather change before claiming a sound fix. |

## Extend a weather layer

1. Prefer an existing layer in `src/game/weather`. `Rain.ts` combines `Streaks.ts` and `Curtains.ts`. `Snowfall.ts` uses camera-following boxes with separate drifting, deep and defocused flakes. `Spindrift.ts` handles snow blown along the ground. `Sand.ts` and `SandWall.ts` cover dust and storm fronts. `Ash.ts`, `Motes.ts` and `Birds.ts` have distinct regional behaviours. For a place-specific visual or authored effect, load it through [place streaming](../../streaming-places/SKILL.md) and [the effect project](../../authoring-vfx/SKILL.md). Avoid embedding a bespoke effect shader in the game source.
2. Preserve update order. Lightning precedes the falling layers because they read its flash. `Lightning.ts` uses a shared clock, seeded spatial pattern, 5-second beat and 620 ms bolt lifetime. Use a stable event time and world position for anything that two nearby observers should see together. Keep cosmetic particle motion local. For audible changes, keep the edited wind and rain recordings on the environment mixer. `blend` in `src/app/ambience/places.ts` crossfades patter, steady rain and downpour by resolved intensity. `src/app/ambience/index.ts` delays thunder by distance. Audition the [actual recordings and loops](../../integrating-sound/references/workflow.md#weather-and-moving-bodies) in isolation and in the mix. Avoid synthetic noise or a second always-on weather loop. Check a dry control, shelter and exit.
3. Reuse the stage channels. `hang` in `particles.ts` installs a hidden camera-driven mesh up front. `hangOver` targets `waters` after water has been drawn, rejecting open sky and fading over a small depth gap at solids. `hangInFront` adds a complementary sky draw so the same pixel is never processed twice. Preserve premultiplied colour and existing scene alpha tags. A drop added to the wrong scene may appear behind water, in a reflection, or trigger land grading in the sky.
4. Maintain a bounded population with stable seeds. Update time, force, colour and world offset in existing uniforms. Wrap the volume around the camera without moving the pattern with each turn. Fade near the lens and at far edges. Use `pixelAt` for screen thickness across resolutions. Skip updates when strength is negligible and all layers are hidden. On fade-out allow the final update to switch visibility off. Dispose both meshes, materials, owned geometry and local survey textures through their owner. Avoid disposing shared climate data.
5. For rain, compare light drizzle, heavy rain and gusts against both light sky and dark foliage. The current near streak layer allows 3,400 strokes, near/far parameters 17/46 m, thickness 0.0028 and exposure 0.062. Fall speed ranges from 4.5 to 11.5. The slant takes half the air vector so heavy drops still fall downward. Rebalance stroke length, count and curtain opacity separately. If the whole horizon turns white, reduce the distant layer before thinning every near drop.
6. For impact rings `Splashes.ts` instances up to 460 ring/crown pairs over a 26 m field. It samples the higher of ground and water at 0.5 m pitch. `survey.ts` wraps 64² height posts, refreshes newly entered strips plus three rows per frame, and can do a full refresh after inactivity or a jump. Check a puddle, slope and river bank. A decorative upper balcony may need its own support solution. The terrain survey alone cannot see every deck.
7. `readAir` combines the active key, sky fill, flash, sight distances and shelter. `WorldView` takes the larger of camera indoor share and place roof cover. The local roof path additionally attenuates rain, snowfall, wind and gust. `openSky` suppresses nearby particles under shelter and eases them back beyond roughly 9–16 m for views through openings. Reset place roof contributions when leaving or unloading. Test a warm room looking out at snow, a threshold in motion, a deep tunnel and exit to open ground. Preserve outside weather where it should remain visible.

## Keep tracks attached to the right material

Falling snow comes from the climate. Settled cover uses `src/world/Snow.ts` and its shader counterpart `src/game/terrain/snow.ts`. They combine elevation, a wandering snowline and the winter ellipse. In the shader upward-facing patches retain more snow, while undersides remain readable. `thaw.ts` handles heated areas. If changing the line or its shape, compare CPU and shader depth at the same metre points and inspect ground, props, grass and minimap. Follow [terrain](../../shaping-terrain/SKILL.md) for bake dependencies.

`src/game/terrain/trails/soft.ts` selects snow, desert sand or kiln ash. A floor or jump at least 0.3 m from the survey does not stamp the ground. Ice and fully heated lanes suppress powder. Sand edges average four neighbouring region samples. Maximum visual sink is about 11.5 cm in snow, 4.5 cm in sand and 4 cm in ash. Changing the snowflake count cannot fix footprints on a bridge.

Follow `contacts.ts` into `trails.ts`, `tracks.ts` and `map.ts`. The 1536² wrapping map uses 4 cm texels over 61.44 m. It stores depression and a raised ridge separately. Keep texels fixed in world space as the window moves, clear newly exposed strips and clear the whole target on a distant jump. Test left/right alternating marks, a continuous skid, stopping, jumping, thaw boundaries, a second traveller, a loop around the wrapping edge and a teleport. Verify no connecting furrow over an unloaded area. For grass spring-back use the [grass wake](../../shaping-terrain/references/planting.md) instead.

## Keep the wave stable far from the origin

Watch a stationary clump at Eastwatch or the guardian near (12156,2110) in a gale. Compare the movement of one tip against the root and against its neighbours. If tips twitch even though the wind changes gently, inspect `bow` and `sway` in `src/game/vegetation/Foliage.ts` before reducing gust strength or frame rate.

- A phase like `time * speed - dot(root.xz, heading) * frequency` multiplies every small change of live heading by the distance from the map origin. At 12 km, even a 0.001 change along that axis with frequency 0.09 moves phase by 1.08 radians in one step. A test near the origin can miss the bug.
- Use a fixed spatial wave vector and a continuous clock. Bamboo uses `leafClock * .85 - dot(root.xz, vec2(.101, .007))`. Use the live direction for the displacement vector, and gust strength for amplitude. Anchor the stem, bend the culm progressively and lower the tip as it bows. Keep the same deformation in the colour and shadow draws.
- Compare adjacent rows and watch the wave travel for several seconds, then back through the 110–160 m fade. Check a tree near the origin as a control. Wind rig tests cover swinging props. They cannot prove that the foliage shader looks steady in motion.

**Potted leaves come loose.** Inspect `plantSway` in `src/city/planting/material.ts`. Tree-sized displacement detaches small sprigs. Scale sway by plant reach and keep nearby leaves moving together. Compare the same twig in still air and a gust.

**The field flashes or lies flat.** Follow the [instanced crop and grass checks](../../shaping-terrain/references/planting.md#diagnose-grass-in-motion). Freeze both wind phase and strength before stepping across the 5 and 11 m LOD changes. Shape and pigment must blend together. For stalled waves inspect upright rest bend and blade width, then restore wind and check recovery. Compare a green verge and golden barley. Preserve the warm bloom in the grain when evaluating stronger shading. Compare static lighting cost separately from moving through the field.

## Fit a swinging sign, lantern, cloth or wheel

`src/ecs/wind.ts` starts with prevailing X=3.1 east and Z=1.6 south in m/s. The world weather component owns these velocities, oscillation phase and `gusts`. Setting gusts to zero leaves a steady vector. Zero both velocities for calm. The climate's normalized wind and shared gust are separate inputs. `forceOf` typically follows 0.5 + steady + 1.5 × gust with a neutral fallback for two zero inputs. The force is eased over about 1.1 s, with local variations in heading and strength. The visible particle vector takes this direction and sets its own magnitude. The sky smooths speed but retains a fixed heading so an entire cloud deck cannot rotate with each gust.

1. Identify the stationary support, actual hinge or knot, payload centre of mass and swept volume in the model's local metre frame. For a single suspension use `pendulum`. For paired anchors along local X use `hinge`. For a wheel on local Z use `rotor` and omit length and damping. Keep the complete resting model for the editor.
2. For local scenery use the owning model pack's `rigs` list, as in `src/places/highgate/models.ts` or `src/places/wayside/models.ts`. `src/kit/windProps.ts` gathers the rigs. For a whole moving model a profile may suffice. Example fragment for a model whose top hook is at Y=2.5 m:

```ts
const lanternRig = {
  kind: 'pendulum',
  pivot: [0, 2.5, 0],
  length: 0.65,
  range: 30,
  excursion: 0.7,
  response: 0.06,
  damping: 1.1,
} satisfies Rig
```

3. When a post must stay fixed, supply `split` with stationary and moving builders using the same origin and scale. Include both pieces in the resting recipe. For deforming rope, use `src/kit/suspensionMesh.ts` and `src/ecs/suspension.ts`. The latter advances at 120 Hz and solves connected lengths together under load. The tyre swing uses 12 links. Two chain anchors can share the planar solve for a rigid board. For laundry use `src/kit/laundry.ts` with fixed clips and stretch, shear and fold constraints. Watch the knot under load and the fabric on gust reversal. A flexible driver exposes local `step(dt, x, z, scale)`, `pose(weight)` from rest, `reset()` and painted geometry.
4. Project world wind into the placement's lateral and axial components. Rotate a second instance by 90 degrees and verify the response changes. Pilot with the existing swing at 32 m, forge sign at 34 m, laundry at 38 m or windpump at 96 m as scale references. Preserve the outer-quarter fade to rest. A rotor should coast and hold its angle. Bound culling by `excursion` under a gale and check the shadow pass too.
5. Keep motion local to resident entities. Preserve the entity across neighbouring cell changes, release it and dynamic buffers on unload, and simulate only inside range. A swaying decoration normally leaves player collision unchanged. A traversable moving support needs [movement](../../multiplayer-movement/SKILL.md) and [networking](../../spacetime-networking/SKILL.md) before implementing shared behaviour.

## Verify first use and steady state

Use `node --experimental-strip-types --test tests/wind.test.ts tests/snow.test.ts tests/trails.test.ts` for related changes. Rehearse all affected scene, shadow and water paths during `WorldView.prepare`, including material variants hidden by the starting weather. A compile without a draw does not warm the complete path. For late place content use the place loader's offscreen warm-up. Start clear, trigger rain, enter shelter, return to sun, force snow and gusts, perform a hit and leave the site. Report actual program counts and frame times at the first switch, during steady precipitation and after unloading. If a spike has no new program, inspect texture uploads, full survey refresh, instance buffer changes and overlapping translucent pixels.
