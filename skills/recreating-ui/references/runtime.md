# Put the measured screen in the game

## Match the destination

Identify the production widget that owns this kind of surface, its opening action, atlas loader and font binding. If there is no kit, use the current screenshot and the first accepted styled screen to establish one small set of tokens, component IDs and textures. Start with the shell and one representative button. Review at actual display size before deriving a whole family. A new page need not introduce a new button.

Use the game's existing importer whenever it can preserve source pixels and slice metadata. For a game without one, the [standalone atlas and Pixi adapter](atlas.md) packs PNGs, records cuts and resolves real runtime textures. To reuse the PNGs and metadata in another engine, map the four native source insets to the engine's sliced-image widget in its documented order. Convert source pixels to layout units once. Use the engine's own widget, text, input, safe-area and navigation system. Browser HTML is useful for a wireframe, but validate the production screen in its actual renderer.

## Build in layers

1. Record the designed viewport, actual device viewport, safe area, source asset density and destination layout units. Normalize uniformly or anchor/reflow containers. Keep icons and text proportional. Use the layout's approved geometry even if a styled rendition moved the modal or altered a button width.
2. Build the game’s layers in order from world/HUD through dimmer, dialog or page, panels, scrollable content, footer and transient overlays. Build the shell once and compose repeated rows and tiles. The foreground modal owns input. Scrolling may clip the last row. Handle tap versus drag, focus and Back in the existing owners.
3. In Pixi, use a Container with a real nine-slice face and separate glyph/text children. Fixed art uses a Sprite, fitted to its box at uniform scale. A horizontal three-slice retains native logical height. Preserve the position of decorative caps while changing only the elastic center. Set content insets and fixed hit bounds explicitly. Apply press feedback to visuals while keeping the clickable area stable. Preserve the project's bitmap font or text style, baseline, language binding and fallback policy.
4. Bind actual inventory, wallet, prices, enabled state and transaction results. Use generated examples only to guide the appearance. If the requested work is UI-only, expose missing data/handlers honestly through a fixture or missing-work list. The normal route and review fixture should instantiate the same widget.
5. Pack the final PNGs at sizes appropriate to the destination display and budget. Keep filtering appropriate to pixel art vs smooth chrome. Store any derivative scaling, alpha padding and per-alias metadata. Choosing source size by the generated master's resolution can waste an atlas page on a 20-pixel icon.

## When the source PNG looks right

| Symptom | Inspect before remaking art |
|---|---|
| Corners stretch with the button | Trace the actual alias through the factory. Confirm it selects a NineSliceSprite and uses the right frame and cuts. A fixed Sprite scaled independently on two axes stretches its corners. |
| Corners are 2× too large or tiny | Compare source pixel dimensions and cuts with atlas resolution, widget scale and design units. Test two destination widths. The corner's on-screen thickness should stay constant. If resolution already converts frame coordinates, do not apply that conversion twice. |
| Stroke changes on hover or cooldown | Inspect texture swaps. Reapply the new texture's cuts, tint and enabled state. An old donor's border override can replace correct imported metadata. |
| Button looks like a square icon | Check alias collisions and the precedence of canonical chrome over a content icon with the same source ID. Compare the input file with the *packed* texels and selected frame. |
| Shadow or notch smears or shows seams | Check padded frame, alpha, guide-border stripping, extrusion, rotations, trimming and texture filtering. Ensure the elastic region excludes ornaments and anti-aliased caps. |
| A rare/disabled state has the wrong hue | Tint is multiplicative. A neutral face can darken, while an existing saturated texture cannot produce every lighter hue. Confirm the batcher permits tint. Keep shadow and tintable face separate if the shadow must remain neutral. |

## Common mistakes in a running game

First identify the exact origin, revision, renderer and active account state. Check whether the requested screen is still a study. Compare the actual entry path with the fixture. In Rivetland development, HMR is off. Refresh the correct tab manually after a change. If branch work is missing, [reconcile the requested branches](../../working-locally/references/workflow.md#integrate-the-requested-branches) before checking the combined build. Confirm the final served revision after concurrent edits settle.

| Symptom | Check and repair |
|---|---|
| Chat works in a fresh profile, a returning player gets a missing bubble | In the affected session inspect the **requested** atlas JSON, alias list and image URL. Compare them with the build. A previous sheet can lack the alias even though the newest one on disk contains it. In `vite.config.ts`, `atlasVersion()` hashes both `ui.json` and `ui.webp` for production. `src/ui/UiLayer.ts` adds that revision to the JSON and Pixi propagates it to the image. Check both actual requests. Prime an isolated profile with the old pair, upgrade, reconnect with saved state and reload normally. Preserve player storage. Clearing the cache hides the defect. |
| The entire overlay flashes during movement only in a shipped build | Run the same route in the split production bundle. Sample a fixed opaque HUD patch across idle and walking frames. Log the first exception, clears, draws, resizes and context loss. A clear followed by an aborted draw leaves the whole overlay transparent. Rivetland creates the shared renderer in `src/lobby/Splash.ts` **before** the lazy game chunk. Keep `import "pixi.js/mesh"` there so Pixi registers the minimap mesh pipe before initialization. Confirm early registration survives bundling and repeat the walk. Invalidating every frame cannot repair a missing pipe. |
| Only the minimap is blank, with a shader error | Check the compiled Pixi shader in the target WebGL path. In `src/ui/minimap/MapMesh.ts` pass known canvas dimensions into the shader builder. A `textureSize` overload may be unavailable. Check a fresh load, reload, widest zoom and returning from the full map. |
| M stays at “Charting terrain…” while the minimap works | Check the game page, `/cartography/index.json` and one **referenced revision tile** from the same origin. Separate a stalled server from a 404 or bad bake. For fresh tiles inspect static serving and file watcher churn in `vite.config.ts`. `WorldSurface.ts` checks the index and decoded size including gutters. A file on disk proves little about the response. Retest pan, zoom, recenter and reopen at the reported place. |
| A button works but the picture stays stale | Follow data → widget → dirty flag → draw. Check subscriber updates, pointer state, async completion and the last frame of a transition. Return a change or invalidate once when a visible value changes. Preserve the idle fast path. |
| First use hitches despite a quiet second visit | Compare first and repeat visits under the same scene lighting. Trace decoding, upload, variant registration and the first actual draw separately. Warm the exact material and effect in that scene. If the hitch coincides with a day/night change, isolate that transition before blaming the button. |

## Verify appearance and action separately

Set `SKILL` to this skill folder. Capture the target and actual screen with matching viewport, crop, state and underlying HUD. If their aspect ratios differ meaningfully, get matching captures or compare corresponding regions. This offline helper makes a side-by-side, 50% overlay and amplified difference.

```sh
uv run --no-project --with pillow python "$SKILL/scripts/compare_views.py" \
  review/selected.png review/runtime.png review/comparison.png
```

For a before/after bug fix, pass `--target-label "Before repair" --actual-label "After repair"` to label the evidence correctly.

Inspect normalized placement, negative space, text fitting, shadow/rim thickness and icon identity. A changing world background or different localized text makes a pixel difference noisy. Compare foreground regions and measure distinctive anchors. Exercise at least a normal entry point, the primary action and dismissal, and whichever narrow, locked, empty, scrolled or pending states materially change this screen. Record screens and states actually exercised. A successful atlas build, static screenshot, score, or isolated fixture cannot prove a live normal-entry interaction.
