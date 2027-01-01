# From a selected drawing to a working screen

Use the [workflow](workflow.md) to find the owner and the [screen worksheet](../assets/screen-worksheet.md) to record each choice. These examples distinguish selected art, a live control and a baked frame. They also show where a seemingly close comparison can hide a broken feature.

## 1. The portrait has to move

The 2720 × 1530 HUD concept and the 1920 × 1080 layout in `docs/hud/README.md` serve different purposes. Multiplying by 12/17 converts concept pixels to logical units at this aspect ratio. The 626 × 226 reference crop in `docs/hud/vitals/README.md` would occupy about 442 × 160 units if used in full. The live hit rectangle is **392 × 120**. The crop includes context. Keep it as the style input.

Measure the top-left group in `src/ui/vitals/Vitals.ts` in logical units relative to its parent.

| Layer, back to front | Position and size | Construction |
| --- | --- | --- |
| Animated face | Center 60,60 and radius 54 before safe-area scaling | Reuse the avatar geometry and skeleton from the portrait pass. Match the projected center as the corner group shrinks. |
| Plate | 57,10 and 335 × 98 | 2× raster with room cut out behind the bezel. |
| Ring | 0,0 and 120 × 120 | Fixed 2× raster. Its approximately 52-unit opening leaves 2 units of overlap to hide sampling cracks. |
| Two troughs | 127,46 and 127,75. Each 249 × 24 | Nine-sliced. Keep end shading at both widths. |
| Two fills | Inset 3 inside each trough, at most 243 × 18 | Drive width from the profile. At half health, set 243 source units, then scale by 0.5 for 121.5 displayed units. Hide at zero. |
| Text | Name at 131,29. Level right-aligned at 376,29 | Keep 180 units for the title. Use the existing shaped line when the uppercase name is unsupported or too wide. |

Feed the selected HUD crop to the image pass. Ask for one centered ring on a square canvas with a clear opening, then separate wide plate, empty trough, full red fill and full blue fill. The latter four used a 16:9 canvas. Keep out all text, digits, heads and cast shadows outside the silhouette. The surviving sources are in `docs/hud/vitals/`. Inspect `tools/hud-vitals.mjs` before replacing a master because the cutter expects particular coordinates.

Use the face itself to catch compositing errors. Turn the character, switch gear and resize. A moving face that leaks below the plate means the cutout and circle disagree. A dark, straight edge that moves with the plate points to baked matte. A frozen portrait needs a check of the source avatar and render target in `src/game/portrait/Portrait.ts`. Compare with a still only at the same animation pose. The old twelve-slot bar in the same concept is historical. Follow `src/ui/action/` for the current controls.

## 2. The chat looks right until it expands

Trace `docs/chat/layout.html` → `wire.png` → `styled.jpeg` in that folder. The image pass received layout, world, donors and style, in that order. Its painted text and geometry were only guidance. The implemented panel in `tools/chat-art.mjs` starts at 80 × 112 logical units. Its inner 2× art is 160 × 224, plus a one-pixel guide perimeter. The top stretch marker occupies **x 65 through 96** on y 0. The left marker occupies **y 97 through 128** on x 0. Both runs have length 32. The stripped image has 64-pixel side borders and 96-pixel vertical borders. At half scale this leaves the 44-unit header and bottom composer inside fixed zones.

For a normal 520 × 276 panel, the middle occupies 456 × 180. For 740 × 564, it occupies 676 × 468. The extra 288 units support twelve additional 24-unit rows. At a full 1080 safe height and ample width, both bottom edges land at 1048, leaving 20 above the XP line at 1068. The top moves from 772 to 484. On narrow screens use `HudLayout.chatBounds` and the actual projected CSS rectangle for typing. A static DOM input aligned to y 772 will fail during expansion.

When the first real render produced black letters on dark glass, changing the intended text tint could not fix a black bitmap underneath. In `src/ui/chat/type.ts`, inspect the font as installed by `loadType`. Tintable letters start white. Check a short label, a long unbroken string, accented type and a complex script. Preserve the scroll anchor when a new line arrives during history reading. Verify wheel ownership over the panel and restored world zoom outside. A two-client fixture can test delivery and private replies independently of a real-world visual capture. For SpacetimeDB work, start with the [network skill](../../spacetime-networking/SKILL.md) and inspect public BitCraft GitHub first.

For `/teleport`, test the private list and a multiword destination as an ordinary player with cheats off. Follow `src/game/Teleport.ts` through terrain readiness and server confirmation. Leave unrelated developer commands private. For player names inspect `src/ui/chat/Nameplates.ts` while running, speaking, renaming, leaving and rejoining. Check crowded labels against the moving characters.

