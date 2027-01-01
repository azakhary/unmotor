# How the homepage mech works

A small project can have its own editor. On this page that editor has one control. **Assemble** moves from separated components to the finished mech. The play button returns to a narrower cycle for visitors who just want to look.

## What the labels point to

- **Humanoit** supplies the face shape for the [seated pilot](pilot.js). The helmet and respirator cover the adapted Anime face. The pilot, seat and console share the hull’s geometry builder, shader and assembly rig. The canopy glass has its own translucent pass so its reflections move over the pilot.
- **Blender** and **Sculta** are two ways to model pieces like the shoulder plate and knee joint. The geometry in this demo is generated in [JavaScript](mech-parts.js).
- **Three.js** draws the mech and moves each joint. The website tracks the projected position of the parts so the callouts move with them.
- **NixieFX** drives the [reactor glow](nixie/effects/coupler-bloom.json) and [eruptions](nixie/effects/coupler-sparks.json). Open [the project](nixie/vfx-editor.prj) with both files in its effects folder to edit these layers. The [Three.js integration](sparks.js) adds the molten surface and solar loops. [Particle ribbons](veils.js) flow around the elbow, and [heat distortion](heat-haze.js) bends the armor lines behind them. All the layers follow the same five-second clock so the slider can play them backwards. To inspect the air gap, hide the reactor group in the draw function. The two [metal sockets](mech-parts.js) are separate meshes attached to different bones.
- **PixiJS** draws the health bar on the homepage. At 80% assembly, the robot has 80 health points. The bar uses a 2D canvas and only redraws when the number changes.
- **ElevenLabs** can create character voices and sound effects. **Suno** can generate background music. The mech demo is silent.
- **bitECS** can track the position and health of each robot. **Node.js** can run a multiplayer match. **SpacetimeDB** can save the world and keep it in sync for all players. Both server tools point to the same place behind the legs, the robot’s back end.
- **WebGPU** gives a browser access to the graphics chip. **Capacitor** packages a web game for iOS and Android. This demo runs in the browser with WebGL 2.

## Run the model locally

Extract the mech ZIP. From the folder containing `index.html`, run `python3 -m http.server 8080 --bind 127.0.0.1` and visit `http://127.0.0.1:8080/`. The archive includes Three.js, the controls and the artwork. Use the arrow keys on the slider to step through the build. Home separates the parts. End locks the last finger into place. Play resumes the loop.

## Follow a part

1. Look up the forearm in [mech-parts.js](mech-parts.js). The rig describes its parent, pivot and offset. The builder attaches several separate surfaces to that rig node.
2. Read [mech-geometry.js](mech-geometry.js). It turns points and faces into solid panels, rounded joints and cables. The thin wireframe comes from visible modeling edges.
3. In [mech.js](mech.js), look for `RELAY` for the idle timing and `BUILD` for the slider sequence. Follow the pose into the shaders. The [hull paint](mech.webp) and [cockpit paint](canopy.webp) supply details from the intended camera angle. To see the underlying volumes, try hiding the paint by setting the shader’s `lit` value to zero before it mixes the two colors. The shader uses part IDs to keep painted surfaces attached and supplies material shading where separation exposes new surfaces.
4. [viewer.js](../viewer.js) connects the canvas to the HTML controls. The renderer exposes `setAssembly(number)` for scrubbing, `setAssembly(null)` for automatic motion, `setPaused(boolean)` and `dispose()`.

## Try a change with a coding agent

> Give the forearm a longer wireframe hold before it reconnects. Keep its final pose exactly the same. Compare the model at 0%, 30%, 70% and 100%. Return to 30% from the opposite direction and check that every part returns to the same position. Confirm the automatic loop never reaches the fully separated pose.

Serve the files over HTTP. Map the bare import `three` to `three.module.js` and put `three.core.js` beside it. Retain the Three.js license in `three-license.txt`. Import `mountMech` from `mech.js` and call it with a square canvas.

The proportions and projected paint are tuned for the front three-quarter view. A free-orbit game character would need additional work on the back and sides. The separate downloadable game starter uses the harbor scene.
