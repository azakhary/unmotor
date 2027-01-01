# Rivetland • Mega Skills

27 connected skills for building a streamed Three.js MMORPG with PixiJS, bitECS and SpacetimeDB. Start with the deliverable below. Load one `SKILL.md`, open its relevant reference, then follow the next link when responsibility changes. A field guide gives a worked case and the commands for its companion files.

**Fixing a regression?** Open the [common mistakes index](COMMON-MISTAKES.md) for 27 symptoms, short instructions you can reuse, and evidence that distinguishes a fix from a promising preview.

**Fitting clothes or hair?** Start with one measured cut. For clothing, [preview a sweatshirt on its wearer](fitting-garments/references/construction.md#worked-sweatshirt-draft) and [place trim on the finished surface](fitting-garments/references/construction.md#attach-trim-to-a-cut). For hair, [measure one lock edit](making-anime-hair/references/workflow.md#measure-one-edit) and [test scalp coverage and intentional openings](making-anime-hair/references/coverage.md) at each exported detail level.

## Choose a starting point

| I want to… | Start here | Next decision |
|---|---|---|
| Get a clean review environment | [Work locally](working-locally/SKILL.md) | Choose a lab, offline scene or isolated multiplayer world |
| Fix a slow frame, hot laptop or first-use hitch | [Profile performance](profiling-performance/SKILL.md) | Compare a real workload, separate CPU, GPU, memory and first draws |
| Add content that loads only near its location | [Stream a place](streaming-places/SKILL.md) | Set ownership, rehearse late arrivals and check download cost |
| Connect a button, action or saved state to the server | [SpacetimeDB networking](spacetime-networking/SKILL.md) | Trace the authoritative write, subscription, refusal and reconnect |
| Fix a pause, snap or frozen remote player | [Multiplayer movement](multiplayer-movement/SKILL.md) | Separate input, acknowledgement, simulation and visible playback |
| Add a route, vehicle or ticket | [Transport](building-transport/SKILL.md) | Choose a shared service, personal trip or vehicle the player drives |
| Create an item or usable object with its own controls | [Interactive items](interactive-items/SKILL.md) | Connect the world target, inventory, dialog and persisted result |
| Add a fight, reward or recovery rule | [Combat and progression](combat-and-progression/SKILL.md) | Keep impact, reward and presentation consistent |
| Rebuild a screen from a picture | [Recreate UI](recreating-ui/SKILL.md) | Measure the layout, reuse real components and compare live states |
| Get a model sheet, material plate or motion donor | [Generate references](generating-references/SKILL.md) | Choose the image or video workflow, preserve the approved take |
| Paint an asset and give it surface detail | [Texture authoring](authoring-textures/SKILL.md) | Match UV layout, normals, roughness and material sampling |
| Cast and place a resident | [Create NPCs](creating-npcs/SKILL.md) | Choose a kit, identity, location, schedule and interaction |
| Shape a silhouette or support a different body | [Shape bodies](shaping-bodies/SKILL.md) | Distinguish parameter changes from a new deformation contract |
| Build an expressive anime face | [Sculpt faces](sculpting-faces/SKILL.md) | Separate topology, individual parts, paint, light and expression |
| Build a polished hairstyle | [Anime hair](making-anime-hair/SKILL.md) | Trace the cut, join the surface, paint, move, reduce and export |
| Dress a playable character or a crowd | [Fit garments](fitting-garments/SKILL.md) | Fit the silhouette and test coverage through motion and distance |
| Turn a human performance into a game clip | [Human mocap](human-mocap/SKILL.md) | Check the donor, extraction, retargeting, contact, bake and playback |
| Animate a horse or another creature | [Animal motion](animating-animals/SKILL.md) | Solve anatomy, gait, ground contact and transition timing |
| Match a combat effect to a clip | [Author VFX](authoring-vfx/SKILL.md) | Give the Claude artist the reference and align the NixieFX timeline |
| Make a place or action audible | [Integrate sound](integrating-sound/SKILL.md) | Own timing, position, mixer state and cleanup |
| Measure a reference journey and plan a new one | [Quest routes](designing-quest-routes/SKILL.md) | Compare travel, encounters, options and the first city arrival |
| Turn a route into playable stories | [Write quests](writing-quests/SKILL.md) | Motive, dialogue, consequences, compiler data and playthrough |
| Shape the landscape | [Terrain](shaping-terrain/SKILL.md) | Coordinate relief, water, roads, vegetation and server geometry |
| Change the atmosphere | [Weather and light](weather-and-light/SKILL.md) | Check sky, ground and people across weather, elevation and time |
| Plan and build a settlement | [Build cities](building-cities/SKILL.md) | Survey, illustrate, block out, assign art packages and walk the streets |
| Build one object or a reusable kit | [Model scenery](modeling-scenery/SKILL.md) | Coordinate materials, levels of detail, collision, mesh repairs and placement |
| Make a building enterable and furnish it | [Interiors and apartments](furnishing-interiors/SKILL.md) | Follow the door into a generated room, verify props, views and occupancy |

## When a feature spans teams

**A ticket kiosk beside a new ferry stop.** Begin with [transport](building-transport/SKILL.md) to establish the service, stop, direction and ticket. Use [items](interactive-items/SKILL.md) to decide what belongs to the passenger and what belongs to the kiosk. Use [UI](recreating-ui/SKILL.md) to show the actual waiting, unavailable and boarding states. Follow [networking](spacetime-networking/SKILL.md) before changing the database. Test a second passenger, a late arrival and a reconnect at the destination. Check the landing on foot.

**A new guard with a distinctive cut and a quest.** Establish the [resident](creating-npcs/SKILL.md) and [body](shaping-bodies/SKILL.md) before fitting [face](sculpting-faces/SKILL.md), [hair](making-anime-hair/SKILL.md) and [uniform](fitting-garments/SKILL.md). Compare one assembled character at conversation and crowd distances before producing variants. Check that the [quest](writing-quests/SKILL.md) can actually find the guard during the schedule, including after a zone reload.

**A heavy attack with a falling object.** Give [motion](human-mocap/SKILL.md), [effects](authoring-vfx/SKILL.md) and [sound](integrating-sound/SKILL.md) one approved take and the same contact frame. Check the [gameplay owner](combat-and-progression/SKILL.md) independently. Rehearse the effect and [profile](profiling-performance/SKILL.md) the first real hit as well as repeated casts.

**A new district on a slope.** Set the [terrain](shaping-terrain/SKILL.md) and [city plan](building-cities/SKILL.md) together. Complete one [door and room](furnishing-interiors/SKILL.md) before generating the block. Compare a pedestrian approach in [two lighting conditions](weather-and-light/SKILL.md). Check the [place boundary](streaming-places/SKILL.md) from a distant starting point and walk the route in both directions on the baked ground.

## Using this collection elsewhere

Keep these folders side by side in a skill search directory, or point your agent at the appropriate `SKILL.md` by path. Copy whole folders, including scripts, examples and references. Moving only the entry files breaks their relative links. A practical first exercise is the [offline UI rehearsal](recreating-ui/references/start.md). It uses generated sample shapes and a temporary workspace.

- **Paths.** Linked files travel with this collection. Paths to game files such as `src/places/`, `tools/` and `server/` in code formatting are relative to the game checkout. Run game commands there. For a bundled tool follow its stated working directory and supply the checkout path if required.
- **Porting.** The examples reflect a December 2026 Rivetland working tree. Check the target version's package scripts, pre/post hooks, file owners and schemas before applying a command. In a different engine or repository, map each owner and data format first. Sample counts and historic measurements describe specific scenes.
- **Server work.** For every SpacetimeDB change first inspect the analogous code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic). Use the [pinned source map](spacetime-networking/references/bitcraft.md) and document what differs in your checkout.
- **External tools.** The package contains instructions, examples and helpers. Supply your own authorized inputs, tool installations and provider access. Keep credentials outside the skill tree, prompts and reports. Check the requested scope before paid generation, remote compute, overwriting saved content or publishing. Historical runs confer no access or approval.
- **Evidence.** Treat an art study, lab result, offline walkthrough, multiplayer test and release as separate milestones. Preserve the selected input and report which result was actually observed. For shared projects, keep a single owner for generated outputs and preserve work in progress.

