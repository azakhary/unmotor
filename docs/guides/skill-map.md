# Find an agent skill by job

The [Unmotor skills folder](https://github.com/azakhary/unmotor/tree/main/skills) contains 27 workflows from Rivetland. Open the `SKILL.md` for your task and follow its links as needed. Some workflows rely on Rivetland paths, tools or a specific assistant. [See the five standalone checks](skills.md) before using the rest.

| Job | What to look for |
|---|---|
| [Local development](../../skills/working-locally/SKILL.md) | Select a lab or isolated world and confirm the exact build. |
| [Frame time](../../skills/profiling-performance/SKILL.md) | Separate loading, rendering, scheduling and simulation costs. |
| [Stream a region](../../skills/streaming-places/SKILL.md) | Keep distant assets out of a new player's initial requests. |
| [Shared state](../../skills/spacetime-networking/SKILL.md) | Track one action through the reducer and its subscribed result. |
| [Remote movement](../../skills/multiplayer-movement/SKILL.md) | Measure what another player sees during network gaps. |
| [Vehicles and tickets](../../skills/building-transport/SKILL.md) | Set who can board, what it costs and where recovery lands. |
| [Usable objects](../../skills/interactive-items/SKILL.md) | Connect an interaction to the item, inventory and saved result. |
| [Combat](../../skills/combat-and-progression/SKILL.md) | Connect hit timing, rewards and recovery without duplicate grants. |
| [User interface](../../skills/recreating-ui/SKILL.md) | Turn measured screen states into components and compare layout. |
| [Art direction](../../skills/generating-references/SKILL.md) | Identify each reference's job before generating variations. |
| [Surface detail](../../skills/authoring-textures/SKILL.md) | Check UV seams and the material at gameplay scale. |
| [Residents](../../skills/creating-npcs/SKILL.md) | Match location and daily schedule to player access. |
| [Body shapes](../../skills/shaping-bodies/SKILL.md) | Check the silhouette against the character's deformation range. |
| [Faces](../../skills/sculpting-faces/SKILL.md) | Separate model edits from expression and lighting. |
| [Hair](../../skills/making-anime-hair/SKILL.md) | Translate a haircut into coherent volumes, motion and distant detail. |
| [Clothing](../../skills/fitting-garments/SKILL.md) | Inspect gaps and clipping through a full movement cycle. |
| [Human movement](../../skills/human-mocap/SKILL.md) | Compare source and retargeted motion at fixed time points. |
| [Creature movement](../../skills/animating-animals/SKILL.md) | Keep feet and terrain aligned during gait changes. |
| [Visual effects](../../skills/authoring-vfx/SKILL.md) | Tie Nixie timing to one measured impact frame. |
| [Sound](../../skills/integrating-sound/SKILL.md) | Assign positional cues and clean up sounds on exit. |
| [Quest routes](../../skills/designing-quest-routes/SKILL.md) | Measure walking time, alternative paths and encounter spacing. |
| [Quest writing](../../skills/writing-quests/SKILL.md) | Carry earlier decisions into later dialogue and rewards. |
| [Terrain](../../skills/shaping-terrain/SKILL.md) | Keep visible ground and authoritative collision in agreement. |
| [Atmosphere](../../skills/weather-and-light/SKILL.md) | Check landmarks across changes in light and weather. |
| [Settlements](../../skills/building-cities/SKILL.md) | Prove a walk through one block before multiplying it. |
| [Props](../../skills/modeling-scenery/SKILL.md) | Plan model ownership, materials, collision and visibility. |
| [Rooms](../../skills/furnishing-interiors/SKILL.md) | Make the door, room, furniture and exit work together. |

## Combine only what you need

For a ferry stop, read **Vehicles and tickets** first. Then open **Usable objects** for the ticket, **User interface** for the prompt and **Shared state** for the booking. Give a teammate the [trip contract](../recipes/authority.md) and one reproducible failure.

For a first hit that stutters, start with **Frame time**. Open **Visual effects** only when the trace identifies an effect. Keep a clean capture after the change and check the [mistakes guide](../../skills/COMMON-MISTAKES.md) before changing the whole renderer.
