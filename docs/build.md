# Tools and skills for building games without an engine

Unmotor collects free and open-source tools, agent skills and examples from real games. This catalog gives developers and coding agents a starting point. The recommendations are optional and can be combined with tools from anywhere.

## The collection

- [Full tool directory](tools.md) — what each tool does, where to find it and which options are open source.
- [Agent skills by task](guides/skill-map.md) — direct links to the 27 `SKILL.md` files in [Rivetland Mega Skills](https://github.com/azakhary/mmorpg-mega-skillbox), from terrain and combat to dialogue and performance.
- [Free and local options](recipes/free-path.md) — ways to handle art, audio, storage and multiplayer without paid services.

## By task

| Part of the game | Tools and examples |
|---|---|
| 3D graphics and game logic | [Three.js, TypeScript and Vite](guides/client.md) for the browser client, [bitECS](games/rivetland.md) for tracking large groups of objects |
| 2D graphics and interface | [PixiJS and PixiJS Layout](recipes/interface.md) for sprites, menus, health bars and touch controls |
| Models and levels | [Sculta and Blender](guides/geometry.md) for 3D assets, [a custom level editor](recipes/level-lab.md) for placing and testing them |
| Characters and animation | [Humanoit](guides/characters.md) for editable characters, [motion capture](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/human-mocap/SKILL.md) for transferring movement to a rig |
| Movement and collision | [Rapier and Recast](guides/production.md) for character movement, obstacles and walkable paths |
| Combat and quests | [Hit timing and rewards](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/combat-and-progression/SKILL.md), [quest routes](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/designing-quest-routes/SKILL.md) and [branching dialogue](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/writing-quests/SKILL.md) |
| Visual effects and sound | [NixieFX](guides/effects.md) for particles and spells, [Web Audio and animation timing](recipes/impact.md) for matching a sound to a hit |
| Music, voices and sound effects | [Web Audio](guides/audio.md) for recordings and playback, with optional services Suno for music and ElevenLabs for voices and effects |
| Multiplayer | [Node.js and Colyseus](guides/networking.md) for rooms, [SpacetimeDB](guides/persistent-worlds.md) for persistent worlds |
| Saves and updates | [Save migrations](recipes/saves.md) for loading progress from older versions |
| Performance | [Frame profiling](recipes/performance.md) for stutters, [region streaming](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/streaming-places/SKILL.md) for large worlds |
| Distribution | [Browser, mobile and desktop builds](guides/shipping.md), including Capacitor for iOS and Android |

## Working examples

The [harbor demo](../examples/harbor/README.md) includes source code for a small game. The case studies cover [a multiplayer ferry in Rivetland](games/rivetland.md), [crowds on mobile in Everybody Through](games/everybody-through.md) and [long-lived saves in Repopulation](games/repopulation.md).
