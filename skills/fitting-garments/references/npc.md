# Build a light wardrobe that survives assembly

Use the [workflow](workflow.md) for setup and the [field guide](field-guide.md) for a complete uniform and counting dyes. For appearance recipes, professions, spawning, actual crowd packing and place delivery see [creating NPCs](../../creating-npcs/SKILL.md). The NPC lab assembles already baked pieces. Editing a source pattern alone cannot change what it displays.

## Plan a cast before drawing seams

Before replacing a cast, inventory existing people in one lineup. Note age, build, posture, facial hair, uniform and tools. Include children, bent elders and unusual fits. For a crowd selection, make one mixed numbered grid of distinct people with stable labels. Include the requested mix of local and visiting dress. Carry only the chosen people into a separate component sheet. Match every piece against the existing kit by geometry and mark it as reuse with dye, lighter player conversion, changed pattern or new cut. Cross-reference the wearer numbers. If the request is proposals only, show the sheet and wait before modelling.

Lay the intended combinations side by side at about three metres. Write the job, the biggest shape that signals it, the next largest colour block, the one small readable feature and the worst likely overlap. A courier might rely on a diagonal bag against an open jacket. Give the bag enough profile to read from the side, the strap a contrasting value and the jacket a quiet front. Move a buckle out from under the strap before adding another badge. Check the result in greyscale. If the role only reads from two tiny colours, change the silhouette.

Make one useful control outfit first. Add related cuts as rows with levels, lengths, ease, print and trim arguments. A row can produce `man-ID` and `ID` with the appropriate base and measurements. Keep deliberate single-fit designs explicit in the recipe. For random professions test the fallback on both sexes. Thin player geometry often loses cuffs, corners and paired surfaces. Build dedicated low nets with their own IDs as in `flannel-shirt`, `padded-vest`, `rolled-trousers` and `lace-boots`. Use the light collection for hair.

## Spend triangles at the visible boundaries

These near counts apply **after** light baking. Read `characters/standard.ts` and the selection in `characters/editor/parts/bake.ts` before budgeting.

| Piece | Near target | Where to spend the net |
| --- | ---: | --- |
| Dress | 1,300 | Waist contour, directional pleats, seated hem |
| Over | 1,000 | Lapels, gap, shoulder and sleeve break |
| Top | 850 | Neck hole, shoulder, armhole and cuff |
| Bottom | 700 | Seat, fork, knee, ankle |
| Feet together | 600 | Heel break, toe arc, shaft mouth and sole |
| Hat | 450 | Brim profile and crown |
| Beard | 500 | Jaw and pointed clumps |
| Other | 350 | Outer contour and contact |

A named slot wins first. Unlisted slots get the over allowance if the ID ends in `coat` or `jacket`. A hair garment has a 1,000 allowance, distinct from the dedicated [hair exporter](../../making-anime-hair/SKILL.md) with a 1,600 NPC target. A light cloth uses 512 colour and 256 relief/light resolution. Build broad even quads near the intended final count. Give each severe bend its own row. Use an open hem, or a short inward lip where the camera can peer in. Keep small wrinkles, stitching and ribs in the maps.

Aim around 3,500 for the combined clothes. With hidden skin removed, the documented character targets are 8,000 / 5,150 / 2,600 triangles near to far. The face 1,700, hair 1,600 and clothed body 5,300 are individual ceilings. Filling all three overshoots the total. Record the actual assembled levels. Keep to 38 moving joints, generally two weights per point, four where long skirts need them, no swinging joints. The lab target is eight draws including shadow, typically seven, with a possible extra pass for a frayed brim. Check the packed crowd separately because the draws are batched. Its person maps target 1024 colour and 512 light.

## Choose a tested pattern

All generators below live under `tools/characters/clothes/`. Read their style tables and entry points. Preserve each one's postprocessing.

