# A level editor that understands the game

A bridge designer needs to know whether the widest cart can cross. Give them a **Test crossing** button in the actual game. Let the agent read the same clearance report and adjust the span. That is a stronger case for a custom editor than showing it can move a cube. Unity and Unreal also support custom tools. The opportunity here is to share a small, inspectable map format between the designer, coding agent, game and server.

## From an editable model to the game

1. **Start with [Sculta](https://github.com/wrong-nebula/sculta)** for measured parts, modular architecture and repeated geometry. Store a short `.sculta` script with named parts, dimensions and materials. An agent can invoke its CLI or MCP server. The [CLI](https://github.com/wrong-nebula/sculta/blob/v0.6.0/docs/reference/cli.md) needs `--scene` to include all named parts together.

   ```sh
   sculta eval --scene --render bridge.png --out bridge.glb --json bridge.sculta
   ```

2. **Choose [Blender](https://docs.blender.org/manual/en/5.4/addons/scene_gltf2.html)** for organic shapes, UV work, rigging, animation and art-directed assemblies. Keep the editable `.blend` and automate repeat exports with Python. Use glTF-compatible materials or bake textures. Check the exported mesh because triangulation and UV seams can raise geometry costs. Pick one editable source for each part so a script rerun cannot erase an artist's work.
3. **Exchange self-contained glTF 2.0 binaries** (`.glb`). Specify metres, Y up, pivot, clearance, collision shapes and named attachment points. Run the [Khronos validator](https://github.com/KhronosGroup/glTF-Validator), then use [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) in the game. Check dimensions, missing textures, draw calls and silhouette at play distance. Configure the matching decoder before shipping compressed assets.

## What the existing work proves

In a recorded local Sculta 0.4.7 run, an armillary sphere took 1.96 seconds including evaluation, preview and GLB export. The saved reports show nine watertight parts, 1,128 triangles and a 50,164-byte GLB. The first attempt produced solid disks where four open rings belonged. Switching to pipes and testing that four parts each had a through-hole caught the distinction. Even that check leaves intersections between parts untested. This single example illustrates a review loop. It provides no comparative speed result.

**Pin licenses with versions.** [Sculta 0.6.0](https://github.com/wrong-nebula/sculta/releases/tag/v0.6.0) switched to [MIT](https://github.com/wrong-nebula/sculta/blob/v0.6.0/LICENSE). The [older tested release](https://github.com/wrong-nebula/sculta/blob/v0.4.7/LICENSE) used GPL. Recheck geometry on upgrade. [Blender](https://www.blender.org/about/license/) permits commercial artwork and has separate requirements for distributed Python extensions. Track imported asset rights independently.

## Build a scene lab

The existing MMORPG editor already handles GLB imports, draft conflicts, undo and map export. Its imported models stay in browser storage. A collaborator receiving only the layout can be missing the actual models.

Ship a minimal example with [snapping controls](https://threejs.org/docs/pages/TransformControls.html), terrain placement, undo and playtest. Have both the GUI and agent edit a versioned JSON map with persistent instance IDs, asset hashes and transforms. Bundle the referenced GLBs and licenses. Reopen on a clean machine, move the bridge, undo once, and verify that both client and server agree on the crossing. Reject an obstructed route and name the blocking object. Publish this test alongside the example so a different modeling tool can qualify by passing it.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
