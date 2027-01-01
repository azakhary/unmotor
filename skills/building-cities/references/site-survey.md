# Start with the ground and preserve the camera

These are portable adaptations of Rivetland's location tools. The [site inventory](../scripts/survey/survey.mjs) and [camera draft](../scripts/survey/views.mjs) resolve the site's [coordinates and roads](../scripts/survey/where.mjs) and [baked heights](../scripts/survey/ground.mjs) from a **trusted game checkout**. They import that checkout's modules. Use Node 22.18+ with the game dependencies installed. Set `CITY` to the absolute path of this skill folder. Run from the game root with its current world bake available.

```sh
REVIEW=$(mktemp -d)
node --experimental-strip-types "$CITY/scripts/survey/survey.mjs" briar > "$REVIEW/site.md"
node --experimental-strip-types "$CITY/scripts/survey/survey.mjs" briar --inventory > "$REVIEW/before.json"
node --experimental-strip-types "$CITY/scripts/survey/views.mjs" briar > "$REVIEW/cameras.json"
```

Inspect the first report before drawing. The map marker and the local folk record can use different names and centres. The tool accepts either ID for Ash Mill (`ash-mill` / `ash`), Slate (`slate` / `emerald-office`) and Reed End (`reed-end` / `reed`). It keeps the map marker as the origin. Confirm the centre, region and road exits against the real arrival.

Headings point **out** of town. Approach views look **in**. For placed cities the script finds compiled roads meeting a gate or patch edge and looks towards the inner end from about 20 m along each road. It freezes the eye 1.65 m above that road profile. Check bridge support and the actual player spawn. For villages it follows the layout routes and coastal lanes from `tools/reed/route.mjs` before clipping. Add missing local roads, gates, docks and indoor starts by hand.

Each ground sample gives metres relative to the centre. A positive rise near one corner suggests another walk or a foundation section there. The grid samples terrain only. It can miss a narrow ditch, isolated step or bridge. Use the water physics drop for the bed and the actual support function on raised decks.

For a quick check of a specific rise, sample the **baked** ground at both placements. This example reads Slate's gates. Substitute two ground-level IDs for another site.

```sh
node --experimental-strip-types --input-type=module - "$CITY" emerald.gate emerald.courtGate <<'JS'
import { pathToFileURL } from 'node:url'
const [, , dir, start, end] = process.argv
const base = pathToFileURL(dir + '/scripts/survey/')
const { height, world } = await import(new URL('ground.mjs', base))
const { json } = await import(new URL('where.mjs', base))
const rows = json('data/placements.json').placements
const [a, b] = [start, end].map(id => {
  const matches = rows.filter(row => row.id === id)
  if (matches.length !== 1) throw Error(id + ' matched ' + matches.length + ' placements')
  return matches[0]
})
console.log({ terrain: world.revision, run: Math.hypot(b.x-a.x, b.z-a.z),
  rise: +(height(b.x,b.z) - height(a.x,a.z)).toFixed(2) })
JS
```

The north and inner gate pivots have a straight run of 56 m and a rise of 8.70 m. This combines authored positions with baked terrain. Check for stale placements and sample the intervening footway and freight lane separately. Endpoint heights alone say nothing about an abrupt lip or the steepest local grade.

The Markdown table shows the 40 largest model types by unscaled volume plus missing dimensions. Recipe matches are search leads. Follow registration to the actual owner. The JSON inventory includes every placement origin in the search radius or the site bounds (compiled city area or local folk bounds), including dirt roads. It retains IDs, coordinates, yaw, scale, optional heights and paths. `assets` lists nominal dimensions, the presence of a `simple` recipe and the result of `shapeFor`. A present recipe may still produce a box. Check the baked silhouette.

To catch older roofs left behind, repeat the inventory after placement and compare by stable ID. For example, list the Slate cutter workshops in either snapshot with this read-only command.

```sh
node --experimental-strip-types "$CITY/scripts/survey/survey.mjs" slate --inventory > "$REVIEW/slate.json"
node -e 'const {placements,assets}=require(process.argv[1]); for(const p of placements) if(p.asset.startsWith("emerald.cutter")) console.log(p.id,p.asset,p.x,p.z,assets[p.asset])' "$REVIEW/slate.json"
```

This spatial selection can include neighbours and omit assets whose origins lie beyond it. Check every affected prefix against `data/placements.json` and the owning generator, especially for long routes or separate districts. The wider `site-wide` camera, where present, uses local folk bounds or the compiled city's area. It supplements the central view. Both tools report missing model dimensions, including imported GLBs. Frame those manually. Model views favour the site's placement prefix. They use the placement scale and any explicit world height. Check deck support, intervening hills and the actual door side before accepting the lens.

Prefer an established shot list when it exists. Otherwise review the draft for occluders, scale, missing approaches, daylight, night and the active street level. Add a street-to-room view for one doorway. Freeze the resulting file before comparing. Only the next step invokes the rendering tool, which can start a browser and write captures.

```sh
npm run shots -- "$REVIEW/cameras.json" --out "$REVIEW/before"
# After the intended edits and required bakes, reuse the exact file.
npm run shots -- "$REVIEW/cameras.json" --out "$REVIEW/after"
```

Keep the selected images beside the measurements, with world and scenery revisions. When play is in scope confirm the detail level and street access. Use the [route survey](../../designing-quest-routes/references/route-survey.md) with the folk ID for camp ownership and the quest graph.
