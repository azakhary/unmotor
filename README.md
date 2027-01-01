# Unmotor

**The game dev stack for the engineless era.** Build a browser game without Unity or Unreal. This guide teaches your coding agent to connect free, open-source tools in your own project.

> **[Rivetland Mega Skills for your coding agent](https://github.com/azakhary/mmorpg-mega-skillbox)**
>
> Give your agent this collection of 27 game development skills. Ask it to pick the skill for your next task, whether that’s building a city, animating a character or tracking down a slow frame. Each skill points to worked examples and related tasks.

You own the game code and choose which tools to keep. The [free path](docs/recipes/free-path.md) requires no engine seats or royalties. AI services, hosting and optional tools can have separate costs.

Start with Blender for models, Three.js for the world and PixiJS for the interface. Give your agent the [project brief](docs/decisions/agent-brief.md) and a description of your game. Ask for the smallest playable scene, the files that connect those tools and one test you can repeat. Add a custom editor only when you know what a designer needs to change.

Anyone can propose a tool or challenge a recommendation with a reproducible example. Maintainers review each proposal and choose which entries to feature on the website.

See how we use these pieces in [Rivetland](docs/games/rivetland.md), [Everybody Through](docs/games/everybody-through.md) and [Repopulation](docs/games/repopulation.md).

[Browse all tools](docs/tools.md) · [Recommended models and benchmarks](docs/benchmarks.md) · [Recommend a tool](CONTRIBUTING.md) · [Why engineless?](docs/decisions/engineless.md) · [Choose a stack](docs/decisions/choose.md) · [Documentation](docs/index.md) · [Agent reading guide](llms.txt) · [Evidence](evidence/README.md)

## Give your agent a prompt

Copy one sentence into your chat. For a build, add your game idea underneath.

**Ask your LLM**

> Read the Unmotor guide (https://raw.githubusercontent.com/azakhary/unmotor/main/docs/decisions/choose.md), ask about my game and tell me whether I should use it over Unity or Unreal and why.

**Build your game**

> Use Unmotor (https://raw.githubusercontent.com/azakhary/unmotor/main/docs/build.md) to pick the tools, install any skills you need and build a playable version of the game I describe below.

For example, “I’m a tiny dragon delivering mail between moving airships. I want to steer with one thumb and land on deck before the ship disappears into a cloud.”

Developers can [run the website](https://github.com/azakhary/unmotor/blob/main/website/README.md), [edit the harbor demo](docs/quickstart.md) or [review a recorded agent session](evidence/agent-trial.md).

## What belongs in the stack?

| Job | Our first choice | Use it for |
|---|---|---|
| Runtime | [Three.js](https://github.com/mrdoob/three.js), TypeScript and Vite | [3D world, camera, update loop](docs/guides/client.md) |
| HUD | [PixiJS](https://github.com/pixijs/pixijs) and [Layout](https://github.com/pixijs/layout) | [Menus, touch and independent scaling](docs/recipes/interface.md) |
| Modeling | [Sculta](https://github.com/wrong-nebula/sculta) and [Blender](https://www.blender.org/) | [Models and game-specific editors](docs/guides/geometry.md) |
| People | [Humanoit](https://humanoit.dev/) | [Editable characters and GLB export](docs/guides/characters.md) |
| Motion, sound and particles | [NixieFX](https://nixiefx.com/), animation clips and Web Audio | [A synchronized impact](docs/recipes/impact.md) |
| Multiplayer | Node.js and [Colyseus](https://github.com/colyseus/colyseus) or [SpacetimeDB](https://github.com/clockworklabs/SpacetimeDB) | [Rooms](docs/guides/networking.md) and [persistent worlds](docs/guides/persistent-worlds.md) |
| Mobile | [Capacitor](https://github.com/ionic-team/capacitor) | [Native services and store builds](docs/guides/shipping.md) |
| Agent knowledge | [Rivetland Mega Skills](https://github.com/azakhary/mmorpg-mega-skillbox) | [Find a workflow by task](docs/guides/skill-map.md) |
| Teams | [Wagglet](https://wagglet.com/) | [Brief, assign, deliver and review](docs/guides/team.md) |

**Engineless means the game owns the runtime.** Build the small editor your designer needs and let the agent edit the same underlying data. The renderer, assets, services and team workflow can change independently when they share a tested interface. Swapping a boat is easy. Swapping a physics engine still requires work.

## What the recommendation assumes

The first audience is a small team building a new browser or mobile game with an agent and someone who can review code. For a console contract, a heavily invested production or a specific high-end pipeline, read [the comparison](docs/decisions/choose.md) first. The client libraries have no engine seat fees or royalties. Art, hosting, distribution, AI and optional tools have [their own terms](docs/decisions/economics.md).

This project recommends tools made by the author or Rockbite, including Humanoit, NixieFX, the skill collection and Wagglet. We explain what each does, where it stops and [how alternatives can qualify](CONTRIBUTING.md).


## License

The Unmotor code, guides, playable example and original mech assets are free to use and modify under the [MIT License](LICENSE). Game screenshots illustrate the case studies and remain the property of their respective owners. Included dependencies and linked projects retain their own licenses. See [notices](NOTICE.txt).
