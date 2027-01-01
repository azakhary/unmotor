# Construction, import and deformation

[Player budgets](#player-budgets) · [Draft one cut](#draft-one-cut-on-its-wearer) · [Shape the garment](#shape-the-garment) · [Import contract](#import-contract) · [Distinct controls for distinct faults](#distinct-controls-for-distinct-faults) · [Find where a deformation fails](#find-where-a-deformation-fails)

All tool names in this note live in `tools/characters/clothes/` unless qualified. See [the workflow](workflow.md) for prerequisites and commands. Use the source conventions below to make a piece editable and rebakeable.

## Player budgets

Start near these source counts, including hems and rigid attachments. Read `characters/standard.ts` and `characters/editor/bake.ts` for current export targets. Use [the lighter NPC budgets](npc.md#spend-triangles-at-the-visible-boundaries) for a crowd.

| Piece | Approximate triangles |
| --- | ---: |
| Top, jacket or long trousers | 4,500 |
| Pleated skirt | 3,000 |
| Two shoes together | 5,000 |
| Pair of socks, tights, band top or cap | 1,500 |
| Strap or small accessory | 800 |

A separate player garment targets at most 6,000 triangles. Simplification can cost the fold of a cuff or the lining of a hood. Inspect the output, including middle and far levels. Small parts have retention floors of 900 and 250, subject to the available triangles. Check the dressed character against 33,000 near triangles. A fused outfit has separate allowances of 8,000 for clothes and 4,000 for fine pieces. The player bake selects 512 square per garment group up to .2 m² of cloth and 1024 above that. The [game pack](workflow.md#6-integrate-only-to-the-agreed-boundary) reduces these again. Thin details should still read at delivery size.

Compare the approved dense wearer and the bake at the same angle and animation frame, close up and at walking distance. Repair gaps, missing paint and broken bends at the first failing export step. Keep `characters/standard.ts` as the common budget. A close-up of one rib is insufficient reason to enlarge every map.

For a cost comparison, use `characters/game/weigh.ts` and `compare.ts` on that dressed player. The point comparison excludes head and lashes. Player draws exclude shadows, while the NPC lab includes them. Inspect `outfit.ts` and `sheet.ts` for each panel's share of the atlas. Count unique textures with mip levels. Separate colour, light, relief, geometry and movement bytes when explaining downloads. Check actual transfer size and decode cost. Label estimates and keep unmeasured reference values unknown. For frozen lashes or an open-eye crease surviving a blink, follow [face bake diagnostics](../../sculpting-faces/SKILL.md).

## Draft one cut on its wearer

Keep the approved wearer, layers, rest pose, lights and cameras fixed. Choose three identifying edges before touching the mesh. For example, the front locates the cuff against the wrist, the side gives its depth and the back fixes the rear hem. Mark unseen edges as inferred. Name one protected feature such as the air between upper arm and torso. Keep the last accepted draft.

| Observation | Change once | Preserve and inspect |
|---|---|---|
| Cuff sits 8 mm too high along the forearm | Add .008 m to `Style.sleeve`. Regenerate the sleeve rings, its cuff and any tape from the new opening. | Wrist diameter, elbow fullness and cuff binding with arm lifted. |
| Rear band cuts into the layer below | Check the section at that depth. Move its seam and edge together in `Pattern` if both are misplaced. | Front length, layer clearance and bend over the hips. |
| Buckle floats after widening a coat | Place the belt on the finished coat, then sample the buckle seat on the belt. See [Watch uniform](field-guide.md#watch-uniform). | The strap should follow changes in girth without moving an independent world-space buckle. Check the loaded pose. |

Record each change with the wearer and layer revisions, view, units, observed or inferred target, candidate minus target with a stated sign, controlling parameter, dependents and protected gap. A pixel offset in an uncalibrated image cannot set a distance in metres. If a visible miss shrinks but the other view or the pose gets worse, keep the prior draft and inspect the nearer seam or weight. An entire outline can stay unchanged when a cuff detaches.

### Worked sweatshirt draft

Use [draft_sweatshirt.py](../scripts/draft_sweatshirt.py) with the trusted Rivetland checkout's `tools/characters/clothes/sweatshirts.py`, its standard `Body()`, [Python dependencies and queue](workflow.md#2-preflight-only-what-the-chosen-route-needs). It needs the selected pattern's three measured JPGs and their registered PNG cutouts in `views/` and `side/` under `output/character-lab/clothes/sculpts/PATTERN_PICTURES`. Unset `FRAME`. It never requests new images. Keep drafts private outside both repositories.

From the **skill pack root**, set `GAME` to the game root. This example compares the original cropped sweatshirt to one with the sleeve extended 8 mm. Each run creates one new child in the same private study folder.

```sh
study=$(mktemp -d)
draft="$PWD/fitting-garments/scripts/draft_sweatshirt.py"
"$GAME/tools/characters/queue.py" heavy python3.12 -B "$draft" \
  --game "$GAME" --scratch "$study/a" --style crop-sweatshirt-two --layer plain-briefs
"$GAME/tools/characters/queue.py" heavy python3.12 -B "$draft" \
  --game "$GAME" --scratch "$study/b" --style crop-sweatshirt-two --layer plain-briefs \
  --sleeve .008 --previous "$study/a"
```

- Pass one style ID. Repeat `--layer ID` inside out for each compatible bound layer below 2.5 with an existing `garment.json` and `garment.bin`. There are no automatic layers here. Use `--skin-only` only to diagnose contact. The script rejects rigid attachments and other body bases. Select compatible slots just as in the editor.
- `--length`, `--width`, `--sleeve`, `--full`, `--depth`, `--neck` and `--hem` replace values in the chosen style. Start from its current values. See the [ranges below](#a-measured-top-jacket-or-trousers). The command creates its scratch directory and keeps compiler caches there. It refuses an existing destination. `--previous` requires matching pattern, wearer, layers, masks and code.
- `wearer.png` shows the standard body, selected layers and top at 0°, 40°, 90° and 180°. The fifth cell uses a wider camera and a left arm raised 96° from rest. This is a geometric stress preview using the body's arm weights, the existing layer bindings and a provisional surface binding of the new sleeve. It omits live relaxation, body hiding, paint, cloth motion and editor layer corrections. Treat visible pinches as directions for the first real pose check.
- `pattern.png` compares visible cloth with the measured pattern silhouettes in the original front, left and back cameras. Dark blue marks overlap, red missing coverage and bright blue excess. Intentional style changes also appear. For an altered style, judge those against the requested design. With `--previous`, open `compare-wearer.png` and `compare-pattern.png` for matched pairs.
- `draft.json` records the source hashes, controls, triangle count before hems, centre hem displacement in original mask pixels (positive down), cuff diameter and distance past the wrist in mm (positive toward the hand). Support measurements project onto nearby surface normals. Negative offsets flag likely crossings. Distant or poorly aligned correspondences are unknown. These samples can miss intersections between vertices or misread folds and thin layers. Inspect the mesh and the posed result. `net.npz` stores shared vertices, faces, sleeve grids, collar, trunk and the provisional left-arm weights in private scratch.
- The script builds a fresh 8 mm smooth shell with two outline passes and runs the family's `reshaped`, `lay` and `shaped` steps. It skips the dense cache, fold solver, texture bake and importer. Running the normal family CLI with `plain` or `to=` can still reuse folds and write catalogue outputs. Use the scratch tool for this step.
- To finish, take the printed `Style(...)` row into the family under the intended ID and preserve its `PATTERNS` entry. The same values are in `draft.json`. Run the [regular family route](workflow.md#4-author-import-and-inspect) for that single ID only when the output is wanted. Expect the fitted dense shape to change the result. Check the same landmarks, an independent pose, actual layers, motion, material and export budgets again. The scratch mesh is provisional.

### Attach trim to a cut

Use [on_cut.py](../scripts/on_cut.py) in the maker's Python process with NumPy and the game's `cloth.Net`. Put the skill's `scripts` directory on the import path. Call after `shaped` and after each edit to the parent surface. For example, wrap a 6 mm strap and seat a small stud on the left cuff.

```python
import numpy as np
from on_cut import on_cut
from wrap import ribbon, bead

u = np.arange(48) / 48
path = np.column_stack([u, np.full_like(u, .5)])
line, out = on_cut(net, 'cuff_l', path, lift_mm=1.2)
strap = ribbon(line, out, wide=.006, thick=.002, closed=True)
centre, axis = on_cut(net, 'cuff_l', [[.25, .5]], lift_mm=2.5)
stud = bead(centre[0], .003, way=axis[0])
```

Each pair gives the column and row fraction within one uniquely named, outward-wound grid cut. For a wrapped cuff, columns 0 and 1 meet. Row 0 meets the sleeve and row 1 is the free rim. The helper follows the actual triangle diagonal and offsets in mm along the smoothed normal. It returns positions in metres and unit directions. Confirm the chosen side in a fixed view, especially after reordering a grid. Keep the fractions with the recipe. For trim that must follow the seam exactly, share its rim indices instead.

The example returns two draft parts in memory. Add the accepted parts to the normal family export, include them in the budget and bind them with the garment. Verify clearance, removal and re-wear, then bend the wrist. Sampling follows edits to the shape, while the exported binding governs motion.

## Shape the garment

### Close cloth

Start from a restricted `Body.surface` and draw boundary rings where the design ends. In `briefs.py` and `linen_base.py` the waist and leg openings are held while intervening rows settle against the skin. Use `wrap.py` to shoot rays or follow a ring and `sew.py` for the nearest triangle and barycentric coordinates. For gloves isolate each finger. For a neck or thigh band pull a path taut over the section, avoiding attachment to neighbouring anatomy. See `straps.py` for `Around` and `path`. A thin loop should normally stay near `loose=0`, at most about .12 in this setup, as a broad average of joint weights can shrink it through the limb.

Derive the center from the wearer. The reference female base has a between-leg axis around x=+.008 m. A guessed zero axis produced uneven panels. Check both sides even after mirroring. For close base wear, leave real clearance and give coverage a geometric margin. Route the edge through the correct anatomical opening. Keep thread geometry and deep lip polygons away from the region between thighs.

### A measured top, jacket or trousers

1. Split reference measurements (`Pattern`) from style choices (`Style`). `sweatshirts.py` is the current family example. `blank` constructs an unfurled shape, `fit_outline` fits it, `folded` extracts the relief, `reshaped` applies variants, `lay` and `shaped` produce the light garment, then `bake` projects the high-frequency detail to maps. Move a band with the cloth it joins.
2. For loose cloth get a section at each important height. Read side depth alongside frontal half-width. `surface_nets` extracts the dense shell. `cloth.Arm` follows shoulder, elbow and wrist for long sleeves. A short sleeve needs its own endpoint, as in `tunic.py`. Read the lower edge of the hem and its seam against depth so that front and rear can end at different heights. Read cuffs and bands before folds. Preserve the air gap between trunk and arm.
3. Work on the smooth form until silhouette errors are small. Apply clearance as a smooth field over the region that fails instead of spikes at single vertices. Check the same body in a loaded pose early. Where body folds close, the garment should bridge them. A groove in the armpit or crotch becomes a crushed pleat on bending.
4. `match.read_folds` estimates the lighting already explained by the smooth form. It measures residual variation inside the common valid mask, rejects boundaries and occlusion jumps and solves wide shapes first. Read a second time on the changed form for the residual. Use `free(P,arm)` to exclude bands, prints and other false folds, `broad(P,arm)` to restrict areas to the largest folds. A higher `calm` rejects weaker variation. Run `folded` with `arms={}` and `armpit=None` for shapes without sleeves when applicable.
5. A cord over trousers can occlude a real fold. Continue the neighbouring height and slope across the hidden region as in `trousers.py`, then replace the cord. A flat patch under a round string makes the string look pasted on. Keep painted shadow narrow. Broad drape belongs in shape and normals. Several painted creases radiating equally from one point produce a conspicuous dark star. Use an unequal pair of low-contrast creases and inspect from the side.
6. Cache the dense solution once per pattern. `cloth.folded` tests a cached key, start shape dimensions and maximum displacement under .0003 m. A change to fold-reading code can leave an apparently compatible stale cache. Recompute the affected study after preserving its previous state. In `sweatshirts.py`, `fresh` bypasses the outer shape cache. Inspect the separate `folded.npz` cache too. Isolate both caches when changing the masks, calibration, body or solver. Do not rerun external art jobs for a net-only change.
7. On the final net follow shoulder and cuff turns and put edges on the crests and valleys of silhouette folds. Keep large flat regions economical. At the shoulder place more rows where the panel bends, maintain equal counts at seams and leave the underside taut. Plan an alternate-loop reduction. A rectangular patch with r by c **cells** costs 2rc triangles before hems. Keep stitches, shallow grooves and rib spacing in the maps. Add loops where an open collar, hood, rolled cuff or real pocket flap changes the contour.
8. Choose a named cloth from `characters/clothes/cloths.ts` for stiffness and density as well as look. `grams` gives mass per square metre and `bend` is relative to cotton. Use `look` overrides only when the construction changes that behaviour, such as padding. See [material channels](materials.md).

**Proven ranges for one sweatshirt family** in metres unless stated. Re-measure when changing the underlying pattern.

| Setting | Cropped or short | Long or other |
| --- | --- | --- |
| Length delta | −.02 to +.03 | −.16 to +.10 |
| Width added per side | −.01 to +.04 | same |
| Sleeve length delta | −.14 to +.02 | same |
| Sleeve fullness, relative | −.20 to +.35 | same |
| Neckline depth delta | round 0 to +.035 | V −.045 to +.03 |

Check corner combinations. A lengthened top with a plain hem crosses a different region of the thighs than a cropped ribbed version. Increase field rows if a single tall band cuts across moving legs. Test a change of structure and a change of trim separately before combining them.

### Lower body and feet

Use two disjoint legs below the fork. `everyday.apart` illustrates a small gap of about 4 mm. Restrict each leg's surface as below. If trousers enter a boot, design the shaft opening, leg gathering height and boot overlap together. For wide trousers or a skirt, resolve the waistband before flare. Preserve enough panels to sit without long triangles bridging the thighs. A pleat should read as two controlled planes. Belts require a flat seat several centimetres above and below the waist.

For knife pleats use `skirts.py`. Each repeating panel needs a tucked edge, a middle and a crease. Keep the waistband held, let the lower widths open with the flare, and check the pleats edge-on in a long stride. The family's `swinging` step replaces the imported net with knots down the panel centres so bends fall between panels. Run the whole family entry point for the chosen ID. Reimporting `source.json` alone loses that step.

Build shoes on a last following the actual toe box, instep, ankle and heel, with separate sole outline rings. Put a row at the heel corner and turn the shaft's upper edge back inward. Place a rigid heel and rear sole on the corresponding `foot_l` or `foot_r` and the bending front on the ball joint. For a raised shoe model in the raised pose, then carry geometry to rest using the inverse of the rig's heel transform. A reference construction uses `asin(heel / .166)` for the foot's positive rotation around X and an opposing ball rotation. Confirm the actual joint centers and rig dimensions. `heel` changes foot pitch, `sole` lifts the wearer. Do not apply the lift twice. Test both toe-off and a fully planted foot. See `man_boots.py`, `boot_parts.py`, `sneakers.py` and `characters/clothes/shoes.ts`.

Sweep from flat to raised and back through intermediate heights. Watch the knee angle, calf, Achilles tendon and ball contact for a sudden jump. Compare the same step with bare feet, hosiery and shoes. The editor's `Shoes.update` restores the bare pose before applying the shoe. The player uses `characters/game/feet.ts`, including the pressure shapes from `characters/muscle/press.ts`. Check the loaded foot and the lifted one before changing the last. Route persistent anatomy errors to [body shaping](../../shaping-bodies/SKILL.md).

### Tights and stockings

Compare the same pose in black, grey and white, with shoes off, then on. Check profile and sole at plant and toe-off. White can conceal the same faulty shape. Compare an opaque sock separately, since it uses its own mesh in `socks.py`.

1. In the editor `tights.py` supplies `stocking` data and a small modelled top edge. The skin draws the knit in `characters/skin.ts`. If each toe looks individually sleeved, inspect the closed toe in `characters/clothes/toes.ts`. It should bridge the gaps between posed toes while dipping a little between tips. A single envelope around the full ball of the foot makes a blunt dome. Preserve each toe's support and the flat sole. End a rear stocking seam before the tip.
2. In the player bake `characters/editor/bake/sheer.ts` builds a translucent leg and translucent toe over a separate solid skin surface where the original toes have been hidden. A dark rigid-looking cap in the bake points to opacity or missing edge darkening. For a pale line across the foot check `OVERLAP` and the opacity blend in `paint.ts`, depth of the tucked skin in `bake.ts`, and whether `hangOn` transfers the neighbouring skin weights. Inspect the reduced mesh while bending.
3. After a shared toe change rebake all affected stocking IDs. Check the exported `sheer` data and both dyes in the baked viewer. If a patch by the laces remains when the tights come off, inspect the shoe. Opaque NPC leggings have their own coverage rule.

### Hats, gloves and hand props

- In `caps.py`, fit the band around the intended hair with `HOLD` and check resting hair points with `through`. For the straw hat use `Head.under`. The hat is rigid on `head`. Inspect the brim from below and the back of the crown in motion. A lock can cross the band halfway along an edge even if its ends are clear. Check `beneath` in `characters/game/layers.ts` before enlarging the cap. For a hard shell see `headwear.py` and its `hard-hat` row. Test each intended body and make a player bake for an equippable hat.
- `gloves.py` follows the hand surface and each finger, with a flared cuff on the forearm. Its reduction helper calls a local Blender binary. Inspect that dependency before choosing it for a tool-restricted job. Check a fist around the actual handle and a straight wrist. For a rigid held prop use the hand joint and inspect `grip.json` with `characters/game/hand.ts`. Closing fingers on a prop and moving a hanging arm clear of a skirt have separate owners.

## Import contract

Write one folder per ID under `output/character-lab/clothes/`. Use `sew.write_mesh(path, parts)` to store per-part arrays in `mesh.npz`. The working coordinate system is metres, +Y up, +Z forward and +X toward the wearer's left. Each part begins as one outward-wound sheet. Use a folded edge or deliberate lining only where the thickness can be seen.

| Array | Shape | Contract |
| --- | --- | --- |
| `position`, `index` | n×3 positions, m×3 local triangle indices | No nonfinite values, out-of-range indices, doubled faces or zero-width spans. Check winding after mirroring. |
| `uv`, `uv1` | each n×2 | First in metres along fabric for repeating weave. Second normalized 0–1 for painted maps. V upward. |
| `loose`, `shade`, `fade` | n each | 0 held to 1 free, 0 deep to 1 open, 0 invisible to 1 solid. The importer can calculate hollows when shade is absent. |
| `normal`, `colour` | n×3 | Optional authored rest normal, such as the roll beneath fur, and dye multiplier. Keep neutral for free recolouring. |
| `root` | n integer entries | For `rides`, each index refers to the named carrier part's local points. All vertices of a rigid component use the same root. |

A minimal source descriptor for an existing panel mesh, with a second dye encoded in its map, looks like this.

```json
{
  "id": "quay-vest",
  "name": "Quay vest",
  "mesh": "mesh.npz",
  "slot": "over",
  "layer": 3.6,
  "dyes": {
    "salt": {"main": "#afbab6", "edge": "#49322b"},
    "coal": {"main": "#343b42", "edge": "#aa8c54"}
  },
  "parts": {
    "panel": {
      "cloth": "cotton", "dye": "main", "on": "trunk",
      "loose": 0, "clear": 0.003, "hem": 0.002,
      "look": {"second": "edge"},
      "maps": {"paint": "paint.webp", "normal": "normal.webp"}
    }
  }
}
```

The panel and map files are required inputs. This is a format example. Store a complete dictionary for each colourway, including every trim used. The importer looks up exact mesh part names. `garment.py` removes triangles collapsed by welding, identifies inter-part seams, finds skin anchors and makes the folded edges and optional cage. It outputs a JSON array table with byte offsets and a 4-byte-aligned `garment.bin`. Check `sum(part.count)/3` for total triangles. `count` is indices. Per-point `triangle` and `place` refer to a skin triangle and two barycentric coefficients. The third is implicit. Replacing topology underneath invalidates those anchors.

## Distinct controls for distinct faults

| Control | Correct use | Failure to avoid |
| --- | --- | --- |
| `on` | Restrict nearest skin before solving. Use `trunk` to exclude thighs, `sleeve_l` or `sleeve_r` to exclude fingers, `['trunk','side_l']` or right counterpart per trouser leg. | `torso` includes upper thighs. A sleeve attached to ribs, wide cuff following fingers or cross-leg web needs different carriers. |
| `clear`, `push` | Per-part minimum rest clearance .0016 m by default. Importer looks near the skin, updates nearby deficits up to six times. Deliberately buried tucks or lips may need `push:false`. | A large displacement in the import log means the original shape or nearest region needs attention. This numeric field is unrelated to recipe transparency. |
| `hides` | Remove underlying skin only when safely covered. Defaults true for ordinary flexible pieces. Set false for openwork, hardware and inward-turning lips. | A dark void beside an opening means excessive hiding. Preserve exposed skin. |
| `covers` | Determines whether sufficiently interior, held, solid regions may conceal lower cloth. Set false for openwork or where lower layers must show. | Hiding skin and hiding lower clothes are separate operations. |
| `hem` | Default .0025 m. The folded edge costs about six triangles per boundary segment. Use 0 for a manually folded edge or fray with alpha. | Multiple overlapping hems, excessive budget and sealed openings. |
| `hug` | Part-level or garment-level 0–1. Use 1 on a close bodice or lower edge that has to follow its wearer. | A garment-level value on a bottom also signals real separate legs for base clothing. Omit on a skirt. |
| `loose`, `spread`, `stiff`, `spacing` | Set loose per vertex, zero at attachment and rising toward free hems. Garment spread about .05–.16 m softens transitions on loose cloth. Default part stiffness .35, garment cage spacing .032 m. | A loose band migrates. A fine net cannot compensate for the wrong anchor. Garment-level spacing controls cage creation. |
| `joint`, `hang`, `rides` | One fixed bone for rigid pieces. A shared joint and hook position `hang=[x,y,z]` create a common pendulum. Use `rides` for an intact part that moves with an underlying point. | A bead or buckle independently bound at every vertex stretches with the body. |
| `look.nearer` | Small depth preference for near-coplanar surfaces facing the camera. | It changes visibility, not physical clearance. A profile intersection calls for geometry or weights. |

`hideReach` and `hideMargin` default to .014 and .012 m. Measure distance inward **along the cloth to an open edge**, sampled over each skin point. The importer welds across seams and preserves two body rings at borders. A closed sleeve can use .07 reach and .045 margin where verified. A base wrap with a persistent side gap may need a separate lip turned inward, up to 24 mm at the armpit as in `linen_base.py`, about two triangles per segment. Give it `hides:false`. Do not carry that lip across the gap between the legs.

## Find where a deformation fails

- **A low shoulder in a run.** Compare the clavicle and upper arm against rest, then slice across the same posed shoulder with and without the top. A square corner outside the shoulder with the sleeve starting below it calls for raising the sleeve cap over the shoulder and tucking the torso panel underneath. A drop already present on the underlying body calls for a [motion check](../../human-mocap/SKILL.md). Both faults can coexist.
- **Rest and clay.** Inspect each side of the raw shell, the import log and the nearest skin region. Follow the triangle and barycentric anchors for a few failing points. If a strip faces inward, reverse its order at source. Repair a mirrored handedness mismatch before adjusting cloth shading.
- **Only after body sliders.** `characters/clothes/fit.ts` derives current displacement and normal rotation from the rest skin, averages welded duplicates, relaxes loose areas, lifts the surface over lower garments and reuses carrier movement for riding pieces. Rigid joints take a shared displacement. Inspect `reshape` and `over`. Test the relevant ends and one interior mix of weight, height and local shape. If only one shoulder bulges check the asymmetric clearance first.
- **Only in a bend.** Check `hang`, `loosen`, `crease`, `spread` and `ride`. If nearby garment points map far apart on skin, `crease` blends the transition. In a coarse garment the smoothing can run on the mesh instead of the cage. Never average a sleeve into a trunk across thin air. For raised arms, compare the same side crop on another top. Record the worst stretched edge and any discontinuity between its two skin anchors. A smoother number can still leave a crushed underarm or tear a different shirt. Keep the unaffected top as a control. Compare relative displacement of connected seam vertices under the same pose.
- **Only while moving.** The full lab runs `characters/clothes/net.ts`. `characters/editor/bake/follow.ts` assigns the smaller set of hanging joints, accounting for cloth weight and limb. The player game uses `characters/game/chains.ts`. Check standing, reversal and settling at both normal and slow frame rates. A one-frame pose jump and a rotating skirt under continuous movement are different faults. Check resets before changing mass. A crowd member instead follows skeletal weights.
- **Only once combined.** Verify the choice and base rules in `characters/clothes/slots.ts` and `base.ts`. A dress exchanges with top and bottom. Most slots replace themselves, `extra` can stack and `with` permits designed combinations in the chooser. For women the linen wrap is automatic unless a top, chest piece or dress covers it. Briefs stay under a dress, skirt or tights, giving way to swimwear or a bottom with defined `hug`. Men's base shorts give way to a bottom. An open jacket alone does not cover the chest under these rules. Restore a complete outfit after temporarily isolating parts.
- **Only after bake.** Inspect `characters/game/clothes.ts` and `layers.ts`. For a sweatshirt visible through a narrower jacket, check the baked pair in `beneath`. The skin underneath supplies the outward direction, because a folded hem has opposite normals on its two faces. The shell test compares similarly facing triangles, sinks close inner cloth by the needed amount for an 8 mm gap, and removes fully covered triangles away from openings. Preserve a neighbouring sleeve beside a vest and the sole below a trouser hem. These controls are in `tests/character-layers.test.ts`. Ensure a lining never becomes the outside. Check the assembled piece at each LOD, with actual worn boots or belt. If geometry holds and the failure is a stationary line, continue to [the ink guide](materials.md).

### When the hand enters a skirt

Pause on the offending frame. Track the knuckles relative to the pelvis and the cloth surface on that side. Separate a dangling hand inside an otherwise correctly shaped skirt from a cuff pulled towards the fingers. Compare the same clip on a narrower outfit and a broader figure.

- In `characters/game/arms.ts`, `Arms.wear` measures each side at hand height on the current figure and outfit, excluding arm-bound points. Check what `characters/game/hero.ts` passes in after dressing and changing figure. A stale clearance explains why only a costume change breaks the pose.
- Restore the previous correction before the mixer, then apply `Arms.step` after animation when hanging arms are allowed. It eases the upper arm out only by the missing angle, capped at 20°. A fixed spread flares the arms even on a narrow outfit. Raised, deliberate cross-body and far forward or backward poses must keep their intent.
- Adding hand colliders to sparse skirt chains did little for this failure. Check walking, sitting down and a turn separately. The hem can still swing into the hand briefly even when the resting clearance is correct. Report the actual pose and duration.

### When a sweatshirt rocks on a turn

Compare corresponding left and right points **on the cloth**, relative to the torso, through a quarter-turn from idle and walking. Inspect lateral and fore-aft motion separately. Acceptable movement at the body joints can still twist a panel spanning both sides in opposite directions. Trace the garment weights, `characters/game/soft.ts` and `characters/soft/sway.ts`. Correct excessive rotation while keeping the desired translation and vertical motion. A live solver change can affect an existing bake. Rebuild when the stored weights, shapes or rig change.
