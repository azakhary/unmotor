# Decisions from two shipped game UI workflows

These cases explain the method without requiring their original repositories. Their art, sizes, palettes, model names and device dimensions are specific to those games.

## Rewarded offer and equipment controls

The rewarded-ad redesign had three inputs. The layout image fixed a small card on the left side, the current gameplay screenshot fixed the world, hero and surrounding HUD, and a numbered asset sheet fixed the heart icon. The styled pass kept the existing minimap and hotbar and changed only the card. The live widget used a shared panel, buy button, heart, label, countdown and play glyph. The resulting screen needed no new slices.

For a new flat-toon direction, the team first edited a reference into grayscale. The Mailbox wireframe retained exact labels, a clipped last row and the selected tab. For a styled Stats preview, they supplied the wireframe, their world shot and ten approved stat icons. They deliberately exempted an obsolete skin from the style inputs. A wood-and-stone first pass was rejected. The approved treatment used neutral slate surfaces, a dark outline, a thin highlight and a bottom lip. Later screens inherited that treatment. The first inventory pass swapped tabs and duplicated Close. The correction included numbered foreground **and underlay** icons, explicit slot order and one close control. The actual asset replaced the generator's approximation at runtime.

When a later batch proposed 75 surface specs, the team cut the target to 17 by mapping color drift, ribbons, wells and tiles to existing families. A league-help screen needed the original as a content reference to distinguish blue and red golems. Its grayscale placeholders could not explain the lesson. Gold and silver medals stayed fixed art. Wide guides and reward icons were sized against their actual display/packing needs. Generated rarity, reward text and sample leaderboard values never became the game's data.

**Try the bundled measured example.** The Stats close button measures 171×83 pixels. Flat-surface reconstruction yields a 58×58 base plate with four 28px insets, leaving a two-pixel elastic center. Its white X is a separate sprite. At 2× density, render the model at twice its dimensions and carry the doubled source cuts. Compare at two different dialog widths. [Run a synthetic equivalent](measure-and-bake.md#runnable-example)

## Manager details and daily rewards

The manager study used an approved grayscale HTML layout, real dialogs from the current game and manager portraits. The first styled pass approximated Food and automation. A second pass supplied the exact Food and quest automation icons, plus full-resolution portraits. A third removed redundant level labels. A preview used an illustrative blue rarity. The live manager's authored rarity still owned its frame tint. The implementation reused the standard shell, close control, button, font and icons. Only selected row, track, fill and arrow pixels needed extraction.

For daily rewards the team kept the existing manager-style dialog, Food, Gem, checkmark and ordinary action button. Two tile states needed new chrome. A clean right cap of 24 source pixels was mirrored around a one-pixel center. The 53-source-pixel header stays 26.5 logical pixels tall even on the wide seventh-day tile. The check sits at the right of the day label so the prize remains visible. Claimable, pending and claimed states are separate. The tick appears only after the service confirms the grant. A real Pixi fixture verified the interaction when the live account route was unavailable.

For the dinosaur roster, the team reused 29 parts, composed 13 and created 50 new parts out of 92. The new parts were 31 nine-patches, 17 model-generated icon rasters and two fixed textures. Shared geometry produced all palette variants. Each generated icon sheet was split using measured gutters and inspected at 48, 24 and 14 pixels. A later approved icon override took priority over rerunning an older sheet. [Try the extraction examples](extract-and-slice.md)

## Transfer check in a new game

Use a small collection ledger as a vertical slice. Take modal geometry from a wireframe and palette, shell, glyph, inset and action from the destination. Feed the same shell and numbered sheet into the styled pass. Use the live ledger service for amounts. Confirm that Collect changes the balance once, Back returns home, and reopening shows the new count. Label an isolated test as such. For a project case with the same separation of source roles, see [the field guide](field-guide.md).