For request boards, compare the editor and placed paper separately. `src/boards/model.ts` samples one UV across the sheet to remove grain as well as folds. Keep edits and the mic with the owner. Before choosing a speech provider, check the user's supported accounts and whether partial words must appear during speech. `src/voice/listen.ts` uses a short-lived server-issued key. Check insertion at the caret, final transcript replacement, permission refusal and mic shutdown on close. Keep typing usable without speech.

## 3. The icon looks good alone but disappears in the bag

The original multi-item pass used a labelled arrangement and a completed sheet as a style reference. Retain an explicit row-major mapping from cell number to runtime item ID. For portraits, render the actual body with the intended dye and hat before sending a likeness reference. A bare base mesh can identify the wrong character. For the inventory route, inspect `inventory` in `tools/hud-village.mjs`. Its ordinary grids use five columns, with exceptions including one-off and two-column sheets.

When the whole style is rejected, keep the old sheet only for item identity. Supply an accepted style sample separately. For the current inventory, see `docs/hud/village/inventory/provisions.txt`. Compare **each** cell to its named item before packing. A convincing mushroom can still be in the wrong slot.

Once the subjects are chosen and generation is authorized, adapt this prompt for the provision sheet.

> Image 1 sets cell order. Match the crisp outlines, flat colours, hard-edged shadows and cream highlights of Image 2. Image 3 identifies the objects by shape only. Deliver a square five-by-five sheet on pure magenta. Each object floats alone in its cell, optically centered, with a clean margin on every side. Tilt the bucket to show the opening in its handle. Keep all material colours away from the key colour. Omit captions, grid lines, cards, numbers, cast shadows and emblems.

A transparent PNG can enter [sheet extraction](extract-and-slice.md) directly. For keyed JPEG masters follow the Rivetland cutter’s treatment of matte and edge pixels.

1. Compute chroma excess `min(R,B) − G`. Seed from values above 185, even in enclosed handles. Grow through four-neighbours at least 26. A global threshold by itself can erase enclosed purple paint.
2. Within that mask estimate coverage as `clamp(1 − (excess − 8)/228, 0, 1)`. Unmix the magenta contribution before resampling and clear coverage below .06. A fringe on a near-black slot is usually residual key colour.
3. Measure texels at alpha 90 or more. The cutter rejects art touching its three-pixel border. Check row order, isolated tips and any empty unused cells. Rerender a colliding cell or change the measured cut. Never silently shave a handle.
4. Fit the longest side to 116 in a 128 canvas. Preserve aspect and halve large sources in stages. The six-pixel margin protects the outline. Verify against the target slot in a full bag and beside a stack count.
5. Review the changes from `node tools/hud-village.mjs --items` and `npm run build:atlas` in an authorized working tree. The first can update other inventory art too. Compare existing **raw aliases and file hashes** before and after. Packed coordinates can move on any rebuild. A prior batch reached 4066 pixels across. Inspect the current packed dimensions and vertical room separately, since rows can wrap. The current importer writes one WebP page.

For a standalone magenta-backed sheet, run [magenta.py](../scripts/extract/magenta.py) with `python3 -B scripts/extract/magenta.py sheet.jpg cut.png` and pass `cut.png` to the sheet extractor. This uses the same chroma thresholds. Check the result over dark and light backgrounds. True magenta paint can be mistaken for the key, even inside the silhouette. Use actual alpha or a different keyed source for those subjects.

## 4. Choose between fitting and extracting, offline

Run [the offline example](start.md) with Pillow 10.1+, NumPy and SciPy. [make_samples.py](../scripts/make_samples.py) creates only synthetic geometry and copies [donor slots](../assets/donor-sheet/slots.json), [grid stops](../assets/extraction/icons-spec.json), [cap spec](../assets/extraction/well-spec.json) and [button catalog](../assets/measured-button/catalog.json) into the requested fresh directory. The JSON templates become runnable next to those generated inputs.

| Decision | Tool and expected observation |
| --- | --- |
| Pin donor identities before the art pass | [donor_sheet.py](../scripts/donor_sheet.py) produces two numbered samples and a sibling receipt with source hashes. Retain real exports separately from thumbnails. |
| Fit a layered close button, omit the glyph | [inspect_pixels.py](../scripts/surfaces/inspect_pixels.py) uses [measurement](../scripts/surfaces/measure.py) for scan runs. [bake.py](../scripts/surfaces/bake.py) combines the [fitter](../scripts/surfaces/fit.py) and [renderer](../scripts/surfaces/toon.py). Expect 58 × 58 and 116 × 116 outputs. Use [showcase.py](../scripts/surfaces/showcase.py) to check wide vs native caps. See [measurement](measure-and-bake.md). |
| Recover a clean end from the obstructed well | [extract.py](../scripts/extract/extract.py) keeps 18 clean columns, one center and the reflected cap. [ninepatch.py](../scripts/extract/ninepatch.py) gives a 39 × 68 bordered file and 37 × 66 inner texture. Using the same script on the icon grid, split at x 174. Splitting at x 90 deliberately cuts the magnifier and should fail. |
| Verify a separate Pixi integration | Use [example.json](../scripts/atlas/example.json), [pack.py](../scripts/atlas/pack.py) and the optional [Pixi adapter](../scripts/atlas/pixi.mjs) per the [atlas recipe](atlas.md). At 168 the sample needs two pages. In Rivetland follow the host importer instead. |
| Check the result | [compare_views.py](../scripts/compare_views.py) normalizes matching aspects to the target size and triples absolute RGB difference. Compare opaque captures against the same background. The comparison discards alpha, so inspect transparency separately. |

