# Find the first exposed scalp patch

Use this once the silhouette reads well and the requested destination has a real export. The check compares **the nearest triangle of the head and the nearest triangle of the hair**. A lock behind the skin cannot cover the skin. An intentional opening has its own test, so filling the whole crown can fail even when no bare patch remains. The game’s `check.py` answers a separate question about visible undersides.

## Rehearse without assets

Run from this skill directory. The [example](../assets/scalp-review.json) uses two rectangular locks, a part down the middle and a small excluded ear region. The [script](../scripts/scalp_coverage.py), its [mesh reader](../scripts/hair_mesh.py) and tests use only standard Python.

```sh
python3 -B scripts/scalp_coverage.py assets/scalp-review.json --size 64
python3 -B scripts/test_hair_review.py
```

Look for `source: synthetic` in the JSON. Six rows pass. Each level checks 1,248 covered samples and 256 clear samples. The tests also remove one lock only in the far list (608 exposed samples), fill the middle part, move hair behind the head, exercise both export layouts and check a signed tip correction.

## Mark a real cut

1. Freeze the style ID, approved head, export revision, pose, frame, angles and resolution. Start with a copy of the example in private scratch. **Delete the whole `example` field.** Set `sex` and `frame` to the kit and [sheet](curves.md#coordinates-without-guesswork) used to draw the style. The NPC kit selection is your responsibility. The player reader also checks the manifest's head ID.
2. For each view write `turn` in degrees, e.g. 0 for front, 90 for the side and 180 for rear. Optional `pitch` looks down from above for positive degrees or up from below for negative degrees, around the sheet centre. Use fresh traces from that angle. A front polygon cannot serve as a crown polygon. Include a view exposing the underside and another above the part. Keep a fresh angle for final inspection.
3. Replace every sample polygon with your own simple polygon on the full 1024 grid. Start from the **approved design**. Trace just inside the edge of the protected region. All coordinates are logical sheet pixels with y down, independent of `--size`. Give every region a `name` and every tested region the actual plan `control` to inspect, e.g. `FRONT[2] last notch`. The tool reports the supplied control. It cannot recover lock names from a joined export.
4. Use `expect: "cover"` on the scalp under the fringe, crown or neck. The check clips this polygon to the projected head. Use `"open"` for a part, ear cutout or intentional negative space where hair should stay clear, even against the background. This overrides `"cover"`. Use `"ignore"` only for uncertain areas such as obscured ear rims. It overrides both. Every view needs a testable covered area. Empty tested regions are invalid.
5. Choose a sampling resolution before comparing. The default is 256 square. Increase it to 512 for narrow slits. Optional `allowPixels` is the number of bad samples allowed in that region at the **chosen** resolution, zero by default. Retain the same regions and tolerance when rerunning an edit. Keep the report beside the specific export revision.

## Read the actual export

From this skill directory, set `GAME` to the checkout, `REVIEW` to your private review JSON and `STYLE` to the exact exported ID. Run the applicable command. Follow the [queue policy](workflow.md#inputs) for long checks. These commands read existing local files without running a bake or starting a browser.

```sh
python3 -B scripts/scalp_coverage.py "$REVIEW" --game "$GAME" --player "$STYLE"
python3 -B scripts/scalp_coverage.py "$REVIEW" --game "$GAME" --npc "$STYLE"
```

- Both paths use the rest `Face` from `output/character-lab/npc/bodies/<sex>/hero.glb`, the kit head used for plan construction. The camera uses `frames.json` and the standing offset from `volume.py`. Check these conventions when porting.
- Player reads all three index lists in `hair/<ID>/hair.bin` under the same Lab output. The kit's `heads/kit-<sex>/place.json` restores head-relative positions to metres. NPC reads `npc/pieces/<ID>/piece.glb`, the first `Cloth` primitive and both distant lists. A player-density NPC study still uses `--npc`.
- Exit 0 means all marked regions met tolerance. Exit 1 means at least one miss. Exit 2 flags invalid input or missing data. Each row carries the view, LOD, control, tested and failed pixel counts and the bounding rectangle of all misses in sheet units, `box1024 = [left, top, right, bottom]`. Overlapping regions count independently. A rectangle can contain several scattered misses.
- If the near cut fails, inspect the supporting shell and roots. If only a reduced list fails, compare the corresponding border and held points in reduction. If a protected opening closes, check which adjacent edge drifted before growing more scalp. Rerun the same review after changing one control.
- This is two-sided, depth-tested geometry at rest. It cannot judge paint, culling, moving locks, body or collar contact, face sliders, spring behaviour, a final packed hero, or anything outside the marked pixels. Review the assembled wearer under the actual light and in motion. Preserve the existing [player and NPC budgets](paint.md) and destination checks.
