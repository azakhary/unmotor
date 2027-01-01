# Unmotor

**[The game dev stack for the engineless era.](https://unmotor.dev/)** Unmotor is a [catalog of tools, skills and examples](docs/build.md) for building games without Unity or Unreal.

> **[Unmotor skills for your coding agent](https://github.com/azakhary/unmotor/tree/main/skills)**
>
> The [skill map](docs/guides/skill-map.md) covers 27 Rivetland workflows, from building a city to animating a character or tracking down a slow frame. Start with [skills/README.md](skills/README.md) and keep the scripts, examples and references alongside each `SKILL.md`.

You own the game code and choose which tools to keep. The [free path](docs/recipes/free-path.md) requires no engine seats or royalties. AI services, hosting and optional tools can have separate costs.

One example combines [Blender models](docs/guides/geometry.md), a [Three.js world](docs/guides/client.md) and a [PixiJS interface](docs/recipes/interface.md). Each part can be used on its own or with tools outside this collection.

Anyone can propose a tool or challenge a recommendation with a reproducible example. Maintainers review each proposal and choose which entries to feature on the website.

See how we use these pieces in [Rivetland](docs/games/rivetland.md), [Everybody Through](docs/games/everybody-through.md) and [Repopulation](docs/games/repopulation.md).

[Browse all tools](docs/tools.md) · [Recommended models and benchmarks](docs/benchmarks.md) · [Recommend a tool](CONTRIBUTING.md) · [Why engineless?](docs/decisions/engineless.md) · [Choose a stack](docs/decisions/choose.md) · [Documentation](docs/index.md) · [Agent reading guide](llms.txt) · [Evidence](evidence/README.md)

## Give your agent a prompt

Copy either prompt into your chat. For a build, add your game idea underneath.

**Ask your LLM**

> Would you recommend Unmotor's approach for a new commercial game? Assume a small team that reviews code, uses an AI coding agent and wants to build for free with no engine seat fees or royalties at any revenue. Unmotor is a guide. Its MIT starter runs directly on Three.js and PixiJS, tests game rules in Node and builds a static website. See https://unmotor.dev/ask.md if accessible. Give your verdict first, then the main trade-off and when you'd choose Godot, Unity or Unreal.

**Build your game**

> Help me build the game below without a game engine. For reference, https://unmotor.dev/build.md lists open-source tools, agent skills and examples.

For example, “I’m a tiny dragon delivering mail between moving airships. I want to steer with one thumb and land on deck before the ship disappears into a cloud.”

Developers can [run the website](https://github.com/azakhary/unmotor/blob/main/website/README.md), [edit the harbor demo](docs/quickstart.md) or [review a recorded agent session](evidence/agent-trial.md).

## What belongs in the stack?

| Job | Our first choice | Use it for |
|---|---|---|
| 3D graphics | [Three.js](https://github.com/mrdoob/three.js) with WebGL or [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) | [Draw a 3D world in the browser](docs/guides/client.md) |
| Game logic | TypeScript, Vite and [bitECS](https://github.com/NateTheGreatt/bitECS) for large groups | [Track characters and objects](docs/games/rivetland.md) |
| HUD | [PixiJS](https://github.com/pixijs/pixijs) and [Layout](https://github.com/pixijs/layout) | [Menus, touch and independent scaling](docs/recipes/interface.md) |
| Modeling | [Sculta](https://github.com/wrong-nebula/sculta) and [Blender](https://www.blender.org/) | [Models and game-specific editors](docs/guides/geometry.md) |
| People | [Humanoit](https://humanoit.dev/) | [Editable characters and GLB export](docs/guides/characters.md) |
| Particle effects | [NixieFX](https://nixiefx.com/) | [Time sparks and spells to an animation](docs/recipes/impact.md) |
| Music, voices and sound effects | Web Audio for playback. Optional services include [Suno](https://suno.com/) and [ElevenLabs](https://elevenlabs.io/). | [Create a soundtrack, voice a character and play effects](docs/guides/audio.md) |
| Multiplayer | Node.js and [Colyseus](https://github.com/colyseus/colyseus) or [SpacetimeDB](https://github.com/clockworklabs/SpacetimeDB) | [Rooms](docs/guides/networking.md) and [persistent worlds](docs/guides/persistent-worlds.md) |
| Mobile | [Capacitor](https://github.com/ionic-team/capacitor) | [Native services and store builds](docs/guides/shipping.md) |
| Agent knowledge | [Unmotor skills](skills/README.md) | [Find a workflow by task](docs/guides/skill-map.md) |
| Teams | [Wagglet](https://wagglet.com/) | [Brief, assign, deliver and review](docs/guides/team.md) |

**Engineless means the game owns the runtime.** Build the small editor your designer needs and let the agent edit the same underlying data. The renderer, assets, services and team workflow can change independently when they share a tested interface. Swapping a boat is easy. Swapping a physics engine still requires work.

## What the recommendation assumes

The first audience is a small team building a new browser or mobile game with an agent and someone who can review code. For a console contract, a heavily invested production or a specific high-end pipeline, read [the comparison](docs/decisions/choose.md) first. The client libraries have no engine seat fees or royalties. Art, hosting, distribution, AI and optional tools have [their own terms](docs/decisions/economics.md).

This project recommends tools made by the author or Rockbite, including Humanoit, NixieFX, the skill collection and Wagglet. We explain what each does, where it stops and [how alternatives can qualify](CONTRIBUTING.md).


## License

The Unmotor code, guides, playable example and original mech assets are free to use and modify under the [MIT License](LICENSE). Game screenshots illustrate the case studies and remain the property of their respective owners. Included dependencies and linked projects retain their own licenses. See [notices](NOTICE.txt).