## Try five examples without the game

Run these commands from the collection root with Python 3.12 and Node 22.18 or newer. They read the included samples, print their results and use no services.

```sh
python3 making-anime-hair/scripts/pair_views.py making-anime-hair/assets/curl-points.json
python3 sculpting-faces/scripts/compare-marks.py sculpting-faces/assets/clay-pair.json
python3 authoring-vfx/scripts/align.py authoring-vfx/assets/knock.json 0,.46,.5,.54,.59,1.42,2.5 --fps 24
node designing-quest-routes/scripts/kill-budget.mjs 33 8@0.8 12@0.8
node writing-quests/scripts/check-history.mjs writing-quests/assets/ferry-draft.json writing-quests/assets/ferry-checks.json
```

| Result to look for | How to interpret it |
|---|---|
| Five passing hair points | The [back and side traces](making-anime-hair/references/field-guide.md) agree at this scale. A third angle checks the shape between them. |
| Mouth dip +6, mouth width unchanged | The [facial marks](sculpting-faces/references/field-guide.md) isolate a local change after eye alignment. |
| Impact at game 0.50 s maps to source frame 16 | The [bell timing map](authoring-vfx/references/field-guide.md) preserves contact during a speed change. |
| 53 minimum, 58 mean, 61 at the 90th percentile | The [route estimate](designing-quest-routes/references/field-guide.md) gives the unlucky player extra work even when the two items drop frequently. |
| Four passing checks on three jobs | In the [ferry draft](writing-quests/references/field-guide.md) either opening job is available first. The last conversation can rely on both. |
