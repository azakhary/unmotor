# Put a Pixi HUD above a Three world

Choose this when players need crisp text and stable buttons while the 3D scene changes resolution. The [harbor](../../examples/harbor/main.js) draws the balance with Pixi. HTML supplies its action buttons so the lesson works with a keyboard and screen reader. That is an exception for a small teaching demo. In a game, draw the whole interface in Pixi and use HTML for text entry and accessibility.

1. Put the two canvases in the same CSS rectangle. Start Three first. Create Pixi with transparent background, automatic ticking disabled and a separate logical resolution. Use one owner for resize and time.
2. Put menus into named containers. Enable [Pixi Layout](https://layout.pixijs.io/docs/guides/guide/quick-start/) only on widgets that need flex-style alignment. A world label projected from a camera has its own positioning rules.
3. Give each pointer one owner on press. A modal gets first choice, followed by the HUD and world. Retain ownership until release or cancellation. In the example the Pixi layer is display-only and ignores pointer events.
4. Convert CSS pixels to normalized device coordinates using the displayed rectangle. A device pixel ratio of two should never double the input offset. Use actual HTML text fields when the system keyboard is needed.
5. Render a changed HUD after updating the displayed value. Keep it independent of the world render scale. For lower context count see the [shared WebGL2 option](../guides/client.md).

**Try a regression.** Put a button directly over a world target. Press the button, drag outside the canvas, then release and start another gesture. A camera jump or an accidental move points to lost ownership. Repeat after rotating the phone and opening a modal. Verify keyboard focus and a readable screen-reader label too.

For a production-scale example see [Repopulation](../games/repopulation.md). Its layer order distinguishes map, game UI, flyouts, dialogs and toasts.
