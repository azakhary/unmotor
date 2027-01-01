# Pack and consume a small UI kit

Use the game's own atlas importer and rendering conventions when available. For a project without one, this optional recipe builds PixiJS spritesheets from approved PNGs, preserving source pixels, edge guides and per-asset density. Python 3 and Pillow are required for packing. The browser adapter imports PixiJS v8 from the consuming app.

## Run the fixture

Run these commands from the skill folder. Choose a fresh destination each time. The generated fixture intentionally spills onto a second page.

```sh
WORK=$(mktemp -d)
python3 -B scripts/make_samples.py "$WORK/assets"
python3 scripts/extract/extract.py cap \
  --source "$WORK/assets/extraction/well-crop.png" --spec "$WORK/assets/extraction/well-spec.json" \
  --out "$WORK/well"
cp "$WORK/assets/donor-sheet/food.png" scripts/atlas/example.json "$WORK/"
python3 scripts/atlas/pack.py "$WORK/example.json" "$WORK/atlas" --max-page 168
```

The output contains `kit.json` plus one Pixi spritesheet JSON and PNG for each page. Copy the complete atlas directory into the game's served assets and `scripts/atlas/pixi.mjs` into its source tree. The packer sorts aliases and uses shelf placement, keeps source rectangles untrimmed and unrotated, and adds a one-pixel edge extrusion and a one-pixel transparent gutter on every side. It rejects oversized frames. Choose the page cap for the target device. Frames that share a draw sequence can be grouped by running separate manifests.

## Manifest

One `assets` list. Each entry has a unique `alias`, a PNG `path` relative to the manifest, `kind` and positive `pixelsPerUnit`. Aliases may be namespaced, e.g. `ui/buttons/primary` or `kit:close`. This density is source pixels per **logical layout unit**. It is independent of screen device pixel ratio. For example, a 148×160 export at density 4 displays at 37×40 layout units.

| Kind | Source | Sizing behavior |
| --- | --- | --- |
| `panel` | A guided `.9.png` or a clean PNG with `insets` | Both axes may stretch. |
| `band` | The same inputs as a panel | Width may stretch, height stays at native logical height. |
| `fixed` | Clean PNG | Both axes stay at native logical size. |

Insets always use source pixels in `[left, top, right, bottom]` order. Explicit guides on a clean PNG must leave a nonempty center. For a `.9.png`, the top/left marker runs determine the stretchable region, and the bottom/right runs supply optional `contentInsets` for placing children. The one-pixel guide frame is stripped before packing. Any explicit inset override must agree with the guide. A bottom/right content marker does not move the cap or create more renderable pixels. Fixed sprites have no guides. All page textures load at 1× resolution, including pages mixing densities.

## Consume the kit

Serve every JSON and PNG over HTTP as one revision. Give the whole output directory an immutable release name and point the client to that directory. Keep it available to old clients. If the host uses stable paths and caches by query, set `v` on the index URL to a public build revision that changes whenever the index, page definitions **or** pixels change. The adapter forwards only that revision to same-origin page JSON and PNG requests. Check an upgrade with old files cached. Matching sizes alone cannot detect a stale image whose dimensions stayed the same.

Resolve the index URL against the asset root your application actually serves. With an app and stage already initialized, the module below loads each page directly and returns a kit-local texture map. A second kit may use the same frame names independently.

```js
import { loadUiAtlas, makeUiSprite } from './pixi.mjs';

const index = new URL('./ui/kit.json', document.baseURI);
// For a stable URL, set the public build revision before loading.
// index.searchParams.set('v', buildRevision);
const kit = await loadUiAtlas(index);
const create = (alias, size) => makeUiSprite(kit.textures.get(alias), kit.assets[alias], size);

const panel = create('well', { width: 123, height: 52 });
const ribbon = create('ribbon', { width: 70 });
const food = create('food');
ribbon.y = 60;
food.y = 100;
app.stage.addChild(panel, ribbon, food);
```

The fixture panel has 18px side caps and 12px top/bottom caps at density 2. They occupy 9 and 6 logical units at **any valid target size**. The adapter passes source-pixel borders to Pixi's `NineSliceSprite`, builds the geometry at logical size × density, then scales the node by 1/density. Consequently, a panel's raw `.width` is in source-space geometry units and `getBounds()` reports the placed logical extent. Resize an existing panel via `panel.setSize(logicalWidth * density, logicalHeight * density)` and preserve its inverse-density scale and fixed-border minimum. Keep band height unchanged. A fixed sprite goes through `Sprite`. The adapter rejects a request that collapses the fixed borders. Place labels and content beside the sprite in a `Container` and divide any content insets by density once.

Remove/destroy display objects before calling `kit.destroy()` once. The loader checks decoded image sizes, frame membership, dimensions and missing aliases against the index. It owns the sheet textures and cleans them up on a partial load failure. For crisp pixel art or smooth painted art, set the sheet texture source's sampler mode according to the project's art direction. Store assets with different filtering requirements on different pages/kits. Sampling is shared by textures on the same page.

## Verify in the host game

Inspect both native size and an enlarged panel. Compare the caps, mark where the content starts, check atlas samples at page boundaries, then enter the actual dialog at a short viewport size and check its interactions. This adapter is suitable for a plain PixiJS browser app. A custom batcher should port this metadata and sizing contract into its own geometry and binding path.
