# The browser client

**Start with TypeScript, Vite, Three.js for the 3D world and PixiJS v8 for the HUD.** Add `@pixi/layout` for menus, dialogs and responsive controls. For a purely 2D game, PixiJS can draw both layers. Keep simulation and save data independent of the renderer so an agent can replay game rules in a test without opening a browser.

## What Rockbite already does

Two implementations illustrate the tradeoff. A portrait racing prototype shares one WebGL2 context, updates simulation once per frame and lays out HUD rows around safe areas. A larger multiplayer world reuses a transparent Pixi canvas from loading screen through gameplay. It can skip a resting world's draw while updating the interface. The latter uses its own UI sizing code. The shared practice is separate world and UI coordinates. The layout package is optional. See the [three project studies](../../evidence/README.md) for Everybody Through’s separate canvas approach and Repopulation’s Pixi world.

The [harbor example](../../examples/harbor/README.md) uses separate canvases. Compare your own device timings before choosing either path.

## Two rendering choices

**One canvas for a shared WebGL2 pipeline.** Follow the [PixiJS integration guide](https://pixijs.com/8.x/guides/third-party/mixing-three-and-pixi). Let Three create a WebGL2 context with stencil for masks. Initialize Pixi's WebGL renderer with that context and matching dimensions. Give both renderers one resize owner and one clock. After simulation and HUD updates, the draw sequence is short.

```ts
three.resetState()
three.render(scene, camera)
pixi.resetState()
pixi.render({ container: hud, clear: false })
```

Forgetting the final flag can erase the world. Omitting the resets can leave graphics state from one renderer affecting the next. Each library still owns its textures. Keep UI atlases separate from world materials.

**Two canvases for independent scaling or redraw.** Place a transparent Pixi canvas over the world, both filling the same CSS rectangle. Disable Pixi's automatic loop when driving it from the game clock. Lower 3D resolution while preserving legible text. This also allows a WebGPU world beneath a WebGL HUD. Measure extra memory and compositing cost on target phones before making it the default.

Treat WebGPU as a tested option. [Three's migration guide](https://threejs.org/manual/pages/webgpurenderer) describes a WebGL2 fallback inside `WebGPURenderer`. Existing `ShaderMaterial`, `onBeforeCompile` modifications and `EffectComposer` passes still need porting. Check every custom effect on both backends. Record the active backend alongside frame times.

## What an agent needs to own

- **Layout.** [Import the plugin before initialization](https://layout.pixijs.io/docs/guides/guide/quick-start/). Give each screen named slots in logical UI pixels. Let widgets own their content and actions. [Opt in](https://layout.pixijs.io/docs/guides/core/concepts/opt-in-layout/) menu rows and buttons. Leave projected labels under the camera's control. Use the [layout debugger](https://layout.pixijs.io/docs/guides/core/layout-system/) to diagnose clipping.
- **Interaction.** Route each pointer through one decision on press. A modal, then a widget, then the world can claim it. Keep ownership through release or cancellation. Map world taps through the displayed canvas rectangle before raycasting. [Pixi events](https://pixijs.com/8.x/guides/components/events) support custom hit areas and release outside a button. Use real HTML inputs for text entry and verify keyboard focus.

## Verify the integration

Give the agent a change request. Add an inventory button, a masked scrolling panel and a label above a moving character. Replay the same camera path at two world resolutions. Verify that opening the panel never moves the character, the label follows its target, and text stays sharp after rotation. Test backgrounding, resume and graphics context recovery. Publish the task, diff, screenshots, device names, dependency lockfile, frame-time percentiles and memory observations. This gives readers a concrete way to judge the integration work they inherit.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
