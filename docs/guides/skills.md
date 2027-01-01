# Make the skills a way to solve a game problem

The best starting point is a symptom a developer recognizes. “The first sword hit freezes the game. The second one looks fine.” The [Rivetland skills collection](https://github.com/azakhary/mmorpg-mega-skillbox) already connects effect authoring to profiling. This project can give the agent a small playable project where it can reproduce the hitch, identify the first expensive draw, change the loading sequence and measure the result. That would demonstrate why the skills belong alongside the renderer.

## What exists today

I checked the [public revision d80f3d5](https://github.com/azakhary/mmorpg-mega-skillbox/tree/d80f3d5ca5e99ce253b3c9a0be6f58b69643ab66) against the local checkout. It has 27 skill directories covering Three.js, PixiJS, bitECS and SpacetimeDB workflows. Each entry file has a matching directory name and a description. All 421 relative Markdown link occurrences scanned in those entry files resolved to existing paths. That check excludes anchors, external links and game paths written as code.

The [README](https://github.com/azakhary/mmorpg-mega-skillbox#try-five-examples-without-the-game) lists five examples requiring no game checkout or provider account. I ran all five from the matching checkout using Python 3.15.3 and Node 24.3.0. All reproduced their documented results.

| Sample | Observed result |
|---|---|
| Hair | All five guide points passed the three-view check |
| Face | Mouth dip changed by six units with width unchanged |
| Effect timing | Game contact at 0.50 seconds mapped to source frame 16 at 24 fps |
| Quest route | 53 minimum kills, 58 mean, 61 at the 90th percentile |
| Ferry dialogue | Four prerequisite checks passed across three jobs |

These results establish that an outsider can run useful measurements with the supplied fixtures. They leave visual quality, the multiplayer game and automatic discovery by individual coding assistants untested.

## How to use a skill in your game

- **Start by task.** Offer “Make a town”, “Dress a character”, “Build a fight” and “Fix a hitch”. Index each skill’s description and link the [mistakes guide](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/COMMON-MISTAKES.md) by symptom. Load one relevant file and follow its links as needed, using the [Agent Skills format](https://agentskills.io/specification). Preserve sibling directories, scripts and samples when installing the collection.
- **Show dependencies before starting.** The [offline UI exercise](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/recreating-ui/references/start.md) uses Pillow, NumPy and SciPy. The [streaming guide](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/streaming-places/SKILL.md) expects a separate game checkout. The [VFX workflow](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/authoring-vfx/SKILL.md) requires a Claude handoff for new effects. Give each task an explicit list of tools, required files and external services. Ship a standalone exercise with local inputs and a choice of agent.
- **Separate the reusable method from studio conventions.** Put project-specific entry points, asset locations and test commands in a small mapping file. For the hitch exercise, point it at the attack event, effect loader and frame recorder. Publish the before-and-after traces for cold and repeated hits on the same device. Include setup time and peak memory so preloading costs stay visible.

## Before distribution

GitHub reports no detected license on the audited revision. The README encourages reuse, but the repository lacks a clear, standardized grant covering code, text and samples. [GitHub explains why visibility alone is insufficient](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository). Link to it now. Confirm rights and add explicit terms upstream before bundling it or advertising open-source reuse.

Test with an outside developer using only your public starter and pinned skill links. Their agent should reproduce the symptom, make a change, show the traces and explain the tradeoff without needing any studio files.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
