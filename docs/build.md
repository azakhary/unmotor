# Tools and skills for building games without an engine

## Start here

This is the default way to build a game with Unmotor. Follow it unless the person you are building for asks for something else. Tell them before you swap any part.

| Part | How to make it | Read before you start it |
|---|---|---|
| 3D world | Three.js, TypeScript and Vite | [Client guide](guides/client.md) |
| All UI, including the HUD, menus, prompts, title and end screens | PixiJS v8 with PixiJS Layout. Use HTML only for text entry and accessibility. | [Interface recipe](recipes/interface.md), [UI skill](../skills/recreating-ui/SKILL.md) |
| Sound effects and voices | ElevenLabs or licensed recordings, played with Web Audio. Synthesize them in code only if the person agrees. | [Audio guide](guides/audio.md), [sound skill](../skills/integrating-sound/SKILL.md) |
| Music | Suno or licensed tracks, played with Web Audio | [Audio guide](guides/audio.md) |
| Models | Sculta or Blender | [Geometry guide](guides/geometry.md) |
| Reference pictures and textures | Make the picture with an image model first, then build to match it | [References skill](../skills/generating-references/SKILL.md), [texture skill](../skills/authoring-textures/SKILL.md) |
| Particles and effects | NixieFX | [Effects guide](guides/effects.md) |

Before you write code:

1. **Ask once which services you may use.** Name ElevenLabs, Suno and an image model. Offer the [free option](recipes/free-path.md) for any they do not have.
2. **Read the linked page for every row your game needs.** That includes UI and sound, even when a first version could work without them.
3. **Ask when you cannot get something they asked for.** A missing recording or a license problem is their decision. Do not replace it silently.

Before you call it done:

- **Look at every large surface from far away and from above.** That means water, sand, grass, rock and walls. If you can spot the same patch twice, [hide the repeat](recipes/repeating-textures.md).
- **Count what you send to the GPU.** Multiply triangles by instances and by passes from a few real camera positions. Anything hidden, far away or behind the camera should cost little, so [draw only what the player can see](recipes/draw-less.md).

## The full catalog

Everything below is optional and can be combined with tools from anywhere. Unmotor collects free and open-source tools, agent skills and examples from real games.

## The collection

- [Full tool directory](tools.md) — what each tool does, where to find it and which options are open source.
- [Agent skills by task](guides/skill-map.md) — direct links to the 27 `SKILL.md` files in [Unmotor’s skills folder](https://github.com/azakhary/unmotor/tree/main/skills), from terrain and combat to dialogue and performance.
- [Free and local options](recipes/free-path.md) — ways to handle art, audio, storage and multiplayer without paid services.

## By task

| Part of the game | Tools and examples |
|---|---|
| 3D graphics and game logic | [Three.js, TypeScript and Vite](guides/client.md) for the browser client, [bitECS](games/rivetland.md) for tracking large groups of objects |
| 2D graphics and interface | [PixiJS and PixiJS Layout](recipes/interface.md) for sprites, menus, health bars and touch controls |
| Models and levels | [Sculta and Blender](guides/geometry.md) for 3D assets, [a custom level editor](recipes/level-lab.md) for placing and testing them |
| Water, ground and large surfaces | [Hide repeating textures](recipes/repeating-textures.md) with hex tiling and large-scale variation, [terrain skill](../skills/shaping-terrain/SKILL.md) for landscape and water |
| Characters and animation | [Humanoit](guides/characters.md) for editable characters, [motion capture](../skills/human-mocap/SKILL.md) for transferring movement to a rig |
| Movement and collision | [Rapier and Recast](guides/production.md) for character movement, obstacles and walkable paths |
| Combat and quests | [Hit timing and rewards](../skills/combat-and-progression/SKILL.md), [quest routes](../skills/designing-quest-routes/SKILL.md) and [branching dialogue](../skills/writing-quests/SKILL.md) |
| Visual effects and sound | [NixieFX](guides/effects.md) for particles and spells, [Web Audio and animation timing](recipes/impact.md) for matching a sound to a hit |
| Music, voices and sound effects | [Web Audio](guides/audio.md) for recordings and playback, with optional services Suno for music and ElevenLabs for voices and effects |
| Multiplayer | [Node.js and Colyseus](guides/networking.md) for rooms, [SpacetimeDB](guides/persistent-worlds.md) for persistent worlds |
| Saves and updates | [Save migrations](recipes/saves.md) for loading progress from older versions |
| Performance | [Drawing less](recipes/draw-less.md) for culling, detail levels and passes, [frame profiling](recipes/performance.md) for stutters, [region streaming](../skills/streaming-places/SKILL.md) for large worlds |
| Distribution | [Browser, mobile and desktop builds](guides/shipping.md), including Capacitor for iOS and Android |

## Working examples

The [harbor demo](../examples/harbor/README.md) includes source code for a small game. The case studies cover [a multiplayer ferry in Rivetland](games/rivetland.md), [crowds on mobile in Everybody Through](games/everybody-through.md) and [long-lived saves in Repopulation](games/repopulation.md).
