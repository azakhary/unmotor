# Trace one surface through an intentional drawing

[Choose a construction](#choose-a-construction) · [Coordinates without guesswork](#coordinates-without-guesswork) · [Build the envelope](#build-the-envelope) · [Write the shell](#write-the-shell) · [Tune the shape as continuous controls](#tune-the-shape-as-continuous-controls) · [Solve special regions](#solve-special-regions) · [Last unpainted pass](#last-unpainted-pass)

Use `tools/characters/hair/plans/` as a library of topology choices. Copy structure and units. Measure every new coordinate from the target head and matched sheet. The reference is the authority on part location, ear coverage and shape. Repair contradictory projections before building.

## Choose a construction

| Read in the drawing | Starting plan | What to borrow |
| --- | --- | --- |
| Center part, curved bangs, clear ears | `man_curtains.py` | Match crown height, front through three-quarter into profile, closed nape, scalp and sideburns |
| Off-center part, one swept mass | `man_side_part.py` | Shared off-axis seam, a returning fan of borders, continuous rise and a seam underlay where needed |
| Free forehead and swept volume | `man_swept_mane.py` | Skin roots, smooth tufts, lifted outer layer, sideburn on skin |
| Jaw-length bob | `plain_bob.py` | Treat the lower outline as a rhythm of unequal lengths. Check cheek-to-ear gaps from both oblique views |
| Thick fringe with tied sections | `loose_pigtails.py` | A tied back shell and a front shell over it, heavy tails with only a few distinct accents |
| High pony, bun or long loose waves | `high_ponytail.py`, `side_bun.py`, `long_waves.py` | Keep the coherent crown separate from the airborne paths. Establish thickness and shoulder clearance in profile |
| Three-strand plait | `side_braid.py` and `plaits.py` | A single lobed volume with the same pattern controlling geometry, paint and occlusion |
| Bundles on a shaved base | `man_tied_dreads.py` | Dark underlayer, high rounded ribs along the head, near-circular loose ends and one central tie |

Sketch a graph first. Name each surface, where it starts and ends, whether it mirrors, what covers it and which edges can show. Put the lower components before their covering shells, and a receiving hair mass before every `lock`. A shape that splits only at its tips belongs to **one** shell. A sweep lying physically above another needs two surfaces. Use `over` only on a shell, whose class implements `cover`. Floating hair needs its own measured path.

## Coordinates without guesswork

`frames.json` specifies an almost orthographic square per view. Each quadrant of a generated 4096-square drawing is 2048 actual pixels. Divide quadrant coordinates by two to get logical coordinates. In general multiply quadrant-local coordinates by `1024 / quadrantWidth`. On the numbered grid read the labels directly even after cropping. Positive y runs down in the sheet and up in world space.

| FRAME | Width in metres | View center below bare crown | Millimetres per logical pixel |
| --- | ---: | ---: | ---: |
| head | .36 | .103 | .35156 |
| bust | .56 | .200 | .54688 |
| long | .90 | .370 | .87891 |

The top of the bare kit head is 1.793 m for `man` and 1.690 m for `woman`. In `volume.about`, the pictures include a forward standing offset of .0186 m and .0002 m respectively. The script handles this once. For diagnosis, a point `(frontX, rightProfileX, y)` in `'FS'` gives

```text
X = (frontX / 1024 - .5) * width
Y = top - centerDrop + (.5 - y / 1024) * width
Z = (rightProfileX / 1024 - .5) * width - forwardOffset
```

For `'BS'` replace frontX by `1024 - backX`. In an even piece the helper folds X to `-abs(X)` before mirroring. Example — in a man's head frame, `('FS', [(347, 797, 495)])` describes a point near `(-.0580, 1.6960, .0816)` m before surface offsets. At the same height, swapping 797 for 735 loses about 22 mm of depth. That much error can turn a nape tip inward despite a perfect front trace. View 90 is always the wearer's right profile. An x read from view -90 has to be reflected before using it as the 90 coordinate.

- Even sheet in reading order — 0 front, 45 three-quarter, 90 right, 180 back. Tell the wearer's **right** side only. Read the **left half of the back picture** too, as `shell.seen` mirrors that projection for even pieces. Use `even=False` on a single central tie or off-axis accent.
- Uneven sheet — 0, 90, -90, 180. Set `UNEVEN=True`. Trace both halves, preserving physical sides in the rear projection. For an off-center part, mark the same end of the seam in every view. A part above the wearer's right brow appears on the viewer's left from the front.
- In a single view `Volume.seen` projects onto the nearest visible hair form or bare skull without the ears. At a silhouette a one-pixel change can cause a large depth jump. Switch to a view facing the surface. For an airborne path use paired coordinates, chosen at the same anatomical landmark and height. Derive the missing point by following the curve in both views. Equal y alone is insufficient if two locks cross.

## Build the envelope

1. In `OUTLINES` store `{turn: (leftPoints, rightPoints)}`. Each side is a top-to-bottom sequence of `(x,y)`. Supply front and profile. Add a reliable 45 view to constrain diagonal width. For a symmetric front, reflect x via `1024 - x`. For asymmetric sheets resist averaging both sides. Check which front and rear measurements actually describe the same axis.
2. Trace the smooth parent mass. Excise wisps, protruding curls, knot and ponytails from this measurement. Interpolate across small gaps between locks. Carry it just below the lowest on-head tips. Put samples at the peak, maximum width, change of slope, temples, ear starts, cheeks, nape and the lower turn. Too many points on painted noise produce real bumps.
3. Reconcile top y across all views and give each pair of outlines a common top point. The top x may differ by projection. `man_curtains.py` remaps only the top range smoothly into the common height and retains all landmarks below. If the peak appears split, inspect both the top mapping and the part depth.
4. `volume.Volume` interpolates reach against square-root height near the crown, fits a smoothed support curve to each slice and reconstructs 96 angular samples by 80 rows. Opposite-view reach on the same axis is averaged. Inconsistent measurements produce distorted slices. `space.Round` stores a radial surface above and along a vertical core, using spherical directions above and horizontal radius with independent depth below. A loop folding back through this form needs a separate path, as a single radial surface cannot express it.

## Write the shell

`PIECES` maps stable piece names to dictionaries. `kind='shell'` has ordered `borders`, each `(root, view, points, *known)`. Order around the head, keeping neighbours adjacent. Give each border its turn at the crown, main bend and end at the notch where two locks separate. Avoid repeated coincident points. If it rotates across views use `(root, None, [(0, frontPoints), (90, sidePoints)])`. Extra positional `known` pairs are rear-view points and triples are BS. Prefer explicit segments on mixed paths.

| Root type | Construction |
| --- | --- |
| Number | Angle in degrees along the central arc from front 0 through top 90 to rear 180. The root is added before the first traced point. Progress smoothly, reserving more width for larger locks. |
| `('at', fraction)` | Position along `seam=[(view,point), ...]` in the range 0–1. Trace front to rear, then allow fractions to come back down the other side of the fan. Use compatible `parting` code for tuple roots. Keep the first part of both sides coincident along the seam. |
| `None` | The first measured point itself is placed at the skin plus `from` in millimetres, default .5. Useful at a forehead, nape or whorl. Enter the reserved Python key via `**{'from': 1.2}` inside a dict call. |

For N borders supply N−1 entries in `tips`, or leave out all tips when the hair disappears into a tie. Each entry is `(view, firstEdgePoints, secondEdgePoints, sharedTip)`. The start of each edge is already the last point of its corresponding border. **Both** edge lists run down from the notch toward the point. The list order is the border order even where a rear projection reverses it.

An anatomical example from the curtain fringe — two adjacent borders end around front (403,450) and (386,448). Each edge continues down through (404,490) and (393,492) respectively, converging at (413,527). The first edge establishes the bend, the second exits beside it. On a long hook add control near the first tangent, the widest part of the bend and the return. Maintain decreasing width toward the point, including depth. A late lateral jump at the last vertex makes a spike. Give a wide region two or three unequal tips by introducing additional shared borders.

`shell.py` uses a natural cubic spline for direction along each border, shape-preserving PCHIP for radial offsets and cross-lock interpolation, then a gentle parabola across each lock. `sheets.after` borrows the preceding border point to carry its tangent into each tip. `sheets.joined` shares the final row of the parent with the first row of the tip, collapses the last tip row to one point and holds notches and tips for reduction. The construction coordinates `w` run across the shell from 0 to 1 and down from 0 to .7 at the notch and 1 at the tip. Those values differ from final atlas UV and from the lift parameter.

## Tune the shape as continuous controls

These are Python authoring controls. They require regenerating geometry. They do not create new user-facing sliders.

| Control | Meaning and tuning order |
| --- | --- |
| `parting(f)` and `part` | Upper bounds on root height. The radius is limited by both skin plus `parting` (default 4 mm) and form minus `part` (default 7.5 mm). Raising `parting` alone can do nothing if the second bound is active. For a sunken central valley, reduce `part` and inspect volume. For a raised ridge lower the active bound. |
| `lift(a,t)` | Millimetres relative to the form. `a` is the fractional **border index**, so 2.5 is the middle of the third lock. `t` runs 0 root, 1 notch, 2 tip. Blend across adjacent indices and along length. Root blending over the first .13 suppresses abrupt displacement. A broad change to every curve usually belongs to `OUTLINES`. |
| `high` | Roundness above adjoining borders, default 1.6 mm. Try submillimetre for compressed underhair and 2–3.5 mm for a full sweep. Excess creates channels that light like corrugated strips. Inspect under grazing light. |
| `middle=(first,last)` | Pin these outer edges to X=0 to join a mirror. Set only when the edge really lies on the center plane. A mirrored half of a central tip must meet there too. |
| `open=(first,last)` | Exposed outer borders receive line and free-edge treatment. A hidden or center join exposed in error becomes a dark zipper. |
| `over='lower'` or a list | Makes an upper shell clear the named lower surfaces. `on_top` samples nearby vertices, allows about 1.6 mm where overlapping, fades near the edge. If the lower piece lies far outside the upper one, correct the curves first. |
| `teeth=(count,reach[,direction])` | Smooth tufts against growth for skin roots. Count per interval. Try one or two, 8–14 mm according to the reference, optional -1 for reversed arc. In the current tool, an accelerating sweep alternates reach and returns sharply to the next root. A dense uniform saw edge means too many tufts or too little room. |
| `ROOM` | Body clearance in **metres**, default .016 below shoulder transition. The touch sample excludes ear-rim vertices and averages compatible normals over a neighbourhood. Do not change the whole fit to fix a misread sideburn. |
| `near` vs `finer` | Relative geometry allocation versus relative atlas density. See [paint and reduction](paint.md) before increasing either. |

For a measured 3 mm correction on the center of lock 2 only near its notch, a smooth example term to **add** to the existing lift is `3 * exp(-((a - 2.5) / .85)**2 - ((t - 1) / .45)**2)` using `math.exp`. Check neighbouring locks. If a lift must be exaggerated to move anything, inspect skin and cover clamps. For a parameterized family, keep the approved trace as zero, vary one term at a time, and record a safe interval from the first crossing, exposed seam or loss of clearance at either extreme. Never infer that the whole family passes from the middle value.

## Solve special regions

**Fringe and temple.** Keep the fringe and adjacent temple locks on a single sheet when continuous. Put a notch where they separate around the ear. Where the forehead remains visible below a lifted fringe, add `kind='scalp'` with `edge=[(degreesFromFaceCenter, sheetY), ...]` in increasing angle. `up` spans degrees back into the hair, default 24. `strands` holds entries `((angle, down), (angle, down), width)`. This darker skin-following base should appear only in the intended opening. Check from below. A bare wedge beside the nape instead calls for closing the fan or extending the lower shell.

**Sideburn or flyaway.** A `lock` takes one numeric `view`, `back` and `front` edges, a separate common `tip`, `lift=((r,m,t),(r,m,t))` and `high=(r,m,t)` in mm. Use `on='skin'` for a sideburn. Optional `root` is a pair of angles, `behind` is depth in **metres** for a departing tip. For a loose curl with important depth use a tail instead. Keep secondary wisps aligned to the local flow and reserve about three to five conspicuous accents for the whole style.

**Ponytail, loose waves, bun.** Write `kind='tail'` with `way=('FS', triples)`, `('BS', triples)` or an ordered list of view segments. `('at', xyzPoints)` accepts world coordinates in metres when truly known. The tool resamples by arc length. `wide` is a sequence of **radii in millimetres sampled uniformly along the way**, independent of the count and spacing of guide points. Use `flat` as a depth/width ratio or sequence, default .7. Pick `face` as an outward vector away from the tangent if the frame rolls. Follow the actual path around the shoulder. Shell contact corrections do not automatically lift a tail. Inspect its outer radius against collar and back.

- `locks` divides the tube. `shares` gives relative angular widths, `seam` rotates the split in degrees, `twist` accumulates degrees, `wave=(amplitudeMM, cycles, startFraction)` modulates the path. Use a traced S before introducing oscillations.
- One `tips` tuple per lock gives `(notchFraction, endFraction, sideMM, outwardMM)`. Each tip is between the current notch and the next. Check the wrap at the last lock. Beyond 1, the end continues along the terminal tangent. With no tips the end narrows unless `blunt=True`. Use that for a tie with `dark` as a brightness multiplier. The tie must overlap both pieces throughout motion.
- For pigtails start from one strong mass on each side. Attach shorter branches along the parent and taper with measured radii. For round dreadlocks use a near-circular section and sufficient vertices on the round shoulders. One raised ridge makes a folded ribbon. Coils need a smooth world-space path and changing thickness. Inspect behind the knot where strands could emerge disconnected.

**Braid.** Use `kind='braid'` with the tail path and profile, `links` per side, `long` for the downward reach in units of one link and `relief` as a fraction of width. Defaults are 7, .95, .5 with `flat=.8`. Set `face` to keep the pattern facing the viewer as the plait lies across the chest. `braid.py` makes a closed lobed body. Alternating leaves cross the middle and the outer edges stay almost level around each bulge to preserve lobes in front view. The same boundaries determine the grooves and shade. Tail `tips`, `locks` and `twist` are dropped in this construction. Add a separate tie and terminal tuft. If the braid reads as painted chevrons, check the unpainted silhouette and the depth ratio before adding ink.

## Last unpainted pass

Hide accents mentally. Read one clean outer arc, an identifiable part, a deliberate alternation of wide and narrow groups and the correct negative spaces. Look across the ear and under the tie at intermediate angles. When a defect appears only after simplification go to [paint and reduction](paint.md). For motion-only failures continue to [movement](motion.md).
