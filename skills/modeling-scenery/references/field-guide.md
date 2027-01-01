# From a prop silhouette to a walkable placement

All checkout paths start at the game root. Set `SKILL` to the installed `modeling-scenery` directory for the seam locator.

- [Inventory](#find-the-old-models-still-standing) · [Shape and lettering](#give-the-family-a-shape) · [Surface detail](#separate-paint-from-lighting) · [Plants](#keep-plants-attached) · [Wind](#hang-a-load-in-the-wind)
- [Moving sculpture](#fit-a-support-to-a-finished-motion) · [Cave](#hollow-a-cliff-and-control-the-reveal) · [Garden](#one-object-two-shapes-five-solids) · [Rails](#repeatable-rails-on-a-slope) · [Bridges](#check-a-crossing-as-one-piece) · [Seam locator](#find-a-reported-triangle-in-the-world)

## Find the old models still standing

Survey by position before filtering by asset family. This read-only example groups saved placement centres within 160 m of the Slate ring. Change the placement ID and radius for another site.

```sh
node --input-type=module - emerald.ring 160 <<'JS'
import { readFileSync } from 'node:fs'
const [, , id, radius] = process.argv
const { placements } = JSON.parse(readFileSync('data/placements.json', 'utf8'))
const pivot = placements.find(p => p.id === id)
if (!pivot || !(Number(radius) > 0)) throw Error('Supply a placement ID and positive radius in metres')
const rows = placements.filter(p => Math.hypot(p.x - pivot.x, p.z - pivot.z) <= Number(radius))
for (const [asset, group] of Object.entries(Object.groupBy(rows, p => p.asset)).sort()) {
  console.log(asset, group.length, group.map(p => p.id).join(' '))
}
JS
```

Include large footprints and paths whose centres fall outside the survey. Check the street from both ends for stray square steps, inherited houses and duplicate dressing. Keep deliberately reused assets. For replacements, reconcile IDs with the generator, rooms, entrances, collision and distant shapes. Check asset-keyed consumers even if placement IDs stay fixed. For example, `src/music/regions.ts` recognizes both the original and replacement stag. Recount after generation.

In `tests/slate-camp.test.ts` the district bounds catch a borrowed `north.mason` even though its name has no local prefix. Six workshops use two variants, three each of `emerald.cutter` and `emerald.cutter.saw`, both with a matching `.entry` recipe and `simple`. Inspect `src/kit/regions/emerald/camp/cutter.ts`, `frame.ts` and `rooms.ts`. The sawyers' roof turns a quarter turn. Both lodges keep heavy battered corners, a dipped ridge and flared eaves at a distance. Group repairs in a few areas of the roof. Independent contrast on every tile produces noisy stripes.

## Give the family a shape

For the lakeside houses, compare `form.ts`, `shells.ts`, `roofs.ts` and `hewn.ts` in `src/kit/regions/orra/village/`. Choose a main curve such as wall swell or ridge sag, then carry it through the joinery. Use `new Bend(out, map)` from `src/kit/bend.ts` to build adjoining panels through one mapping. It subdivides long faces while carrying the original UVs. Finish the receiving `out`. Reduce the displacement at a working door, keep the sill and moving leaf in their shared frame and inspect the returns around glass. Use `limb` and `loft` in `src/kit/organic.ts` for tapered timber and irregular sections. For a bank, see `bank.ts` and `walk.ts`. Step the edge with the contours and bury groups of broad stones of several sizes. Check the bottom of the wall from the path.

For a lit word, draw the baseline and stroke paths before making the tubes. Set side bearings by the shapes of neighbouring letters. Split sharp turns into round-ended strokes so they keep their thickness. Build distant ribbons from those same paths. Read the whole word on the actual sign from each approach by day and with bloom at night. Compare `src/kit/regions/goon/wall/letters.ts`.

Give a small symbol a meaning in the world. The Quiet Bell's grounded clapper signifies silence. Leave space between cuts and check contrast through the gameplay LOD switch. In `src/kit/regions/wayside/bell/index.ts` only the post needs a distant silhouette. The stones retain their carvings until they fade. Compare local ground cover in `site.ts` at the same scale and hour.

## Separate paint from lighting

- For flat bricks compare raking light on both the wall and paving. Trace the packed normal and height through `src/kit/surfaces/paint-glsl.ts` and `src/game/terrain/groundShader.ts`. Keep the same course offsets for paint and relief. In `src/game/style/parallax.ts` the ray uses UV derivatives and fades to normal mapping with distance. [Measure the cost](../../profiling-performance/SKILL.md) on the actual route.
- Check `careOf` in `src/kit/surfaces/wear.ts` before tuning stains. Only certain models receive marks. Trace sill runoff, eaves and damp at the foot through `wear-survey.ts` and `wear-glsl.ts`. Move past a fixed edge to catch sliding stains. A fixed windshield glint calls for checking the unlit paint.
- For plain paper, `src/boards/model.ts` uses a flat panel with equal corner shade and the same UV on every corner. A solid tint can still pick up grain. Inspect the placed sheet separately from the [dialog](../../recreating-ui/SKILL.md) in `src/ui/boards/BoardDialog.ts` with its slightly lighter grey writing area and short Remove action.

## Keep plants attached

Use [instanced planting](../../shaping-terrain/references/planting.md) for meadow and wheat. Compare blade density and colour to the soil on both sides of a fence, then walk back through the same stems to see the wake and recovery. For cut hay, match the height, layered locks, stray tips and full side profile in `src/kit/hay.ts` to the study and nearby crop. Check fine ends for collapsed triangles and cancelled normals after reduction and packing.

- For a flower box, compare `src/city/planting/shapes.ts` with `plantSway` in `material.ts` beside it. A tree's full displacement pulls leaves off a small plant. Scale the bend to the plant and let neighbouring tufts move together. Check attachment at the strongest gust from below.
- For rapid jitter far from the map origin, inspect `bow` in `src/game/vegetation/Foliage.ts`. Keep the spatial phase aligned to a fixed prevailing direction. Let live wind determine push direction and magnitude. Multiplying a changing heading by a kilometre-scale position can advance the phase several cycles in a second.
- Inspect a shrub and mature crown separately up close. Shade each clump as a volume and check for ink between overlapping leaf cards. Vary the crown profiles and retain the same placement, scale and heading through near, middle and distant views. `src/game/vegetation/Impostors.ts` captures carded forms with color and normals from eight directions and two elevations. Compare from across the river and from above.
- Removing a placed trunk can uncover a procedural replacement. Check `data/clearings.json` and `tools/clearings.mjs` before clearing a route. Recheck the walking lines, rendered trees and collision after regeneration. For encounter sites see [quest routes](../../designing-quest-routes/SKILL.md).

## Hang a load in the wind

A pivot swing moves a rigid body. In `src/kit/suspensionMesh.ts` a fixed loop holds twelve constrained links. The rope bows first and the rigid tire follows. Check that the midpoint leaves the straight line under a gust and the load coasts after it passes. See `tests/suspension.test.ts`. In `src/kit/laundry.ts` pin two clips to a sagging line and let the cloth grid fold below them. See `docs/wind.md` and `tests/wind.test.ts`.

For a local model register its rig through `ModelPack.rigs`, as in `src/places/highgate/models.ts`. Follow `src/kit/windProps.ts` for `split` into stationary and moving builders with the same pivot, a `flexible` factory for deformation and `excursion` for bounds. Keep the complete resting model for the editor. In Playtest compare a calm spell, a gust and a rotated placement. Look for sliding knots, stretching lengths, duplicate resting cloth and a snap when motion fades out.

## Fit a support to a finished motion

Before changing a monument's scale, lay out its swept footprint, walking ring, fountains and adjoining frontages together. Check the first sightline from the gate and look up from eye height on the ring. Keep the pedestal planted. Give the support author an isolated study, dimensions, moving attachment profile and volume to keep clear. Reserve the combined view for assembly.

1. Preserve the [finished contact motion](../../human-mocap/SKILL.md) down to the last visible ring. Apply one transform to both post-contact surfaces. Compare heels, ankles, contact and cut against the source through press and release, including decoded and GPU-interpolated poses. If a ridge affects both contour and paint, trace the first divergence before smoothing. In `tools/goon/monument/` both `statue-capture.mjs` and `motion-capture.mjs` exclude clothing displacement. A 4.5 mm shell would grow to 189 mm at 42× scale.
2. In pedestal coordinates, sample the decoded surface around the entire cut at both levels, between frames and across the loop seam. In this example `tools/goon/monument/pose.ts` provides `poses().sample(frame)`. Record the minimum and maximum radius and height by direction. Keep the full cross sections for concavities. With different loop lengths the two parts meet at different phases. Test the support against the union of the cut positions and the volume swept by parts that must remain clear.
3. Fit a low continuous web into the arm roots. Add height only where the high side of the moving cut requires it. Check **cover** and **clearance** separately. In a vertical section with one continuous top, cover is the lowest support top over all its phases minus the highest cut at that point over all load phases. Also check that the cut stays inside the sides and above the underside. Measure the smallest gap to exposed moving surfaces, other arms and pedestrian space outside intentional joins. Report the worst location, phase, level and signed margin for each check. A thick uniform collar can hide a seam while ruining the outline.
4. If the owner approves lowering the assembly, apply one rigid translation to the complete moving pair. Preserve relative transforms, scale, angles and timing. Refit the support, bounds, shadow, lighting targets, stills and atlas. Compare the actual decoded and placed heights in every level. A source height can precede a placement offset. Check the active checkout before reapplying a documented offset.
5. Study an isolated motion clip by limb. Vary the timing of each curl, twist, pause and release. Anchor the root and let the tip trail. Check tip curls after collision limits, wet highlights, taper and underside detail. Bake the loop and normals or joint transforms offline. Show the full support loop in close-up, then both parts moving from below and across the square.

In `src/kit/regions/goon/monument/` trace `index.ts`, `motion.ts`, `distance.ts` and `far.ts`. Compare the moving pair, its lighter mesh, the intermediate still and the horizon silhouette. Derive stills from an actual quiet pose and start visible motion there before catching up to the shared clock. Inspect `tools/goon/monument/far.mjs` for hidden trimming after a height change. Rehearse even the smallest mesh before a distant camera turn. See `tests/goon-surface.test.ts` and `tests/goon-statue-levels.test.ts`. Confirm the rendered installation as well as the local pose.

Keep projected figures and opaque sculpture distinct. For this monument `statue.ts` writes a 251/255 coverage tag with blending disabled. `vfx/assets/goon/light.glsl` protects the resolved silhouette, including partly covered edges, from moving streaks. Keep the intended surrounding beams. Compare identical frames with and without the field, checking the contour against both sky and buildings.

## Hollow a cliff and control the reveal

Read `docs/grotto.md` and `src/kit/regions/grotto/{plan,stone,index}.ts`. Start with a section through the ledge, tunnel, turn and chamber. Use separate reference views for the empty chamber and its focal prop when a figure obscures the shape. Match the prop's lean, scale, contact point, foreground equipment, depth and light direction from the intended eye.

- Set the shelf at the approach grade. Mark only the exposed slice of the excavation `open`. Keep floor and ceiling limits under intact terrain, a solid roof, support above the lip and side solids along the dogleg. Use several boxes around an inclined hull so the passage stays open.
- In `stone.ts` follow `gallery`. Vary centre, width, crown height and slant between arch sections. Join corresponding vertices with inward-facing panels and leave a deliberate opening at the turn. Taper projecting ribs into the wall and floor. The near `whole` includes the fitted props. The distant version needs only what is visible from outside.
- Follow `tests/grotto.test.ts`. Cast eye rays to the top, sides and bottom of the subject. Rock should screen the whole outline outside and at the mouth, then clear it after the turn. Check grounded travel in and out, the summit above, the prop against floor and vault, and restoration on cell eviction. Verify the same reveal in follow camera. For an underground shot set `floor` per `tools/shots/README.md`. Compare the current revision against the reference even if an earlier walk passed.

## One object, two shapes, five solids

Keep an open garden low against the ground. Let the furrows and crops dominate. In Ash Mill a single bowed timber carries the grain across every bend. Match the broad colour shapes of the surrounding field and judge the soil at walking distance. Remove obsolete side barriers from collision.

Study `src/kit/radish-bed.ts` alongside `src/farm/grade.ts`, `src/kit/villageCatalog.ts`, `data/placements.json` and `docs/farm.md`. The placement is `ash.market.radishes`. The module is `market.radishes`. Use the latter for the mesh command. For a new locality-specific model follow [place streaming](../../streaming-places/SKILL.md) and register via the place's `models.ts`. This older village example demonstrates construction, not where to put a new local asset.

1. **Mark hard points first.** In this case the bed is 4.3 × 2.35 m with a nominal height of 1.22 m. Local X runs across the rows. Two posts at X ±1.37 and Z −0.96 stand in front of a rail at Z −1.08. A tool and a sign sit on the left. Put the matching near and simple elevations in one local function. Here the surveyed plane is `−0.082 + 0.14x + 0.109z` metres relative to the bed pivot. Resurvey it if moving the bed.
2. **Make a cross section, then sweep it.** The board is 0.23 m tall and 0.084 m deep. One cropped corner catches a warm edge. Use five longitudinal stations, with X `[−1.68, −0.78, 0.04, 0.92, 1.68]` and drops `[0, 0.046, 0.059, 0.023, 0.036]` from the surveyed plane plus 0.535 m. Connect corresponding edges with `Joinery.panel`. Cap the two ends with opposed winding. Avoid buried end faces at every bend. Separate box segments produce ambiguous caps and broken highlights.
3. **Give adjacent strips a common grain.** Derive U from the longitudinal coordinate divided by 3.5. Both faces touching the station at X = 0.04 must sample U = 0.01143 there. V spans 0.32–0.62 for the long faces. Check the edges with grazing light. A seam still visible with no overlapping triangles often means the face has restarted its UV strip. For the soil, replacing a stretched 192 px sample with a 1,024 px painting helped only once the sculpted ridges followed the painted rows.
4. **Spend detail where the player reads it.** The close can has a turned rim, dark opening, brass rose and wire handles. The distant version uses a seven-sided body, a bent handle and a short spout. It keeps the same attitude and supporting stone. The distant sign keeps the red root and green crown. The distant board can be one sloped rail. Drop little blades and face perforations. Check that the dark space under the board and around the handle stays open.
5. **Author what blocks the player.** Three narrow boxes follow the fall of the wood at X = −1.1, 0 and 1.1. Two more cover the marker and the can. Neither furrow needs a box. Keep personal growth out of the shared static mesh. Compare the collision path in `src/kit/collisions.ts` to the rendered supports. Rebuild shared geometry when changing solids. For server implementation follow [networking](../../spacetime-networking/SKILL.md) and its public BitCraft source check first.

Cross the former fence line, return along the rows and reach the carrots. Inspect the growing and harvested plot from the same camera. For personal crops verify that two players can harvest separately.

## Repeatable rails on a slope

The original split-rail construction ended at 84 triangles for one connected bay including its shared upright, down from an intermediate 88. Treat this as an example of measuring the unit that actually repeats. A path of 60 bays pays for 60 panels and either 60 or 61 uprights. Measuring a closed box with two end posts per bay doubles the wrong part of the estimate.

Here is a **scratch document** for a path preview, separate from the saved map. Choose a clear location before merging any row.

```json
{
  "version": 1,
  "placements": [
    {"id":"sample.rail","asset":"farm.rail","x":2100,"z":2720,"yaw":0,"scale":1,"path":[[0,0],[6,0],[6,-3]]}
  ]
}
```

With width 3 m, the horizontal run creates two spans at yaw 0. The last span runs toward decreasing Z at yaw π/2. The centres should be (2101.5,2720), (2104.5,2720), (2106,2718.5). Check the following independently.

- `src/kit/paths.ts` stores points in local metres, first point [0,0]. It rounds each length divided by nominal width, then distributes the remainder evenly. A closed run adds the closing edge automatically. Repeating the origin at the end would create a zero-length edge. The source ID remains selectable. `bayKey` differentiates the streamed instances.
- `src/kit/bays.ts` samples the heights at both ends. If a nominal 3 m panel spans 3.3 m and rises 0.45 m, its local X column at yaw zero becomes (1.1, 0.15, 0). Its pivot sits halfway up. Uprights keep the ordinary uniform transform at their own ground heights. Rotating the whole unit to fit the grade leans all the posts.
- For a new type, follow the existing type through `canRepeat`, `buildBay` in `src/kit/fence.ts`, the catalog and the renderer. Check the near model, `:panel` and `:post` separately. Walk the final endpoint and leave its anchor cell. A missing endpoint only after moving away suggests a packed row lost `endPost` or became dependent on the first cell.

```sh
node --experimental-strip-types --test tests/paths.test.ts tests/editorPaths.test.ts
npm run mesh:check -- farm.rail
```

## Check a crossing as one piece

Start from both banks. Follow the same profile through `tools/city/bridge-decks.ts`, the near and distant boards, walk support and quay openings. Compare both corners of a skew landing after `tools/city/bridge-grade.mjs` adjusts the terrain heights in centimetres. The ground needs clearance under the deck and a reachable first lip. Keep the crown in the reduced mesh.

Use the bridge checks in `docs/geometry.md` after the affected bakes. In `tests/bridges.test.ts` the three lateral probes compare terrain and foot support. Also traverse the centre and edge lanes both ways on foot and by trike without jumping. For inverted or sunken wheels check floor sampling near rider height in `src/mount/saddle.ts`. Bare terrain may be far below. See [water, banks and roads](../../shaping-terrain/references/water-and-roads.md).

## Find a reported triangle in the world

The [seam locator](../scripts/locate-seams.mjs) reads a generated report and placements using Node. It sorts remaining findings by the checker's rank and local overlap area, then transforms centres, outward normals, gap and area. It does not load game code or change files. The preceding mesh check writes its usual reports. Run it on the same checkout as the placements.

```sh
npm run mesh:check -- alder.quay.12a
node "$SKILL/scripts/locate-seams.mjs" output/geometry/alder.quay.12a.json alder.quay.12a --site alder.quay-1.134 --limit 1
```

For a report containing several levels, pass the exact ID from `models[].id`, including `:simple` if relevant. A separately scanned suffix uses a hyphen in the **filename**. Omit `--site` for a slab with `origin` or a model with only one placement. Use `--placements FILE` for a corresponding exported placement document. Paths, segmented rigs, templates and unplaced assets require their own runtime transforms.

One earlier quay report had a same-finish limestone pair at local (4.27722, 0.8, 5.44174). With origin (3455.076, terrain, 3732.85), yaw 0.38848 radians and scale 1 the helper gives X 3461.09574, Z 3736.26612 and an upward normal. **Y = 0.8 is relative to the placement base** when the origin contains null. Resolve the terrain at the placement pivot, then add the offset. An explicit placement Y or a fabric origin supplies an absolute base. Keep the camera above this particular pair and orbit obliquely. A future report may identify a different seam.

| Finding | Next move |
| --- | --- |
| `stats.changed` or `stats.pending` on a fresh check | Run `npm run mesh:fix -- alder.quay.12a` for that scope. Review the place repair diff, rerun check and reload. The fix report counts changed records during that run. |
| Clear mixed finishes with no pending fixes | Inspect the real join. For brick leaking through trim, replace duplicate ledges with one projecting lip. Check related variants for holes from above, below and both sides. Use `--strict` for a deliberate mixed-finish gate. |
| Same finish, no view of the seam | Inspect an oblique angle before changing it. The normal probe alone cannot settle visibility. |
| Flicker only as LOD changes | Compare near and simple pivots, extents, fade and depth coverage. The checker never compares the two meshes. |
| Black straw tips or opaque gaps | Compare the affected haystack with and without the depth prepass at the same pose. Inspect `src/kit/hayPaint.ts`, `src/game/style/lod.ts` and `depthFirst.ts`. Keep cutouts out of the solid pass. A dedicated depth pass must match the colour pass's holes. |
| Black or teal dashes along planks | Repeat a small sideways move with ink disabled. Check `bridged` in `src/game/style/Contours.ts` and water through gaps separately. Follow the [ink and backing checks](../../weather-and-light/references/lighting.md#separate-sky-transparency-and-ink). Preserve real openings and rail silhouettes. |
| Bright dashes that follow lamp light | Isolate lamp pools and contact shade. Thin joints can skew normals reconstructed from depth. Inspect the reciprocal-depth samples on both sides in `src/game/style/surface.ts`, shared by `LightPools.ts` and `Occlusion.ts`. Retest the same camera move under the lamps. |
| A whole moving building flickers | Remove overlapping thresholds. Keep opaque instance matrices local to the moving deck under a shared parent, and use world transforms for visibility. Millimetre trim can round onto walls far from the origin. Where buildings share a coarse floor, switch their replacements together after loading. Exclude the solid silhouette's shadow from the furnished rooms. See `docs/castle-inside.md`, `src/strider/inside/close.ts` and `src/strider/shadow.ts`. Check the deck in motion. |
| Clean mesh, wet road showing through a bridge | Test support and terrain together. At West Gate, grading the terrain below the deck before centimetre packing resolved the overlap. Moving a bolt or re-running the repair would leave both surfaces coplanar. See `docs/geometry.md`. |

After changing a simple recipe, dimensions or placement, regenerate scenery. After changing walkable surfaces or solids, coordinate the matching local server geometry. Verify from normal play with the actual far shape loaded, then approach the object. Record the model IDs, the camera path and any remaining visible flaws.