- **Work shirts, school sets and cooks.** `shirts_npc.py` spans two fronts and a back over a smoothed torso and hangs sleeves into the holes. Use the flattened pattern for seam and fold strokes. `city_tops.py` extends `Top` with `room` by height, `scoop` at the neckline and `arm` along the sleeve. Build tanks through sweatshirt, hoodie and crops by changing these controls. Wrap rib rings around actual openings and tuck connecting ends into the sheet by a few millimetres. Use the dress sheet for the off-shoulder cut.
- **Uniforms, outerwear and weather gear.** `uniforms.py` uses `Trunk` to span the torso, `lay` for joined shoulders and sleeves, `Paint` for details in body coordinates. `city_jackets.py` mirrors a half in `Lay`. Vary `gap` down the chest. A broad opening needs extra ease over the spanning top, about 16 mm on the female chest as an initial trial. Check both halves on the asymmetric body. Give open fronts a visible turn. Use bands for safety stripes, broad relief for puffer cells and the raised hood as a separate shape when it needs to work over multiple coats. Shared UVs mirror text and insignia, so isolate asymmetric marks.
- **Legs.** `legwear.py` reuses a dense trouser shape with selected columns and rows. `city_legs.py` builds `Half.outer` around the hip and down the leg plus `inner` between the legs. Put rows across bags and cuffs, columns on each hakama crest and valley. End a pocket before a moving crease. Check cargo volume in profile and the distance between inner legs in a seated view. Leave room for boots to compress the cuff.
- **Dresses, overskirts and aprons.** In `dresses_npc.py` build the dense sheet first, front at the picture centre, joining at the rear. Give each sheet efficient map space. `aprons.py` projects over `Dressed`. Use the dressed outline for skirts and bib straps. Keep 3–6 cm flat on either side of the waist under belts.
- **Robes.** `city_kimonos.py` hangs an open trunk from the chest, sleeves as flattened boxes with hanging bags behind the hands anchored high on the arm. Bind each open front to its own side and the continuous back across the legs. Check elbow bend and long steps. Supply the intended local `ink.webp` for a patterned robe and stamp it in metres into the second dye. Inspect seam registration at the opening.
- **Statement pieces.** `city_heroes.py` builds the folded gown, moth cape, monk robe and long vest. Lay `surface` grids through landmark rows for the bow and loose panels. Use `anchored` for a wing or broad sleeve that must follow the upper arm even when its lower vertices are closer to the trunk. Turn one sheet back over its edge and assign the inner colour. If the lining is separate, match the exterior triangulation to prevent crossing. For overlapping feathers or fur bury the root, expose each tip and reverse the columns if teeth turn into smooth ledges.
- **Shoes and socks.** `city_shoes.py` uses the `man_boots.py` last, sole outline rings and a turned-in mouth. Retain a row exactly at the corner of the heel. Build sandals from bands around real slices of the foot. Keep open straps from hiding exposed skin. Inspect sole height, both feet at plant and the standing heel pose in `characters/npc/frame.ts` before changing leg length.
- **Harness, bag, gloves and packs.** `city_bodythings.py` lays paths on `Worn`, pulls them outside clothing and tightens the strap. Make a rigid box ride a single anchor on that strap. Check strap continuity at the shoulder, both sides of the pack, the waist and under the arm. Use cloth binding on close gloves.
- **Hats and face gear.** `headwear.py` builds rigid rings from the plane of the brim. `city_headthings.py` also covers pilot caps and goggles, visors, headphones, necklaces and pins. `hat` presses hair. `head` and `clips` leave it alone, so refit pins to the baked updo and the bow to the perm when the hair changes. In `eyes` or `clips` give each lens, cup or bead a root riding on `hold`. Keep each separate rigid component under 6 cm along every axis. For these slots, `thingsOf` and `follow` in `characters/npc/faces.ts` average the displacement across each qualifying component to preserve its shape. Test broad heads and narrow jaws with the actual cap and hair.
- **Beards.** Reserve paint for stubble. Give beards and moustaches real volume in the `beard` slot. An `extra` can sink into a changed jaw because it misses the `onHead` filter. `npc_beards.py` builds jaw volume, clumps and two moustache sweeps on the drawn head. Its height units are millimetres above one metre. Use `Chops` with two edges per height for a bare chin. After **each** light bake run `python3.12 tools/characters/clothes/npc_beards.py follow ID`. Check round and narrow jaws, a smile and an opening mouth.
- **Skin ink.** `city_tattoos.py` maps black-on-white artwork by turn and length around an arm, or projects a neck patch from a single direction. Omit cells with no ink. Check [alpha classification](materials.md) and edges after reduction. Try the same ink with and without a custom `looks` recipe. If it disappears, check that `Person.shape` applies head displacements only to the intended meshes.

## Bake deliberate exceptions

For the four statement pieces, after generating their source and starting Character Lab, use

```sh
node tools/characters/clothes/piece.mjs folded-gown npc=1 triangles=1600
node tools/characters/clothes/piece.mjs man-moth-cape man-monk-robe long-knit-vest npc=1 triangles=1300
```