From this skill folder, `python3 -B tests/test_tools.py` runs the [offline pipeline checks](../tests/test_tools.py). To check [Pixi geometry](../tests/test_pixi.mjs), copy that file and `scripts/atlas/pixi.mjs` together into a disposable folder under a project that resolves PixiJS 8 and run `node test_pixi.mjs` there. This covers density, resizing, invalid dimensions, atlas revision propagation and stale files with simulated requests. WebGL output, image decoding, events and actual game behavior still need a host.

## 5. A book that turns without resizing

Compare each candidate across the same spreads, including the densest page, before choosing. Measure the maximum spread once. Tabs act as bookmarks to other pages within that envelope. Scale the whole object to fit the safe area. A cover that grows between tabs or a sheet sliding straight across the text breaks the illusion.

Follow `src/ui/housing/Book.ts` and `src/ui/housing/book/`. In `Chrome.ts`, `Print` renders the live layout to a texture. `Solid` gives paper thickness, bend, an anchored spine and visible edges. `pointer.ts` maps the curved surface back to the printed UI. Inspect a half-open cover and a half-turned page, then click and drag near an edge after resize. Rehearse those poses before first use. Reuse the two render textures for the current and previous spreads. Reprint only when content changes. `src/app/standstill.ts` can hold the covered world image while networking, simulation, sound and UI continue. Check wake and close, including interruption. Profile with the real background if page turns hitch.

In the property book, show location, a legible ink plan, façade and optional 3D inspection. Skip extra floor-selection stages and cursor-following plan effects. Keep letters at the office. In `src/ui/adventure/KeysPane.ts`, follow a blue viewing key and a gold home key through Show on map, walking to the door and finding the right floor indoors. Keep travel in the world. Compare two small flat pin variants on busy streets. In `src/ui/housing/pages/find/pins.ts` check contrast, nearby labels, the pointer target as the head leans and the point on the building.

For city sales, signing opens the review in `src/ui/housing/pages/contract/Checkout.ts`. Show address, buyer, benefit, one-time price from the server and currency **before** redirect. Say explicitly that completing live checkout charges real money. Check cancel, reopen and unavailable states. Wait for server-confirmed ownership before showing the key. Report simulated fulfillment, an unpaid checkout and a verified live purchase separately. Never submit a charge as a routine UI check.

## 6. A map is a view of live data

- **Minimap.** Sample real terrain, elevations and placements from `src/ui/minimap/`. Leave planning artwork out of the inputs. Move across a cell boundary, change zoom, turn, teleport and check stale markers clear. Check player appearance and disconnect separately.
- **Full map.** Bake the selected watercolor treatment into zoom levels with `tools/cartography/bake.mjs`. For spokes on peaks or repeated bands in dunes, compare the source heights with slope shading. Smooth the map relief in `tools/cartography/pigment.mjs` and leave collision intact. Compare seams and ink at two zoom levels. Use `src/ui/worldmap/TileGrid.ts` for visible tiles and crops, and `WorldSurface.ts` for bounded caching and cancellation. Keep pan independent of the playable terrain stream. Verify the world point under the cursor stays put while zooming and the player remains locatable. Test the building view in `src/ui/buildingmap/` from inside.
- **Quest trail.** Follow `src/wayfinding/dashes.ts` for thin, solid yellow 3D dashes hovering above the surface. Check the whole trail through the last dash from a low camera on slopes, over water and against sunlit crops. Keep the end free of flat rings and holographic effects.
- **Browser map tools.** For a translucent instrument panel, compare layer opacity, fine terrain texture and marker glow against the chosen reference. Check overlay contrast over light and dark terrain. In `surveillance/gestures.ts`, a non-passive wheel listener on the map frame consumes vertical scroll and pinch for cursor-centered zoom. Horizontal or Shift scroll pans. Check the browser zoom stays unchanged while the sidebar still scrolls. A compact row can abbreviate a long message if both row and pin open the full scrollable detail. See `surveillance/detail.ts`. Check the last line at narrow width, Escape and returning to the selected map position.
