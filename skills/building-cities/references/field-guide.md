# From survey to a street worth walking

[What makes this place different?](#what-makes-this-place-different) · [Compare the walk before moving a town](#compare-the-walk-before-moving-a-town) · [Freeze the drawing without freezing the art](#freeze-the-drawing-without-freezing-the-art) · [Make the door packet reproducibly](#make-the-door-packet-reproducibly) · [One family per assignment](#one-family-per-assignment) · [Alder's approach and why the first pictures fell short](#alders-approach-and-why-the-first-pictures-fell-short) · [Walk the map twice](#walk-the-map-twice) · [Diagnose a street at player height](#diagnose-a-street-at-player-height)

Use the [workflow](workflow.md) for the build sequence. Use this guide to choose a pilot, brief builders and diagnose a technically complete but unconvincing city. The dimensions below belong to Rivetland examples. For a new settlement, measure its own roads, actors, terrain and views.

## What makes this place different?

Before drawing, name who works here, who has power, what paid for the buildings, what the visitor sees first, and what must stay quiet. Decide era, wealth, upkeep and audience separately. Give the builder one local reference and one exclusion. Reuse the construction process across towns while choosing the palette, people and density locally. A regional painting may show an obsolete settlement.

| Place and sources | What a player should find |
| --- | --- |
| Ash Mill, `docs/concepts/ash-mill/round-01/` and the prop gallery | A sunny, modest childhood village. Match grass to the green ground inside and tied hay to the gold fields beyond. Keep the well, one ordinary produce stall and the smith's work. The original direction called for a handful of people at chores, with room to be alone. A sooty hearth, coals, tools and someone using them do more here than striped awnings, bunting and parade crowds. |
| Alder, `docs/alder.md` and `docs/concepts/alder/look/` | A bright river capital. Build up from the quay to the arcade in [distinct levels](#alders-approach-and-why-the-first-pictures-fell-short). Keep the light airy, broad pastel walls calm, and a focal accent strong. Plant the banks and break up repeated hillside materials beyond the roofs. |
| Lake Orra, `docs/orra.md`, `docs/concepts/lake/build.md` | Rural Oregon and Montana. A white timber church on the hill, a working waterfront and campers on curved river-stone banks. A wrong regional church needs a new architectural study and silhouette. Recolouring the same mass leaves the mistake intact. |
| Skeld, `docs/skeld.md`, `docs/concepts/skeld/build.md` | A working station in permanent winter. Worn steel, dull oxide red, moss and ochre. Follow the heat pipe to the thawed road. Keep the bright recreational colours at the lake. Snow needn't turn the station into a holiday fair. |
| Highgate, `docs/highgate.md`, `tools/highgate/design.mjs` | Art Deco basalt towers and ice-blue glass above warm shops. Follow the climbing tram and cable routes. Give towers usable lobbies, floors, lifts and rooms. Check the courtyards behind the avenue for empty ground left by the blockout. |
| Slate, `docs/emerald.md`, `docs/concepts/emerald/` | Dusty quarry, stepped cuts, rough timber huts, wood over stone, blunt watchtowers and an armed inner checkpoint. Show coercion with who overlooks whom, imported military technology and the route of the ore. Avoid palace finishes, fantasy spikes and a uniformly flat town pad. |
| Reed End, `docs/reed.md`, `docs/concepts/reed/plan.md` | Rain and fog over a reed-thatch settlement on dry land. The ship church, lamps, fields and vineyard belong on the plain. A long gentle valley reaches the wharf. The timber cliff stairs, cargo tunnel with cable carts and drowned marsh each have separate approaches. Check `reed-village` and `reed-light` with `--weather auto`. The current 108 huts outgrew the early capacity study. |
| Goon City, first section of `docs/goon.md` and `docs/goon-look.md` | The later brief supersedes the family audience in `docs/cities.md`. Affluent, edgy adult nightlife, roughly four parts contemporary Tokyo neon to one part inherited steam infrastructure. Let dress, clientele, privacy and lighting carry that brief. Avoid both spa-like cleanliness and dereliction. Preserve the approved gate and open arch. Its hologram and the solid animated centrepiece are separate commissions. |
| Walking castle, `docs/castle.md` and `docs/castle-inside.md` | Keep the white hen legs. Stack distinct steam, diesel and neon buildings above them, with deep gaps and a continuous walk through the rooms. Drop medieval turrets and any abandoned theme's props and sounds. Check the [moving deck](../../modeling-scenery/references/field-guide.md#find-a-reported-triangle-in-the-world) for overlapping detail levels. |

For a long route put the heights beside the map. In the Reed End study, dropping 200 m over 1,075 m straight needed roughly 1.5 km of winding road for a 13% average grade. The cargo route fell about 200 m in 596 m. Cable haulage made sense there. Check the worst local slope, transitions, return trip and sightlines before choosing a transport mode.

## Compare the walk before moving a town

When the brief names a reference, check its map, human scale, approach and actual routines. Use the relationships to design an original place. A list of parallel quests or landmarks misses the walk. Compare the reference **and the existing game** before drawing the proposal.

1. Choose the public entrance by following the road to the objective. Rotate both overheads so the player enters at the bottom and faces the inner gate at the top. Keep north arrows, a metre bar and handedness. In X/Z, let `f` be the normalized direction from the entrance to the objective. For an offset `d` from the entrance, forward is `dot(d,f)` and right is `dot(d,[-f.z,f.x])`. Never mirror the map to hide a reversed turn.
2. Establish metres from known units or measured landmarks. Check against a standing person and a second feature such as the spectator ring. Mark estimates separately from surveyed coordinates. A request for four times the **area** doubles both lengths at fixed aspect ratio. Confirm the affected boundary on a marked drawing.
3. Mark both outer gates, inner gate, guide's seat and home, guard, arena and branches. Draw the section uphill. Compare signed offsets, walk distances, route choices, enclosed area, size of the inner court and clearances to cliffs, existing works and roads. Show the mismatches while the proposal is still on paper.
4. Preserve the requested scope and approval point. After approval move the allowed placements, terrain, routes, actors, door approaches, transport and quest targets together. Check both states of a relocated character and that every prerequisite item remains reachable before its gate opens. Diff the *resulting* overhead and elevation against the proposal.

Slate's first approach used a side gate. The mentor ended up across town. See `docs/research/slate-north-gate/README.md` for the horizontal comparison and `docs/emerald.md` for the later built grade. Start with the [reason to travel and access states](../../designing-quest-routes/references/gated-hubs.md). Faber's letter sends the player from Alder to Otmar's fire outside Slate. The guest ring admits the wearer. From the north arch toward the inner gate the route climbs 8.7 m in 56 m. Otmar then sits about 40 m in and 9 m to the player's left, near Dreel. Mark both posts and the Watch's uniform on the route sheet. The pit branches left, the market right. The ore cart also uses the north opening. Verify against `tools/emerald/camp.mjs`, `data/placements.json` and the `emerald-office` folk data.

## Freeze the drawing without freezing the art

The first Goon City pair established a convincing **building**, but a bulk run made steam machinery the whole city's identity. When direction changes, stop affected jobs. Keep the survey intact. Revise the active proposal at its existing link, including thumbnails, enlarged views, descriptions, search and builder packets. Identify studies awaiting approval separately from the edition on display. Keep retained parts and explicit exclusions in every affected assignment.

1. Show a gate-to-landmark view and a whole block with streets, water, terrain, plausible daytime use and a pedestrian. Establish a district's visual language before commissioning an inventory.
2. Pair a prominent venue with a constrained case, such as an unadvertised upper room over a five-metre frontage. Read the interior from its doorway and the exterior from across its actual street. Give a private venue an ordinary façade, controlled entry and an occupancy limit. Check [who can see into the room](../../furnishing-interiors/references/field-guide.md#check-a-venue-against-its-use) from the street and hallway. Infrastructure gets a route and section drawing unless it really has rooms.
3. Begin with an architectural drawing of the existing city. Use an overhead and a rotatable ink view for height. For the proposal switch between named colour zones and building footprints. Hover shows purpose, size and zone. Click reveals storeys and units. Give each venue type a filter. Join the map, paired gallery, schedule and move list by stable address ID. Reopen the actual review link and check thumbnails and expanded views after a correction. Preserve selection on close and resize. Check any promised standalone export offline.
4. If new art is authorized, pass the measured view, district palette and approved pair to [generating references](../../generating-references/SKILL.md). Start with one comparison. Keep doorway centres, camera, silhouette envelope and neighbouring frames constant. Avoid a generation batch while a design correction is pending.
5. Recount uses from the current data. Of 169 addresses in `data/goon/sites.json`, 72 have `commercial` set. These include 36 marked `For rent`, six casinos and six themed gacha shops. Leave rentals enterable and empty, including the former clinics. Retire obsolete cinema and bird branding without renaming stable IDs. Check search and filters for the actual equipment, including reels, claws and capsules. Confirm which machines work before promising playable activities.

**Reproducible paired brief** for an original two-use building, adapted to the real survey below.

> Show a 10 m wide, five-storey building from the opposite pavement at 1.65 m eye height. Use the supplied blockout camera and opening mask. The central shop is awaiting a tenant. Keep its glazing unlettered and its lit entry empty. The narrower residents' entrance sits 3.4 m to the right in building coordinates. Give the upper homes recessed windows, varied warm light and a projecting cornice. Violet evening air, copper service pipes with real fixings, warm light reflected on wet stone. Reserve the pavement for walkers. In the companion image, stand just inside the residents' door, face the landing and show the same sill, window rhythm and street colour. Keep the shop behind a partition.

## Make the door packet reproducibly

In the target checkout, with Node 22.18+ and `SKILL_DIR` set to this installed skill directory, run [site-packet.mjs](../scripts/site-packet.mjs). This read-only helper imports the checkout's own TypeScript, so use a trusted checkout. It needs no server or world bake.

```sh
node --experimental-strip-types "$SKILL_DIR/scripts/site-packet.mjs" plaza-s.0 air meridian
```

Pass one or more distinct **raw** GC/03 site IDs. Unknown or duplicate IDs fail before JSON output. The result uses `data/goon/sites.json` and `frame` / `headhouse` from `src/kit/regions/goon/blocks/contract.ts`. The script computes plan coordinates only. It cannot detect absent placements, passing room tests, missing reference art, bad mesh faces or terrain intrusions. The outside/inside probes hold sill height constant. Sample actual walk support separately. Inspect photo references locally and include only approved material in a handoff.

For `plaza-s.0`, the drawing maps to asset `goon.gc03.plaza-s.0` and expected placement `goon.plaza-s.0`. Pivot (2582.5, 202.4, 5809.1), yaw π/2, width 10, depth 12 and height 22.33 m. For a local (u,v,t), yaw θ, world position is (x + u cos θ + t sin θ, y + v, z − u sin θ + t cos θ). The façade faces +X. The two sills are both 12 cm above grade.

| Opening | Local X | World X,Y,Z | 1 m outside, X,Z | Clear W×H |
|---|---:|---|---|---|
| Shop | 0 | 2588.5, 202.52, 5809.1 | 2589.5, 5809.1 | 1.6×2.45 |
| Residents | 3.4 | 2588.5, 202.52, 5805.7 | 2589.5, 5805.7 | 1.4×2.35 |

A planter at the second probe clears a centreline-only test while trapping tenants. Transform the two jambs as well. Keep sight, headroom, door swing and a capsule-wide approach free at both doors. Run the same survey at `air` for the roof lift. Its floor heights and those at `meridian` have special rules. Never infer ceiling levels by dividing skyline height by storey count.

## One family per assignment

The GC/03 team used a coordinator for the map, generated data, registry, shared modules, collision, visual proof and integration. The empty blockout used final IDs and was walked before dispatching detail. The initial breakdown covered 35 packages, including infrastructure and shared work. A single final street and one room supplied the common recipe. A building count cannot prove that the room, light or activity works.

Where authorized, the team used noninteractive Opus workers, medium effort for repeated families and high for a signature building, deformation or hero prop. It verified the requested model before assigning work. Model selection is project-specific. Use the same handoff sequentially if delegation is unavailable. For parallel work cap concurrency by machine load and serialize expensive render, modelling and bake work. Never place a self-queued job inside a second acquisition of its lane. Keep the pilot playable while new work is staged.

Copy this assignment into the work order and fill every bracket. Treat the handoff as a scope limit.

```text
Assignment [family]   Revision [drawing and kit]   Effort [chosen tier]
Own [one module / directory]. Deliver [raw IDs]. Coordinator owns [registry, shared data, generated output].
Inputs [per-ID packet] [approved exterior and room views] [representative matched camera].
Keep [approved parts, sill and window schedule, clear paths, access hours, roof use].
Exclude [rejected motifs and superseded studies]. Show [local use and grade from the street].
Reuse [kit, finishes, signs, door leaves, room handoff]. Unique cue [recognizable shape or use].
Draw near, simple silhouette and optional small detail. Reserve [triangle and light budgets].
Do not change [named neighbours or shared interfaces]. Return the registration line separately.
Stop when these files are authored. Return changed paths, covered IDs, missing IDs and exact unknowns.
Coordinator runs combined checks. Retry only a named failure assigned back to this family.
```

Adapt the actual GC/03 `GoonExterior` seam under `src/kit/regions/goon/blocks/`. Inspect `ART.md`, `shell.ts`, `leases-palace.ts` and `families.ts`. For new place content use its own [streamed package](../../streaming-places/SKILL.md).

- `build(k, f, entry)` forwards `entry` to the envelope. In entry mode the room supplies glass, leaves and lining. Never put a decorative wall or an extra luminous plane over the aperture. Windows are centred, doors measured at the sill. Map faces 0–3 to +Z, +X, −Z, −X. Use `along` when rotating the drawing face. Restore `k.face` and `k.crease` to zero.
- `simple(k,f)` preserves roof, setbacks, sign mass, palette and lit window rhythm on the **same site**. The GC/03 assignment asked for at most 900 triangles in this version. Compare its silhouette against the near version. A working helicopter makes the roof a fifth elevation.
- Use the optional `detail` and `lights` hooks for close work and selected pools. Dress by address and colour zone. Put brackets and service lines on real attachment points, keep cables clear of transit, and fit counters only where the walk still works. Roof equipment must allow access. At Air, preserve x ±8.5 m and z −4.5 to +7.5 m for the pad and a 3 m walk to the lift.

## Alder's approach and why the first pictures fell short

Alder's river axis is local +a to the east and +b uphill to the south. The civic axis is a = 0. Read `docs/alder.md` and `tools/alder/design.mjs`. A useful vertical section is quay 153.5 → market 158.4 → Mason Street 163 → arcade 181 → heights 197 m. A roughly 10% road needs **180 m of run** for the 18 m from Mason Street to the arcade. Trace switchbacks or a transit route before fitting frontages. Pin street and terrace heights first. Let land relax between them. Carve stairs after competing ground plates, flatten both ends, cut parapets and reserve full openings through kerbs. Test ascent, descent and stepping sideways off the landing.

The early captures looked repetitive despite a functioning plan. Compare `docs/concepts/alder/look/target-street.jpeg` and `target-quay.webp` against the same sun and lens. Work down this sequence.

| Read from | Change that survived review | Verify |
|---|---|---|
| Across the valley | Curved tower bodies, stepped crowns and connecting bridges. Keep one legible accent against quiet roofs. | Sweep from a hill to the street. No disconnected skyline. |
| From a tram stop | Give different blocks different rooflines, deep jambs, shutters and balconies. Split broad sunlight from blue shade before adding fine patterns. | Review at 14:00 with real game grade. Do not pre-grey paint. |
| From an upper window | Carry the planted mass in the building as shared leaves fade. Generate a tower's storeys, windows and lit rooms from one schedule shared by near and distant versions. | Move through both LOD boundaries and return. Count floors, compare lit bays and check stable flower clusters by site seed. |
| From arm's length | Make blossom clusters, stems and hanging ivy stay on their own lot. Reduce hidden lobe segments while retaining smooth normals. | Inspect a corner, flower shop and rooftop separately. Look for clipping, stray blossoms and z-fighting while moving. |

The city's original 120 FPS target allows 8.33 ms for the **whole frame**. Concurrent compilers and preview browsers distorted measurements. Compare quiet runs of the same route with the same viewport, browser and time of day. A quiet spawn point measures only the spawn point. See [profiling](../../profiling-performance/SKILL.md).

## Walk the map twice

GC/03 put the plaza at (2668,5860), midpoint of the two gates at X 2492 and 2844. Walk west → bridge → shopping street → circle and repeat from east. The empty pass exposed a bend and a quay rail intruding onto the bridge. The later review spawn still started *under* an elevated approach. Spawn on collision support, then record the actual first minute. Preserve the 7 m view corridor, 60 m circle and a clear 8 m promenade between radii 13 and 21 m. At 1.65 m eye level a camera flush with the plinth lost the lower sculpture. Use the walkable ring as another viewpoint. The original 50.4 m study later became a 44.9 m assembly. Review current bounds at both LODs through the loop, including the seam. The mounting surface must fit the motion envelope.

In a prepared checkout compare these read-only reports at the corresponding milestones.

```sh
node tools/goon/check-routes.mjs --blockout --json
node tools/goon/check-routes.mjs --json
node tools/goon/check-rooms.mjs
node tools/goon/check-routes.mjs --baked --json
node tools/goon/check-rooms.mjs --baked
```

The first allows pending interiors. The second checks compiled placements. The third continues through the sill to decks and vertical connections. Baked checks use actual world cells. Read failures against the current map before changing expectations. The route script has fixed totals for one revision. Keep planned units, furnished rooms and leasable flats separate. Save-sensitive housing remaps deserve explicit review. A player's path also does not prove NPC routes.

Finally compare the actual street to `docs/goon-look.md` at night and in daylight. Confirm near models have loaded, and verify each apparent tower on the physical map. Use the active checkout and current staffing assignments. Earlier production notes describe a particular construction session.

## Diagnose a street at player height

Use the same frame for every comparison. Include a quiet area of pavement and a bright sign near the player, an opening in the middle distance and a real focal point at the far end. For Goon City run the applicable subset of `npm run shots -- goon-quarters --only palace-target,red-paper,wharf`. The quarter source in `src/city/goon/quarters.ts` names the reference for each. Compare all affected streets, including minor alleys. The following are separate faults.

| Symptom | Check and correction |
| --- | --- |
| Every district looks the same at night | Compare the hue of the air, lamp pools and sign contrast independently. At the wharf, red and amber light should cut through blue-green fog. Check the shared fog, exposure and bloom path if a distant emissive vanishes or a white wall competes with it. Keep poles' pools narrow and storefronts broad. |
| Crooked lettering | Check whole words mounted on the gate from both approaches by day and at night. Compare the baseline, cap height, bends and tube thickness. In `src/kit/regions/goon/wall/letters.ts` the air beside each stroke varies for stems, curves and diagonals. |
| City vanishes from the air | Repeat the flight view in clear and local weather at the same altitude. Mist from the biome under the camera can hide an already loaded city. Check visibility, actual detail selection and climate separately. For shared weather faults compare another region before changing a local palette. |
| Blur, repeating walls, flat paving | Check the loaded detail level, texel scale, mip choice, grazing light, relief channels and real cuts at joints. Start from a painted surface matching the study. Derive aligned height, normal and roughness, remove painted light and use small repeating grain over quiet large shapes. Let the renderer light them. Break repetition with variations at more than one scale. Verify ground, slopes, road crossings, kerbs and the top of a raised quay together in motion. |
| Too much detail competes with the view | Compare the same street at walking distance. Group scattered roof patches and lower contrast on repeated log ends. Preserve the silhouettes, forge glow, banners and ore seams that help a player find their way in Slate. |
| Bronze spots or constant jitter | In `npm run roads:lab` hold the seed and view. Toggle reflections, lamps and signs one by one. A coloured spot that disappears with reflections can be a chopped-up sign streak. In `src/surfaces/road/{types,shader,water}.ts` the crown, tracks, repairs, cracks and dips share one height and water level. Cracks fill first. Preserve dark, matte damp asphalt between isolated mirror pools, slight breakup at their shores and smooth light streaks. A general film fits heavy rain. Judge final brightness against the real street. |
| Blank shop, sudden switch or stretched pane | Look from across the road and walk past obliquely. Check the entry mesh, room, light behind glass, projected area, occlusion and streaming readiness in `src/interiors/street/views.ts`. Large panes need real perspective early. Keep a matching depth-backed view until a room is ready and fade between them. Preserve dark homes at night. Verify both a display window and an upstairs room, then turn away and back. |
| Hero looks stiff, distorted or stitched | Inspect the exact source layers, motion and contact frames. A 4.5 mm hem at 42× scale became a 19 cm ridge. Re-export the correct layer. [Fit the support](../../modeling-scenery/references/field-guide.md#fit-a-support-to-a-finished-motion) around the full sweep. If authorised, lower the paired assembly intact and retarget the lights. Check front and back for gaps through the loop at both detail levels. Keep the sculpture opaque under the beams and reserve projection and distortion for the gate. |

For a new modern paving type follow `docs/roads.md` and `tests/roadSurfaces.test.ts`. Keep the treatment reusable through `roadTypes` and the city's paving data. For rural paths use worn dirt with scattered stones and irregular grassy shoulders. A straight dark edge at a junction or on a slope needs inspection of the mask, overlap and terrain detail transition. Keep green ground under green grass and golden tones under grain, including the far fields.

For an animated skyline object use a tiny still silhouette with the correct light and a closer static version if needed. Fetch the moving version near the site, warm it before display and release it on departure. For the Goon sculpture see `src/places/goon/horizon.ts`, `src/kit/regions/goon/monument/` and `tests/goon-statue-levels.test.ts`. After changing its animation bake regenerate still levels with `node tools/queue.mjs cpu -- node tools/goon/monument/far.mjs`.
