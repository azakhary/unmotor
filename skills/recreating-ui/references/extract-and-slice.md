# Extract approved pixels and bake stretchable surfaces

Use these tools when a generated icon sheet has real transparency, or when an approved preview contains a clean straight edge you can reuse. Start from a component inventory and record intended logical dimensions. If an existing atlas alias matches, use it directly. If the source has asymmetrical or embellished edges that must survive, select a different extraction or use the parametric surface kit.

Use the dependencies from [the offline setup](start.md). From this skill folder, prepare a fresh synthetic source set for the following commands.

```sh
WORK=$(mktemp -d)
python3 -B scripts/make_samples.py "$WORK/assets"
```
The scripts take an explicit source and create a **new** output directory. A failed run leaves no partial extraction there. Each successful run writes `metadata.json` with input hash, dimensions and the applied spec.

## Extract a transparent symbol sheet

```sh
python3 scripts/extract/extract.py sheet \
  --source "$WORK/assets/extraction/icons-sheet.png" \
  --spec "$WORK/assets/extraction/icons-spec.json" --out "$WORK/ui-icons-01"
```

Copy the [sheet template](../assets/extraction/icons-spec.json) from `$WORK/assets/extraction/icons-spec.json` and change the dimensions, cell IDs and gutters to fit your source. Inspect the original sheet and place boundaries down the actual gaps between symbols. A nominal grid often cuts through the tips of a generated icon. `columnStops` and `rowStops` are strictly increasing fractions from 0 to 1. List cells row-major with a unique filename stem for each glyph and `null` for unused cells.

- `canvas` is the square PNG size in output pixels. `fit` limits the longest edge of the padded crop. Aspect ratio and alpha holes are retained. Restore the actual runtime-size relationship in the atlas/widget. A 144px source icon can display at 14px.
- The default `boundsAlpha` of 64 finds the visible symbol. `clearBelow` of 32 removes low-alpha grit. `cropPadding` and required `edgeMargin` both default to 2 source pixels. Tight cells and fake opaque backgrounds fail. Inspect holes, dust, outlines, disconnected fragments and identity at target resolution in light and dark contexts. If a candidate is ambiguous, change the boundaries or regenerate a cleaner sheet before resizing.
- To preserve a previously approved replacement, add `"overrides": {"abc": "accepted/abc.png"}`. Relative paths resolve beside the spec. A replacement must be a transparent PNG already at the final canvas size. It is copied byte-for-byte and takes precedence over that sheet cell.
- The manifest reports pixel crop boxes as `[left,top,right,bottom]` with exclusive right/bottom. The fixture has two synthetic symbols placed in an intentionally uneven two-cell sheet.

## Extract a patch from a clean cap

```sh
python3 scripts/extract/extract.py cap \
  --source "$WORK/assets/extraction/well-crop.png" \
  --spec "$WORK/assets/extraction/well-spec.json" --out "$WORK/ui-well-01"
```

Copy the [cap template](../assets/extraction/well-spec.json) from `$WORK/assets/extraction/well-spec.json`. Measure `rect` as `[x,y,width,height]` in the original preview’s pixel coordinates. Choose `side` (`left` or `right`) and `cap`, the width of the text-free outside edge. The next inward column must also be clean along the *entire* height. The tool mirrors the cap, preserves one center column and writes `surface.9.png` plus its marker-free `texture.png`. Labels, bars, icons and content in the discarded center remain separate runtime elements.

Specify `fixedInsets` as `[left,top,right,bottom]` **of the newly assembled inner texture**, in source pixels. Usually left/right both equal `cap`. Top/bottom should protect the header, bevel, shadow and other fixed detail. Optionally add independent `contentInsets` for a layout that consumes padding metadata. `matteTolerance` optionally clears only background pixels reachable from the four corners, using a maximum per-channel difference from each seed. Omit it for a source with correct alpha or a full-bleed rectangle. Inspect the matte for erased interiors that connect to similarly colored background pixels. Dashes, decorative frames and nonrepeatable shading may belong in a fixed-aspect PNG instead.

Use the supplied synthetic well for the cap test. A cap of 18 px gives a 37×66 inner texture. Fixed insets of 18/12/18/12 leave a single horizontal stretch column and protect the vertical bevels. Preserve the source-pixel-to-logical-unit scale when building the final widget.

## Validate and strip guides

```sh
python3 scripts/extract/extract.py strip \
  --source "$WORK/ui-well-01/surface.9.png" --out "$WORK/ui-well-stripped-01"
```

Use the bordered PNG with a packer that reads LibGDX-style guides. Otherwise pack the emitted **marker-free** PNG and supply `fixedInsets` from the metadata to the retained nine-slice. Never leave the one-pixel marker in the visible texture. The parser requires transparent corners, a single contiguous opaque black run on each top and left edge, and only clear or opaque black pixels on all guide edges. Bottom/right content-padding runs are optional. An unspecified padding axis inherits its stretch run when the other axis has an explicit padding run. Inspect at minimum and maximum control widths and vary height where a header must stay fixed.

## Check before import

Round-trip the stripped pixels against the clean texture. Confirm the guide metadata describes the same cut bounds. Resampling kernels can vary across tools, so compare alpha silhouettes, exclusive crop coordinates and actual target sizes as well as file hashes. Reject opaque backgrounds masquerading as transparency, edge-crossing silhouettes, opaque guide corners and a batch that lost an accepted override.
