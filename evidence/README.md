# What we checked

On 1 January 2027 we inspected three Rockbite games and ran **135 selected checks** in their local working trees. These checks establish specific behaviors. They do not compare engine speed, certify a store binary or measure a physical phone. Follow the links to the actual games and the test output below.

| Case | Implementation | Checks | Evidence |
|---|---|---|---|
| [Rivetland](../docs/games/rivetland.md) | Browser MMO, Three, Pixi, bitECS, Rust and SpacetimeDB | 39 client and tool tests plus 5 Rust tests | [Client log](rivetland-client.txt), [server log](rivetland-server.txt), [game](https://rivetland.com/) |
| [Everybody Through](../docs/games/everybody-through.md) | 3D crowds, Android graphics selection, Pixi, NixieFX and Capacitor | 41 tests | [Log](everybody-through.txt), [Google Play](https://play.google.com/store/apps/details?id=com.rockbite.everybodythrough) |
| [Repopulation](../docs/games/repopulation.md) | Pixi map, Three cinematics, save migration and tile consistency | 50 tests across eight files | [Summary](repopulation.txt), [Google Play](https://play.google.com/store/apps/details?id=com.rockbite.arcworld) |

These projects have separate codebases. Their local bases were `96fc29e`, `da7ebbab` and `3894f481f` respectively, with pre-existing working changes and generated data. Their release versions may differ. The logs are first-party observations and cannot be reproduced solely from this guide. The Android adapter check uses mocks. A logical crowd count is different from the number of meshes on screen.

## What you can reproduce here

Run the [harbor](../examples/harbor/README.md) with just Node and a WebGL2 browser. The fare, recovery and boat-change tests are included. The [public skill repository](https://github.com/azakhary/mmorpg-mega-skillbox) has [five exercises](../docs/guides/skills.md) independent of the private game. Match those results before adapting the workflow.

Use the [comparison protocol](../docs/decisions/measurement.md) before making a speed or cost claim. Licensing examples use public terms, which can change. Verify the agreement for your release.
