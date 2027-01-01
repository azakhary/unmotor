# Find an agent skill by job

Use the [MMORPG Mega Skillbox](https://github.com/azakhary/mmorpg-mega-skillbox) as a reference library. Start with one skill, then follow its links as the work crosses disciplines. These links point to upstream files. Some rely on Rivetland paths, tools or a specific assistant. [See the five standalone checks](skills.md) before using the rest.

| Job | What to look for |
|---|---|
| [Local development](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/working-locally/SKILL.md) | Select a lab or isolated world and confirm the exact build. |
| [Frame time](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/profiling-performance/SKILL.md) | Separate loading, rendering, scheduling and simulation costs. |
| [Stream a region](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/streaming-places/SKILL.md) | Keep distant assets out of a new player's initial requests. |
| [Shared state](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/spacetime-networking/SKILL.md) | Track one action through the reducer and its subscribed result. |
| [Remote movement](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/multiplayer-movement/SKILL.md) | Measure what another player sees during network gaps. |
| [Vehicles and tickets](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/building-transport/SKILL.md) | Set who can board, what it costs and where recovery lands. |
| [Usable objects](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/interactive-items/SKILL.md) | Connect an interaction to the item, inventory and saved result. |
| [Combat](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/combat-and-progression/SKILL.md) | Connect hit timing, rewards and recovery without duplicate grants. |
| [User interface](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/recreating-ui/SKILL.md) | Turn measured screen states into components and compare layout. |
| [Art direction](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/generating-references/SKILL.md) | Identify each reference's job before generating variations. |
| [Surface detail](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/authoring-textures/SKILL.md) | Check UV seams and the material at gameplay scale. |
| [Residents](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/creating-npcs/SKILL.md) | Match location and daily schedule to player access. |
| [Body shapes](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/shaping-bodies/SKILL.md) | Check the silhouette against the character's deformation range. |
| [Faces](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/sculpting-faces/SKILL.md) | Separate model edits from expression and lighting. |
| [Hair](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/making-anime-hair/SKILL.md) | Translate a haircut into coherent volumes, motion and distant detail. |
| [Clothing](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/fitting-garments/SKILL.md) | Inspect gaps and clipping through a full movement cycle. |
| [Human movement](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/human-mocap/SKILL.md) | Compare source and retargeted motion at fixed time points. |
| [Creature movement](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/animating-animals/SKILL.md) | Keep feet and terrain aligned during gait changes. |
| [Visual effects](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/authoring-vfx/SKILL.md) | Tie Nixie timing to one measured impact frame. |
| [Sound](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/integrating-sound/SKILL.md) | Assign positional cues and clean up sounds on exit. |
| [Quest routes](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/designing-quest-routes/SKILL.md) | Measure walking time, alternative paths and encounter spacing. |
| [Quest writing](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/writing-quests/SKILL.md) | Carry earlier decisions into later dialogue and rewards. |
| [Terrain](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/shaping-terrain/SKILL.md) | Keep visible ground and authoritative collision in agreement. |
| [Atmosphere](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/weather-and-light/SKILL.md) | Check landmarks across changes in light and weather. |
| [Settlements](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/building-cities/SKILL.md) | Prove a walk through one block before multiplying it. |
| [Props](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/modeling-scenery/SKILL.md) | Plan model ownership, materials, collision and visibility. |
| [Rooms](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/furnishing-interiors/SKILL.md) | Make the door, room, furniture and exit work together. |

## Combine only what you need

For a ferry stop, read **Vehicles and tickets** first. Then open **Usable objects** for the ticket, **User interface** for the prompt and **Shared state** for the booking. Give a teammate the [trip contract](../recipes/authority.md) and one reproducible failure.

For a first hit that stutters, start with **Frame time**. Open **Visual effects** only when the trace identifies an effect. Keep a clean capture after the change and check the [mistakes guide](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/COMMON-MISTAKES.md) before changing the whole renderer.
