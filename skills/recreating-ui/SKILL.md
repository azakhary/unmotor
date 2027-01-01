---
name: recreating-ui
description: Recreate or reskin game HUDs, dialogs, inventories and menus from references. Turn wireframes and existing artwork into measured PixiJS widgets, extract icons and nine-slices, diagnose atlas or input defects and verify fidelity in Rivetland or another game.
---

# Recreate game UI

Separate three decisions. The layout reference defines placement and interaction state. The destination game's existing art and approved direction define appearance. Live data and game rules determine labels, actions and outcomes. Use only authorized assets. Preserve the selected design and any requested approval points.

For Rivetland use [the implementation workflow](references/workflow.md). For another game start with [the offline rehearsal](references/start.md). For a regression go straight to [runtime diagnostics](references/runtime.md). Choose a starting point by the evidence already available.

1. **New screen.** Save the captures. Inventory layers, exact copy, clipped rows, visible underlay and control states in the [worksheet](assets/screen-worksheet.md). Edit the layout into grayscale or build an interactive grayscale study. Check it at equal width before adding style.
2. **Wireframe ready.** Supply the chosen layout, current in-game capture and numbered donors as real image inputs. Include a previous approved page when extending a family. Start with one representative page. For a style choice, give every candidate the same requested pages, states and scale before asking for a decision. Carry accepted parts into targeted corrections. Use the [image passes, prompts and offline dry run](references/image-passes.md).
3. **Styled design ready.** Map each region to a parent, logical bounds, input behavior, live source and existing component. Search the whole game by purpose. A complete row can cost zero new images. Consolidate incidental palette drift and duplicate bevels. See [worked decisions](references/worked-examples.md).
4. **Missing parts only.** [Measure and bake](references/measure-and-bake.md) flat chrome or [extract a clean cap or alpha sheet](references/extract-and-slice.md). Protect ends, separate glyphs and text, and keep ornate edges fixed where stretching would damage the art.
5. **Opening or motion.** For loading, sign-in, character creation or moving controls, use [the lobby and motion guide](references/lobby.md). Record normal speed, impact, rest and handoff. A finished still leaves timing and input unresolved.
6. **Implementation or repair.** Trace the actual packed alias through its consuming widget first. Use the host importer. The [standalone atlas and Pixi adapter](references/atlas.md) are for projects without one. Follow [runtime diagnostics and comparison](references/runtime.md) and [the field guide](references/field-guide.md). Test the normal entry, action and dismissal, including state changes at narrow width.

Stop at a requested preview, extraction or review gate. For an implementation request carry the design through real interactions. Label previews, local implementations and shipped results separately. Give the exact entry route and say which states you observed.

Before wiring a SpacetimeDB action, inspect the corresponding request and state reader in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) and follow [networking](../spacetime-networking/SKILL.md). Design for pending, refused and reconnected states.

## Common mistakes

- **Losing a working command in a redesign.** Before replacing a row, list each action, key, pointer target and condition for appearing. Map every retained action to its destination. Check online-only controls online, including the billboard above expanded chat.
- **Choosing the nearest button.** Compare the existing control in its other screens. Reuse the character selector’s metal plate for bag actions, keeping its rim neutral. Round skill controls carry timed state and serve another purpose.
- **Making Escape a prerequisite for a dialog.** Release mouse look for any visible window. Block movement only when modal. Check switching between windows, then closing and returning to combat. Follow [input ownership](references/workflow.md#5-wire-controls-into-the-existing-scene).
- **Promising an outcome from a preview.** A [hairstyle tile](references/lobby.md#character-controls) can work locally while the server rejects its ID. A [signed deed](references/field-guide.md#5-a-book-that-turns-without-resizing) can open checkout while ownership remains unchanged. Check the authoritative result and the state after re-entry before showing success.
- **Treating a clean first load as release proof.** A missing alias on an upgraded session and a flashing HUD only in the bundled game have different causes. Check [the actual atlas requests and render order](references/runtime.md#common-mistakes-in-a-running-game) before regenerating art or clearing data.
