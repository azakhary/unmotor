# VFX that an agent can edit and a player can see

**Use NixieFX for world effects in Three.js and interface effects in PixiJS.** Imagine a player opening a chest. A burst of sparks should emerge from the lid in world space. A second burst should follow the coin counter at every screen size. One game event can trigger both. Artists can tune the two effects independently, and an agent can change the timing in a pull request without opening a scene editor.

The [NixieFX team’s stack essay](https://nixiefx.com/mobile-game-stack/) already sketches this combination. For a useful first change, delay just the HUD burst, inspect the diff and replay both effects.

## What an agent can do today

1. **Pin the tools.** The [published 0.1.28 package](https://registry.npmjs.org/nixie-fx/0.1.28) declares optional peers `three >=0.184.0 <0.188.0` and `pixi.js >=8.19.0 <9.0.0`. Commit a tested lockfile. The [runtime license](https://github.com/azakhary/nixie-fx/blob/35fb0ff65385618fb8dde38edf336d81e4a5791b/LICENSE) is MIT. Retain its notice. The [browser editor](https://nixiefx.com/) is free to use. Verify redistribution rights separately for the editor and every contributed texture, mesh and script.
2. **Keep the editable project in Git.** Supply a starter folder containing `vfx-editor.prj`. Point agents to the [authoring and runtime skills](https://nixiefx.com/skills/) and [Markdown index](https://nixiefx.com/llms.txt). With the package installed locally, this is a proposed first pass from the game root.

   ```sh
   npx nixie-fx effect create --project ./vfx --name "Chest sparks" --profile three-world-3d
   npx nixie-fx effect create --project ./vfx --name "Coin glow" --profile pixi-ui-2d
   npx nixie-fx validate ./vfx
   npx nixie-fx export ./vfx
   ```

3. **Use MCP for scoped edits.** The [local stdio server](https://github.com/azakhary/nixie-fx/blob/35fb0ff65385618fb8dde38edf336d81e4a5791b/docs/prefab-tools.md) starts with `nixie-fx mcp ./vfx`. In a v2 Three prefab, inspect the current revision, sample a slot and stage a track change against that revision. Save and close the editor, review the diff and apply with `nixie-fx prefab apply ./vfx <stageId>`. Revalidate and export. MCP cannot approve or execute components. Keep initial store packs data-only.
4. **Play the export.** Ship the generated `out/vfx` bundle. Load the manifest and effect data through `loadVfxExportBundle`. Check target support per effect, reject blocked effects and review approximations. Bind textures and other assets through game-owned providers. Attach `ThreeVfxRenderer` to the scene and camera and `PixiVfxRenderer` to a HUD container. Update each once per host frame in seconds and destroy each on teardown. In CI, check [`compareVfxExportToSources(...).outOfDate`](https://github.com/azakhary/nixie-fx#authoring-cli). The status command exits successfully even for stale exports.

## Where an integrated engine still helps

[Unity’s built-in particles](https://docs.unity3d.com/6000.0/Documentation/Manual/ChoosingYourParticleSystem.html) integrate with its physics system. Unity VFX Graph adds large GPU simulations. [Niagara Fluids](https://dev.epicgames.com/documentation/unreal-engine/niagara-fluids-in-unreal-engine) includes interactive gas and liquid simulations. For simple hits, let game physics supply contact points. For decorative smoke, try a baked flipbook. Test interactive fluid requirements separately before migrating. NixieFX offers [Three-only GPU simulation](https://github.com/azakhary/nixie-fx/blob/35fb0ff65385618fb8dde38edf336d81e4a5791b/docs/gpu-simulation.md) for independent particles. WebGL fallback cannot execute compute. Author an explicit reduced CPU path.

## Verify the result

Give an outside agent the chest example and ask it to delay the coin glow by 150 ms. Publish the patch, elapsed time, human interventions and fixed-seed captures from the game. Move the camera, resize the HUD, disable WebGPU and repeat 100 pickups. Record p95 frame time with effects on and off, verify cleanup and show that an intentionally stale export fails CI. Compare against the same change in a working Unity project. This is a proposed test. The audit verified documentation and package contents only.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
