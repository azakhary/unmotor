# Build without paid services

Use generated geometry, local storage, system text and browser graphics libraries to make the first scene of your game. The [harbor demo](../quickstart.md) is one example. After dependencies are installed it has no model, account or hosted backend requirement. Keep the lockfile and retain third-party notices when distributing software.

## What to reach for next

- **Art.** Use your own Blender work, a version-checked Sculta installation or reviewed CC0 material. Keep an asset ledger even for free downloads. Record permission to distribute the source separately from permission to use it inside a game.
- **Effects.** Use a small Three or Pixi effect for the first experiment. NixieFX adds visual authoring and two runtimes when you need them. Its runtime license and third-party artwork are separate.
- **Audio.** Use your own recordings and Web Audio. Create gain controls for music, UI and world audio. Make the game usable when playback is blocked.
- **Multiplayer.** A local Node process can run the first two clients. Moving it to production introduces hosting, uptime and support costs. Check the [SpacetimeDB terms](../guides/persistent-worlds.md) before deciding on deployment.
- **Team.** A task brief and a Git branch work offline. Use [Wagglet](../guides/team.md) when people need to hand work across agent sessions. A hosted tool or a paid LLM is never required to read the guide.

The [cost comparison](../decisions/economics.md) separates engine charges from staff time, distribution and optional services. Do the same for your own budget before selecting a tool.
