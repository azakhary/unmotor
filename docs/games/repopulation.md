# Repopulation · Let a world survive years of updates

[Repopulation on Google Play](https://play.google.com/store/apps/details?id=com.rockbite.arcworld) is the complex 2D case. Its map, HUD, dialogs, flyouts and toasts live in distinct Pixi containers. The current checkout also uses Three.js for the opening cinematic and card-pack reveals. This is a useful example of adding 3D to selected moments while retaining a 2D game world.

The hard problem here is continuity. An old save needs to survive changes to research, a map update needs the same meaning on client and server, and a reward animation must reflect what the player actually earned. A tile codec test compares every authoritative backend mutation ID to the client encoding. A migration test checks that an adjustment is applied once and preserves unrelated state. These examples belong next to the game's visuals.

**Recommendation for new projects.** Lead with Three.js for the world and Pixi for the interface, including an orthographic Three camera for a 2.5D map when lighting, depth or future camera movement matter. Keep a Pixi-only path for truly flat games. Compare the same patch of map on a target phone before recommending a rewrite of an existing game. Repopulation is evidence that the parts can coexist.

**How to reproduce the idea.** Load a synthetic old town, restore a tile, upgrade a silo, interrupt the effect, reload and verify the town once more. Show what changed in the save. [50 local tests passed](../../evidence/repopulation.txt) across eight selected files. They include tile IDs, settlement changes, research migration, timers, the silo route and reward logic, upgrade effects and planet textures. The full sequence above remains a proposed demo.


[Evidence and test scope](../../evidence/README.md) · [Choose your setup](../decisions/choose.md)
