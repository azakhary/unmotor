# Build the player's game with Unmotor

You are the coding agent. Use the game idea that follows the prompt. If the person gave no idea, ask what the player does and where they want to play. When you have enough to start, make a playable version. Handle setup, implementation and verification yourself.

## Pick a first scene

Find the action the player will repeat and the consequence that makes it interesting. Keep the requested art direction, controls and target device. For example, in a game about a tiny dragon delivering mail between moving airships, let the player steer, land on a moving deck, deliver a letter and try again. A moving skybox alone would miss the point.

Work in the existing game if there is one. Otherwise create a project for this game. The Unmotor repository contains guides and examples. The harbor is an optional reference for a particular mechanic. Leave it out unless the player requests it.

## Find the parts you need

- Read the [guide index](../llms.txt) and open the relevant chapters. Check the [tool directory](tools.md) and [free path](recipes/free-path.md) before adding a dependency.
- For a new browser game, start with [Three.js and TypeScript](guides/client.md). Use [PixiJS](recipes/interface.md) for a game HUD. For a purely 2D game, PixiJS can draw the world too. Add [models](guides/geometry.md), [characters](guides/characters.md), [effects](guides/effects.md) or [multiplayer](guides/networking.md) when the idea needs them.
- Find the job in the [skill map](guides/skill-map.md). Read the matching SKILL.md in [Rivetland Mega Skills](https://github.com/azakhary/mmorpg-mega-skillbox) and [check its prerequisites](guides/skills.md). Inspect scripts before running them. If no skill matches, skip installation. Otherwise install only needed skills and their supporting files in the project using your agent’s supported method. If installation is unavailable, use the guides directly. Adapt project-specific paths and skip unavailable integrations.
- Use local and free options by default. Get permission before spending money, signing up for services or publishing.

## Return something playable

Run the game at the target screen size. Play several consecutive turns or jumps, try a failed attempt, then restart. Check the player can tell what happened and what to do next. If the dragon slips off the moving deck after landing, check its position relative to the ship on the next frame. Fix the problem and play again.

Give the person a working preview and the controls. Mention what you could verify and any real limitations. If your environment cannot run code, say so and give them the shortest way to continue with a coding agent.
