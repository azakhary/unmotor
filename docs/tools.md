# The stack directory

**Built a tool for games, or found one we missed?** [Propose it in a pull request](https://github.com/azakhary/unmotor/edit/main/docs/tools.md). Add one row below and follow the [contributor checklist](../CONTRIBUTING.md). Anyone can suggest a tool, reproduce a result or challenge an entry. Maintainers review the evidence and select website entries separately.

See our [recommended LLMs, image models and benchmarks](benchmarks.md).

Build your next game with the stack. [Run a first scene](quickstart.md) with Vite, Three.js and PixiJS. Add a tool only when you have a job for it. For example, if a GLB loads with missing animation tracks, start with glTF Validator before changing your renderer.

**How to read the list.** OSS means open-source software. A qualifier narrows that label to a component or version. Check model weights, game assets and hosting separately. Services may charge. Links in the last column lead to relevant guides or game studies. A workflow describes a technique that can involve several tools.

We ran [135 checks across three games](../evidence/README.md) and [tested a coding agent on the starter](../evidence/agent-trial.md). The directory includes additional tools to try. Those results cover the named projects and versions only. [How to measure a change](decisions/measurement.md).

| Tool | What to use it for | Access | Read more |
| --- | --- | --- | --- |
| [Agent Skills](https://agentskills.io/specification) | Package repeatable game tasks in SKILL.md files. | Specification | [Guide](guides/skills.md) |
| [Ajv](https://github.com/ajv-validator/ajv) | Reject invalid level data before loading the scene. | OSS | [Guide](guides/production.md) |
| [Audacity](https://www.audacityteam.org/) | Trim voice lines and check loop points before export. | OSS | — |
| [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) | Study server-side trades and permissions. Game assets have separate terms. | Reference | [Guide](guides/persistent-worlds.md) |
| [bitECS](https://github.com/NateTheGreatt/bitECS) | Track the position, speed and health of many characters at once. | OSS | [Rivetland](games/rivetland.md) |
| [Blender](https://github.com/blender/blender) | Model and animate 3D objects, edit their surfaces and render scenes. | OSS | [Guide](guides/geometry.md) |
| [Blood](https://github.com/anomalyco/blood) | Experiment with compiling a small game rule to WebAssembly. | OSS | [Trial](guides/language.md) |
| [blud](https://github.com/2na3k/blud) | Get language server support while editing Blood code. | OSS | [Trial](guides/language.md) |
| [Capacitor](https://github.com/ionic-team/capacitor) | Package the browser game for iOS and Android. | OSS | [Everybody Through](games/everybody-through.md) |
| [Chrome DevTools](https://developer.chrome.com/docs/devtools/performance/) | Record a stutter and find the script or frame that caused it. | Browser tool | [Guide](recipes/performance.md) |
| [Colyseus](https://github.com/colyseus/colyseus) | Run authoritative multiplayer rooms with synchronized state. | OSS | [Guide](guides/networking.md) |
| [Draco](https://github.com/google/draco) | Compress mesh data and measure how long the phone takes to decode it. | OSS | — |
| [Earcut](https://github.com/mapbox/earcut) | Turn map outlines and holes into triangles for terrain or floor meshes. | OSS | — |
| [Electron](https://github.com/electron/electron) | Bundle a consistent Chromium runtime with a desktop build. | OSS | [Guide](guides/shipping.md) |
| [ElevenLabs](https://elevenlabs.io/) | Generate character voices from dialogue and sound effects from descriptions. | Service | [Guide](guides/audio.md) |
| [Fastify](https://github.com/fastify/fastify) | Validate inventory and profile requests on a Node.js server. | OSS | [Guide](guides/networking.md) |
| [fflate](https://github.com/101arrowz/fflate) | Read and write compressed asset packs in JavaScript. | OSS | — |
| [FFmpeg](https://ffmpeg.org/) | Extract numbered frames from a motion reference. Check the build’s codec terms. | OSS | — |
| [geckos.io](https://github.com/geckosio/geckos.io) | Test disposable movement updates over WebRTC data channels. | OSS | [Guide](guides/networking.md) |
| [Git](https://git-scm.com/) | Review a level edit alongside the game code and revert them together. | OSS | [Guide](guides/team.md) |
| [glTF Transform](https://github.com/donmccurdy/glTF-Transform) | Remove unused scene data and optimize GLB files in a build script. | OSS | — |
| [glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | Catch invalid accessors, skins and animation data before import. | OSS | [Guide](guides/geometry.md) |
| [Higgsfield Muse 2](https://higgsfield.ai/blog/muse-2-0-on-higgsfield) | Generate a locked-camera reference for an attack or a particle effect. | Service | [Skills](guides/skill-map.md) |
| [howler.js](https://github.com/goldfire/howler.js) | Play sound sprites and position environmental audio in a browser. | OSS | — |
| [Humanoit](https://github.com/azakhary/humanoit) | Create 3D human characters, edit faces and fit clothing. Check asset rights. | OSS code | [Editor](https://humanoit.dev/) · [Guide](guides/characters.md) |
| [Humanoit ARDY](https://github.com/koblavi/humanoit-ardy) | Connect text-to-motion generation to Humanoit through a local provider. | OSS code | — |
| [ImageMagick](https://github.com/ImageMagick/ImageMagick) | Compare exported frames and build contact sheets for art review. | OSS | — |
| [Kling](https://kling.ai/) | Test how a character moves between two approved poses. | Service | — |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse) | Audit the loading page before a player reaches the first scene. | OSS | — |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) | Simplify distant meshes and compress geometry for streaming. | OSS | [Rivetland](games/rivetland.md) |
| [MMORPG Mega Skillbox](https://github.com/azakhary/mmorpg-mega-skillbox) | Give an agent a workflow for terrain, NPCs, combat or quests. Check reuse rights. | Reference | [Skills](guides/skill-map.md) |
| [Mystral Native](https://github.com/mystralengine/mystralnative) | Prototype a native JavaScript graphics host and check browser API gaps. | OSS | [Trial](guides/native.md) |
| [Nano Banana](https://ai.google.dev/gemini-api/docs/image-generation) | Explore variations on an original prop before modeling it. | Service | [Skills](guides/skill-map.md) |
| [NativeScript Canvas](https://github.com/NativeScript/canvas) | Try an existing WebGL scene on a native mobile canvas. | OSS | [Trial](guides/native.md) |
| [NixieFX](https://github.com/azakhary/nixie-fx) | Design particle effects such as sparks, smoke and magic spells for Three.js or PixiJS. | OSS runtime | [Editor](https://nixiefx.com/) · [Guide](guides/effects.md) |
| [NixieFX skills](https://nixiefx.com/skills/) | Give an agent instructions for authoring and checking effects. | Reference | [Guide](guides/effects.md) |
| [Node.js](https://github.com/nodejs/node) | Run a multiplayer game server that checks moves and keeps score. | OSS | [Guide](guides/networking.md) |
| [NVIDIA ARDY](https://github.com/nv-tlabs/ardy) | Generate human movement from prompts for a motion study. Check model terms. | OSS code | — |
| [NVIDIA Audio2Face 3D SDK](https://github.com/NVIDIA/Audio2Face-3D-SDK) | Drive facial animation from speech on a CUDA machine. Models have separate terms. | OSS code | — |
| [NVIDIA GEM-X](https://github.com/NVlabs/GEM-X) | Estimate 3D body and hand poses from ordinary video for retargeting. | OSS code | [Skills](guides/skill-map.md) |
| [NVIDIA SOMA](https://github.com/NVlabs/SOMA-X) | Interpret GEM-X poses on a shared body model before mapping them to a game rig. | OSS code | — |
| [PixiJS](https://github.com/pixijs/pixijs) | Draw 2D games or add menus, maps and health bars over a 3D scene. | OSS | [Site](https://pixijs.com/) · [Repopulation](games/repopulation.md) |
| [PixiJS Filters](https://github.com/pixijs/filters) | Add a glow to selected icons without redrawing the 3D world. | OSS | — |
| [PixiJS Layout](https://github.com/pixijs/layout) | Arrange HUD controls across aspect ratios with Yoga layout. | OSS | [Guide](recipes/interface.md) |
| [PixiJS Sound](https://github.com/pixijs/sound) | Load, group and play sound effects alongside Pixi assets. | OSS | — |
| [PixiJS UI](https://github.com/pixijs/ui) | Build buttons, sliders and scrolling inventory lists. | OSS | [Guide](recipes/interface.md) |
| [Playwright](https://github.com/microsoft/playwright) | Replay browser input and compare a scene at fixed checkpoints. | OSS | [Guide](recipes/performance.md) |
| [Poly Haven](https://polyhaven.com/) | Light a scene with a CC0 environment map. Check separate API terms. | Asset library | [Guide](guides/store.md) |
| [postprocessing](https://github.com/pmndrs/postprocessing) | Combine fullscreen effects and measure their GPU cost. | OSS | — |
| [Prisma Studio](https://github.com/Mdx2025/prisma-render) | Render offline lighting and material studies from a GLB. | OSS | — |
| [Quaternius](https://quaternius.com/) | Prototype a scene with models and animation packs. Check each pack’s terms. | Asset library | [Guide](guides/store.md) |
| [Rapier](https://github.com/dimforge/rapier) | Add character collision or rigid bodies to a fixed simulation step. | OSS | [Site](https://rapier.rs/) · [Guide](guides/production.md) |
| [React Native WebGPU](https://github.com/wcandillon/react-native-webgpu) | Test a GPU-heavy scene on native mobile surfaces. | OSS | [Trial](guides/native.md) |
| [Recast Navigation JS](https://github.com/isaac-mason/recast-navigation-js) | Bake walkable surfaces and route NPCs around obstacles. | OSS | [Guide](guides/production.md) |
| [RGB to XYZ](https://github.com/azakhary/mmorpg-mega-skillbox/blob/main/human-mocap/SKILL.md) | Follow the human mocap recipe from reference video to a retargeted clip. | Workflow | [Skills](guides/skill-map.md) |
| [Runpod](https://www.runpod.io/) | Rent a GPU for a motion solve after checking cost and upload permissions. | Service | — |
| [Rust](https://github.com/rust-lang/rust) | Implement authoritative simulation and persistence in a server module. | OSS | [Rivetland](games/rivetland.md) |
| [Sculta](https://github.com/wrong-nebula/sculta) | Give an AI agent a way to create and edit 3D models with code. | OSS v0.6.0 | [Guide](guides/geometry.md) |
| [Sharp](https://github.com/lovell/sharp) | Generate texture sizes and thumbnails in a Node.js build. | OSS | — |
| [Socket.IO](https://github.com/socketio/socket.io) | Add event delivery and reconnection to a lobby or chat. | OSS | — |
| [SpacetimeDB](https://github.com/clockworklabs/SpacetimeDB) | Save the shared game world and keep it in sync for all players. Check server license limits. | Source available | [Agent docs](https://spacetimedb.com/llms.txt) · [Rivetland](games/rivetland.md) |
| [Spector.js](https://github.com/BabylonJS/Spector.js) | Capture a WebGL frame and inspect draw calls, shaders and bound textures. | OSS | — |
| [Suno](https://suno.com/) | Generate music for menus, exploration or battles from a text description. | Service | [Guide](guides/audio.md) |
| [Tauri](https://github.com/tauri-apps/tauri) | Ship a small desktop shell using the system webview. | OSS | [Guide](guides/shipping.md) |
| [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | Speed up raycasts against dense scenery for picking and collision. | OSS | — |
| [Three.js](https://github.com/mrdoob/three.js) | Render 3D worlds and animate characters in a web browser. | OSS | [Site](https://threejs.org/) · [Guide](guides/client.md) |
| [ThreeBlood](https://github.com/ThreeNativeHQ/threeblood) | Experiment with a subset of the Three.js API in Blood. | OSS | [Trial](guides/language.md) |
| [ThreeNative](https://github.com/ThreeNativeHQ/threenative-engine) | Test a native host for a Three.js scene against the browser build. | OSS | [Trial](guides/native.md) |
| [Tripo](https://www.tripo3d.ai/) | Draft a 3D prop from a reference, then inspect scale, topology and rights. | Service | — |
| [TypeScript](https://github.com/microsoft/TypeScript) | Share typed commands, scene data and events across client and server. | OSS | [Guide](guides/client.md) |
| [uWebSockets.js](https://github.com/uNetworking/uWebSockets.js) | Benchmark high fan-out WebSocket updates on Node.js. | OSS | [Guide](guides/networking.md) |
| [Vite](https://github.com/vitejs/vite) | Run a local browser prototype and build it for static hosting. | OSS | [Starter](quickstart.md) |
| [Vitest](https://github.com/vitest-dev/vitest) | Test combat rules and save migrations without launching the renderer. | OSS | — |
| [Wagglet](https://wagglet.com/) | Coordinate team requests, agent assignments, dependencies and human review. | Service | [MCP](https://wagglet.com/docs/mcp) · [Guide](guides/team.md) |
| [Wagglet Cursor plugin](https://github.com/azakhary/wagglet-cursor-plugin) | Connect Cursor to a team’s hosted Wagglet workspace. | OSS plugin | [Guide](guides/team.md) |
| [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) | Route music and effects to separate gain controls and pause them together. | Browser API | [Guide](guides/production.md) |
| [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) | Move pathfinding or asset preparation off the main thread. | Browser API | [Guide](recipes/performance.md) |
| [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) | Let a browser game use the graphics chip to draw scenes and run calculations. | Browser API | [Guide](guides/client.md) |
| [WebGPU samples](https://webgpu.github.io/webgpu-samples/) | Try a rendering technique in isolation before integrating it into a game. | Reference | — |
| [ws](https://github.com/websockets/ws) | Build a plain Node.js WebSocket server for a small real-time game. | OSS | [Guide](guides/networking.md) |