For the Watch, keep the fold of the lowered hood below the jaw. Check the red V, dark inset, the shoulder plates' spacing and the long split tails against the intended views. Build the fitted light pieces first. The trouser gathers and folded boot cuff share `TOP`. Check the `over` lines from `watch_heavy.py`. `Under` can sample a uniform jacket, breeches or tall boots when the Watch pieces are missing. Confirm both body prefixes and regenerate affected plates once the real coat, trousers and boots exist or change. The arm also checks for gloves. Review with the actual recipe. Run separate Python processes because `watch_coat.py` changes `uniforms` globals on import.

```sh
tools/characters/queue.py heavy python3.12 tools/characters/clothes/watch_coat.py
tools/characters/queue.py heavy python3.12 tools/characters/clothes/watch_legs.py
tools/characters/queue.py heavy python3.12 tools/characters/clothes/watch_heavy.py
node tools/characters/clothes/watch-npc.mjs
```

The last command rebuilds all six pieces on both bodies and rewrites their NPC palette metadata. It grants coat 1,350, plate 1,100, bracers 240 and greaves 520. Use `--palette` only on a complete already-baked set. Re-run it after replacing any one of those NPC files by hand. The script checks 21 of 24 dye pairs for that set. Its check comes after writes, so preserve the previous approved set. Count the actual assembled actor with base, hair and beard before relying on the three reserved pairs. For current examples compare `data/characters/npcs/otmar.json` with `data/characters/npcs/slate-heavy-guard.json`. The player reward uses only the light coat, trousers and boots. Bake them with `piece.mjs` without `npc=1` and check the [item mappings](workflow.md#6-integrate-only-to-the-agreed-boundary). Do not turn the additional guard plates into rewards by accident.

## Check assembly before adding exceptions

With `npm run npcs` serving the baked assets, adapt these examples to confirmed IDs.

```sh
node tools/characters/npcs.mjs fit.jpg "lab.bodies('man', ['man-plain-shirt', 'man-trousers'])"
node tools/characters/npcs.mjs rear.jpg "lab.bodies('man', ['man-plain-shirt', 'man-trousers'])" '{"turn":150,"move":"walk"}'
node tools/characters/npcs.mjs jobs.jpg "[1,2,3,4,5,6].map(n => lab.invent('cook', n, 'man'))"
node tools/characters/npcs.mjs ranks.jpg "Promise.all(['otmar','slate-heavy-guard'].map(id => fetch('/data/npcs/' + id + '.json').then(r => r.json())))" '{"cols":2,"turn":50}'
```

For a shared cut, check both fits on the six-body spread. Those figures have no hair or custom face mix. Inspect one exact recipe as well as random variants. `characters/npc/sheet.ts` forces near LOD and freezes a frame. A blank cell can mean assembly failed. Check the console and all expected names. The helper prints counts for at most 40 recipes. Use the live lab for motion and distance switches. A temporary runtime patch can explain a problem. Verify the saved fix on a fresh page before reporting it resolved.

In `characters/npc/person.ts` verify the following before changing the pattern.

1. `withBase` may supply missing clothing. Check hidden layers and their dye cost. `cut` treats leggings as bottoms and uses name matching for trousers, shorts, overalls, joggers and leggings to set `hug: 0`. A new ID can change behavior.
2. Skin triangles can span about 8 cm. One uncovered corner can retain a whole face. Extend hidden skin about 7 cm beyond a tucked hem **only under continuous opaque cover**. Measure the margin along the outer cloth at openings. Never expand the hide region into visible skin. The trouser rule already omits legs between hem allowance and waist. `inCoat` removes the upper portion of trousers under selected closed long tops.
3. `wide` recognizes a skirt, dress, gown or hakama in a suitable slot. Over and waist pieces above it can follow that surface, excluding sleeves. A sleeve pulled into a skirt calls for checking arm membership. A split front sewn together by motion needs different weights at the opening.
4. A shoe's `hides.size > 0` lets it press lower layers. Closed boots need that coverage. Open straps need an empty hide set. For a sinking heel, trace `onHeels` in `frame.ts` and the sole lift measured from the lowest fitted shoe point in `Person.shape`. Transparent plastic can press what lies under it while concealing nothing.

Show the failed pose again after repair, plus the previously correct neighbour outfit. A formal gown can look excellent standing yet expose toes in a walk or fold forward when seated. Check the moves the assigned job actually plays. Report exact IDs, hidden overlaps, named exceptions and what was observed on the packed actor.
