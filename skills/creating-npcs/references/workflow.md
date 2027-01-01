# From role to resident

[Cast](#cast) · [Distribution](#distribution) · [Schedules](#schedules) · [Verification and failure isolation](#verification-and-failure-isolation)

Use these sections independently. **Cast** covers visual identity and the two labs. **Distribution** assigns bodies to files. **Schedules** has separate city and village procedures. **Verification** checks the actual people visible in play.

Commands assume a Rivetland checkout, Node 22.18+ and npm from its root. Read `docs/characters/npcs.md`, `docs/npcs.md` and the current source for the branch in use. A bare clone may lack generated body, face, cloth, clip or world files. Some browser helpers resolve Playwright from another workspace, launch installed Chrome with Metal and use the local Python queue. Check their imports, paths, OS flags, interpreter and the Vite root before running. Use an available local Playwright installation in a portable copy, or the equivalent lab UI for visual inspection. Never treat a missing dependency as permission to fetch private source packs.

## Cast

### Start from the job

For a cast or kit overhaul, begin with [roster review](field-guide.md#choose-people-before-parts). For an individual, choose a silhouette cue, a work prop and an activity that explains where this person stands. Put a distinctive brim and flour-dusted apron on the baker. Give the porter a short jacket and a sack that actually meets the shoulder. Compare neighbours in the same street at about three metres, then inspect the dialogue close-up. Vary height, hair mass, hat, beard, dominant cloth colour and stance before changing noses. Keep a named lead's palette stable across postings and portraits.

| Change | Starting point |
| --- | --- |
| Existing costume, different person | `npm run npcs` (dedicated Vite root, default port 5198). Inspect saved recipes or roll a profession. |
| New profession | `characters/npc/professions.ts` defines jobs, alternatives, age and body ranges, colours and seeded `invent`. Check `hers`, `wearOf`, `looksFor` and `missing`. A job in this lab does not register a simulation trade. |
| New body, styled head, light garment or hair | `npm run characters` (5192) for the upstream assets. See [body](../../shaping-bodies/SKILL.md), [face](../../sculpting-faces/SKILL.md), [garment](../../fitting-garments/SKILL.md) and [hair](../../making-anime-hair/SKILL.md) workflows. |
| Hero or fixed one-off GLB | `characters/editor/parts/bake.ts` has Main character and NPC export buttons. The latter merges a dressed figure. Crowd construction needs the light modular kit below. |

Inspect `window.lab.stock` on the NPC page or its available parts. Job alternatives choose the first available item, omit missing pieces and can fall back to a plain shirt and trousers. Resolve missing stock before comparing seeds. Save a complete `Recipe` from `characters/npc/recipe.ts` under `data/characters/npcs/`. The UI lowercases the name, replaces non-alphanumerics by hyphens, trims edges, takes 60 characters and writes by PUT, rounding numbers to three decimals. A blank slug becomes `nobody`. Check the destination before saving. A display name can omit the place prefix in the registered filename, so Save may leave the active model unchanged or overwrite a different recipe. Reload the file the pack actually reads. A seed can give another result after a stock or profession change.

- `build` mixes point displacements from `ends.ts` with zero as neutral, usually −1 to 1. Match the low and high ends present in the file. `frame` scales bone lengths and thickness from 1, including limbs, trunk, head, hands and feet. `stoop` bends the spine across poses. Diagnose a sleeve drifting along an arm as a frame or skin binding issue before changing body girth.
- `looks.head` supplies the skull. Use the current sculpt library in `characters/npc/faces.json`. Borrow one or two contrasting regions from compatible jaw, eyes, nose and mouth sculpts. Averaging every face or stretching one base with sliders makes siblings. Reserve sliders for fine adjustments. Keep the crown and back consistent so hair still fits. If no existing combination matches a defining profile, fit a new sculpt onto the shared topology and UVs. Register it in the NPC catalogue, retain the base's anime paint for the lash line and inspect the reduced head.
- Check age in front and side views. For an elder, pair an age-appropriate head with spine and neck posture that holds across actions. For a child, start with `data/characters/npcs/boy.json` or `girl.json`. Pair positive `build.child` with the dedicated child head, larger head ratio, shorter legs, narrower shoulders and age-appropriate clothes. A scaled-down adult fails this comparison. Children's eyes and lips come from the head, with brow choices only. Keep adult-only districts such as Goon City entirely adult.
- On adults, choose `browKind`, `eyeKind` and `mouthKind` separately from sculpt regions. Match the lid line, iris tint, lip shape and expression, then add wrinkles, makeup or freckles as appropriate. Use `smile` for a persistent expression. A painted shadow such as `stubble` or scalar `goatee` cannot supply a beard silhouette. Give a beard, moustache or sideburns real geometry via `beard.style` and check both profiles against the jaw, also when smiling.
- `clothes[].id` addresses a baked piece. Keys in `colours` must name real dyes. Omitted colours inherit the garment. The light bake splits main and second intensity into red and green. Keep broad, light shade in the source and colour at dressing time. Check special `glow` and `clear` semantics in `recipe.ts` before reusing dye names. Photo and chest print paths are separate local video tooling. Keep them out of ordinary cast and release files.

### Make the missing part only

Inventory `output/character-lab/npc/{bodies,pieces,faces}` first. In a prepared workspace each base has a matching GLB, metadata, marks and sculpt correspondences. Run the [stock check](field-guide.md#one-baker-then-a-street) on the intended recipes before a batch. An existing faces folder can be incomplete. Missing head data or marks can silently restore the plain face. For layered costumes check the [dye budget](../../fitting-garments/references/field-guide.md#dye-costs) including automatic base layers. Each garment counts its distinct dye pairs separately against the current limit of 24.

For an upstream rebuild use the approved neutral recipes named `man` and `woman`, including their correct face, feature and shape values. Check them against the existing `hero.json` recipe. The defaults of a random saved player may differ. Use a separate bake destination or recoverable copy when replacing them.

1. With the Character Lab open, pass that recipe file to `tools/characters/bake/bake.mjs` with the JSON options below. Its output slug comes from the **recipe name**. Keep its garment list empty for a kit base. The apart wrapper can otherwise also write normal player pieces. The critical flags for a kit body or legacy hair bake are `hero`, `apart` and `npc` together. Current light anime hairstyles go directly from a plan to a piece via `python3.12 tools/characters/hair/export.py PLAN ID` using the real plan and piece keys.
2. Regenerate face correspondence and marks after a body rebake. A light head can have new point indices and UVs even if it looks identical. Check both sexes and the source sheets first. `faces.mjs` filters out sculpts without `output/character-lab/<face>/morphs.bin`. Compare its resulting face IDs with the selected recipes. For missing drawings, align new artwork to the neutral front head in `docs/characters/npcs/marks/<sex>/`, map the cells in `characters/npc/marks.json` and check atlas capacity and current wearers before replacing a cell. `tools/characters/marks.py` and `characters/npc/marks.ts` must agree on placement.
3. For a new garment, build its source family, then run the light piece bake. Return to the NPC page and choose **Look for new parts**, or reload to clear cached models. Compare six builds in motion. Run only lines needed for the change.

```sh
node tools/characters/bake/bake.mjs "$BASE_RECIPE" '{"hero":true,"apart":true,"npc":true,"game":false,"full":false,"small":false,"stills":false,"sheet":""}'
node tools/characters/faces.mjs man woman
python3.12 tools/characters/marks.py man woman
node tools/characters/clothes/piece.mjs "$GARMENT_ID" npc=1
node tools/characters/npcs.mjs cooks.jpg "[1,2,3,4,5,6].map(n => lab.invent('cook', n, 'man'))" '{"turn":30,"cols":3,"move":"walk"}'
node tools/characters/npcs.mjs faces.jpg "[1,2,3,4,5,6].map(n => lab.invent('cook', n, 'man'))" '{"face":true}'
```

Set the variables to a prepared local recipe path ending in `.json` and the actual garment ID. The sheet tool evaluates JavaScript in the lab. Supply only your own expressions. It reports near, middle and far weights for up to 40 entries. Compare silhouettes from front and back, idle and large steps. Check bent elbows, hat clearance, feet on floor and exposed neckline. Triage seams on the neutral body first, then the extreme that failed.

Aim for dressed 8,000 / 5,150 / 2,600 triangles. Near components in `characters/standard.ts` target skin 3,000 before occlusion, face 1,700, hair 1,600. A dress gets 1,300, outer jacket 1,000, top 850, trousers 700, shoes 600, hat 450, beard 500 and small trims 350. Check the export path as well as the slot. The garment table's hair entry differs from the overall hair target. Use the light bake's 512 colour / 256 detail limits for cloth. The packed atlas uses shared 1,024 pages with allocations based on surface area and importance. Check the dressed result at each level before judging cost. The measured reference townsman in `docs/characters/npcs.md` is a sample. Counts of NPC definitions cannot establish how many unique meshes or face presets a game has.

For a broken lip, inspect the unmodified reduced head first. For sleeves or soles disappearing through another layer inspect the search depth in `characters/game/layers.ts` and reproduce with the arm close to the torso. Do not punch holes in the body to fix a layer search that crosses a limb. Light meshes have coarse skin triangles. Allow a tucked margin and inspect both sides. Use open hems, a few large folds and no loose simulated chains. The kit binds loose skirts to both legs. Check a long stride and any seated job on the actual outfit. Keep a stiff cape out of a sitting trade until it fits.

### Cloth that reads in the street

Compare the packed actor in daylight, low sun and the district's night lighting. The lab can show weave that disappears when packed. Follow each `piece.json` part's cloth through `data/characters/fabrics.json` and `tools/characters/crowd/fabrics.mjs`. A missing cloth mapping produces zero fabric detail. Garment overrides strip `man-` and preserve leather trim. Reuse a matching tile before adding one.

For new fabric, use [texture authoring](../../authoring-textures/SKILL.md) for an evenly lit painted swatch and a matching height image. Give the artist large quiet areas, a few clear folds and a hint of weave. Reject photographic fibres and random grain. Register the cloth, then run `python3.12 tools/characters/crowd/fabrics.py "$FOLDER" "$NAME"` on matching `<name>.jpg` and `<name>-height.jpg`. Check the repeated edge and physical tile size. The crowd packer derives relief, tone and gloss variation in a shared 256-pixel texture array with room for 15 cloths. Check `woven` in `src/city/people/kit/materials.ts` for crisp dark and light folds at night. If black silk turns gold in low sun, inspect the assigned gloss before changing its dye or the world's lighting. Keep the existing material programs.

## Distribution

Trace the recipe ID into authored `data/characters/crowd.json`. The similarly named `public/people/crowd.json` is generated. `tools/characters/crowd/packs.ts` derives ownership from compiled village occupancy as well as the cast. Compile changed folk first.

| Who wears this | Registration and checks |
| --- | --- |
| Common villager or road fighter | Add the model to the appropriate `village` kind. Check `src/village/bodies/names.ts` and the animation aliases in `src/village/cast.ts`. A new kind also needs height and clip compatibility. |
| City trade | Use `city` and any `hats` entries. `bodyOf` in `src/city/people/kit/cast.ts` selects by palette modulo the available palettes, hat and body arrays. A village using a city model can move it into common. Repack after changing its palette or kind. |
| Named city guest | Put the unique model in `guests[cityId]`. Assign it in `tools/<city>/roster.mjs` under `cast`. Reserve a `first` slot for each named original, once in the lab colours with any prop override. Check enough jobs exist. Use `men` and `women` for later trade variants in `clothes.street` colours. |
| Local village kinds | Put the kind in `village` and list that kind under `places[drawer]`. Every wearer must be in the same compiled folder. Use the place's `folk.ts` loader with the right JSON and binary globs. See `src/places/orra/folk.ts`. |
| Village group with individual outfits | Add a unique `settlers` group containing `villages` and `bodies`. Its keys are actual model names. Use the matching folk body name and leave palette absent for the original outfit, or use 1 and up for authored variants. |
| Pilot | Use `pilots` and verify the tailored controls, prop grips and flight poses from `tools/flight/pilot/motion.mjs`. This model also participates in packing. |

A model belongs in one pack. Diagnose duplicate owners at the registration source. Avoid placing local appearances in common to hide an arrival problem. Verify on an unrelated spawn and on approach, unload and return. Special monsters and bespoke actors may have separate code. Trace the concrete caller before migrating.

With the NPC lab serving the correct build, `npm run crowd` takes all saved models then packs them. **Taking resets the intermediate crowd folder**, even for a subset. **Packing replaces manifests and prunes obsolete generated files.** Work in an isolated export tree and serialize these steps. For clip or ownership changes with a complete matching take, run `node tools/characters/crowd/pack.mjs`. Repack all affected groups, including `common` for shared cast, clips and fabrics. Use a full pack after changing face drawings. A targeted pack retains the old manifest's marks.

For an isolated recipe change in an existing group with a complete public manifest, list the needed IDs first. The packer constructs clips for **every pilot and the lake model `suit`** even when rebuilding a different group. Check the live `model(...)` calls in `pack.mjs`. The following read-only example prints the two commands for review. Replace `orra` with the group you intend to update.

```sh
GROUP=orra
node --experimental-strip-types --input-type=module -e '
  import { packs } from "./tools/characters/crowd/packs.ts"
  const { packs: groups, cast } = packs("")
  const name = process.argv[1], group = groups[name]
  if (!group?.length) throw Error("Unknown or empty group")
  const ids = [...new Set([...group, ...cast.pilots, "suit"])]
  if (![name, ...ids].every(id => /^[a-z0-9][a-z0-9_-]*$/.test(id))) throw Error("Review IDs")
  console.log("node tools/characters/crowd/take.mjs", ...ids)
  console.log("node tools/characters/crowd/pack.mjs", name)
' "$GROUP"
```

Pack only after a successful take. A later full pack needs a fresh complete take. Compare the manifest, referenced hashed binaries, decoded body names and changed byte sizes. Unrelated groups should stay stable in a targeted rebuild. Blank heads, missing marks or fallback stock invalidate an export. Confirm rights for generated and source-derived materials independently before distribution.

For a city that gives each guest one original appearance, compare three independent records offline. This checks membership and first assignments. It cannot prove that the current game drew those models.

```sh
python3 - <<'PY'
from collections import Counter
from pathlib import Path
import gzip, json
city = "goon"
root = Path("public/people")
packs = json.loads((root / "crowd.json").read_text())["packs"]
def header(group):
    with gzip.open(root / packs[group]) as stream:
        size = int.from_bytes(stream.read(4), "little")
        return json.loads(stream.read(size))
guests = Counter(json.loads(Path("data/characters/crowd.json").read_text())["guests"][city])
rows = json.loads(Path(f"data/{city}/people.json").read_text())["residents"]
first = Counter(r["body"] for r in rows if r.get("body") and r["palette"] == 0)
packed = {body["name"] for body in header(city)["kinds"]}
assert guests and max(guests.values()) == 1 and guests == first, (guests - first, first - guests)
assert Counter(header("common")["cast"]["guests"][city]) == guests
assert not set(guests) - packed, set(guests) - packed
print(len(guests), "distinct first assignments among", len(rows), "residents")
PY
```

## Schedules

### City streets

1. Read `data/<city>/plan.json`, current placements, dressing and transit. In `tools/<city>/roster.mjs` assign trade counts, home preferences, carried props, pace, activities, colours and optional working hours. Add district, activity and trade lines in `data/<city>/voices.json`. Check `tools/<city>/places.mjs` and the shared `tools/city/people/places.mjs` for recognized prop names and facing. A prop being visible does not register it as a usable destination.
2. Trace `tools/city/nav.mjs` for the reachable pavement, stair, door and bridge graph. It probes links in 20 cm steps against floor and obstacle rules. Repair the obstructing prop or entry elevation first. Verify a bidirectional link to every desired activity. `day.mjs` reserves shifts, transit, queues and conversations before filling gaps. `bake.mjs` turns the itinerary into a path with lane offsets and rail waits. Respect the city's clock. Alder uses its own 48-minute day. Check the 60-minute sky cycle and night hours in the other city plans.
3. Compile last, after the geometry and transit changes, with `npm run city -- <city> --only people` replacing the city token. Inspect `people.bin`, `people.json`, `nav.json`, generated server references in `tools/city/residents.mjs` and the corresponding `tests/fixtures/people*.txt`. Check an entire repeat, not a single crowded plaza. If only appearance assignments changed, compare the schedule bytes and revision before deciding the server needs a regenerated day.
4. Read `src/city/people/timeline.ts` beside `server/src/npc/timeline.rs`. They sample the same bytes and elevation base. Wire IDs are city number times 65,536 plus the one-based local ID. `population` protects against talking across different compiled revisions. `resident_talk` records the answer and lag. A normal speaker stands for six seconds and catches up, while a resident running for transit can answer in motion. Keep local head turns, sidesteps and rain/night visibility in presentation. A weather-hidden resident can still exist on the shared clock.

Sample the busiest shift **by street**. Adding people can fill the same square again. In `tools/goon/roster.mjs` pairs and groups of three have `group`, a `quarter` list with real home doors, `local: true` and `likes` for reachable stops such as `linger` or `browse`. The planner favours that quarter and can still send people elsewhere. Put conversations on pavements and performers on a square, keeping lanes, crossings and approaches open. Compare opening, peak and closed hours. A staged group picture cannot establish ordinary foot traffic.

### Villages, camps, shops and quest posts

Give most villagers a present or planned quest or service. Tie a lone roadside contact to a specific encounter. Set the mood and density from the [location study](../../building-cities/SKILL.md). For quiet farmland, space out a few people at work and preserve empty stretches. In `data/village/ash/folk.json` the smith moves between anvil, rack and water. Check the actual hammer and [forge effects](../../authoring-vfx/SKILL.md) at impact. `BLOW.hammer` in `src/village/bodies/names.ts` puts contact at phase 0.66, with the anvil 0.8 m high and 0.55 m ahead.

1. Check `data/village/places.json` for bounds, core, ID range, placement prefix and any crowd allowance. Start from a nearby `folk.json`. Pick a globally unused actor ID in that place's range. Assign `name`, `role`, exactly one of `body` or `thing`, a `why` string and arrays for `greetings`, `topics` and `barks`. Only silent background workers can omit greeting content. Use `quest` for a giver, end or talk target, or `later: <specific idea>` for a planned role. `life` permits two per village by default, elsewhere only by an explicit `crowd` allowance. See `tools/village/check.mjs` for `teaches`, `admission`, `tasting` and `tickets`. A ticket clerk needs ticket inventory and a fixed spot at the office centre.
2. A stationary character needs a spot, either named or inline. Use world `x,z` in metres and a world `look` point, or `prop` with local `at: [x,z]` and `turn` in radians, accounting for the placement's scale and yaw. Keep a 4 m clear radius around a supplied `arrival`. Test the standing point, camera approach and nearest useful interaction. A board uses `thing` linked to a real placement. A missing placement can defer its quests.
3. Set `floors: true` for walkable decks and stairs. For a model with internally defined rooms use `inside: [x,z,y]` and optional `door: [x,z]` in model space. A true seat flag there means the last coordinate is seat height. The compiler subtracts 0.46 m. A simple bench spot instead uses a signed numeric `seat` approach offset. Explicit `steps` are local triples ending with lift above the placement floor, with `sits` for a seated endpoint. A bare `lift` can place a fixed actor but proves nothing about reaching that floor. The act named `inside` hides the actor. It is distinct from walking to an indoor spot.
4. For motion use named spots and a `routine` in seconds. The default loop is 600 s. Confirm acts in `src/village/day.ts` and compatible clips on this body. Anchor synchronized work with `at` or a shared `talk` referenced by both speakers. The compiler repeats the **intermediate** stops between anchors and scales their durations after deducting travel. With no anchor the first step becomes fixed at zero. A repeated work circuit can silently skip that first task. Include the returning task in the repeating section where needed, and sample two rounds including midnight. If busy, shorten travel or work, or move the anchor. If too empty, add meaningful work. Check the actual scale limits in `tools/village/folk.mjs` (0.6–2.3 for flexible stops).
5. `days` limits presence by sky day and hours. For example `{"every":3,"on":1,"from":18,"to":6}` crosses midnight. `hours` books a particular destination and activity with time to walk there and back. `changed` swaps dialogue by quest state. To move a character after a quest, use complementary `phase` objects with one quest and opposite `completed` flags on two distinct actor rows. Check quest targets and map pins for both. The server rejects the old phase immediately even during the ordinary talk grace period.
6. Compile in a prepared local world. Replace `briar` with the actual ID. The named check skips final table writes but can initialize an absent or incomplete `built/catalog.json`. Use a prepared copy for inspection. The compiler writes shared server references as well as the selected day. Run builds sequentially.

```sh
npm run village:folk -- briar --preview route.jpg
node --experimental-strip-types tools/village/check.mjs briar
npm run db:adventure
```

Inspect the report for missing placements, unknown body warnings and deferred quests. Errors can leave a last-good day in `data/village/built/`. Check the source stamp and actual output rows. Never edit generated schedules to make a test pass. A new remote drawer needs `src/places/<drawer>/folk.ts` **before** compiling. Ensure all globs and generated paths agree and obsolete common copies are absent. Use the [streaming workflow](../../streaming-places/SKILL.md) for residency.

### Dialogue and journal portraits

Reconstruct the actual model and shift before painting a portrait. `tools/characters/crowd/portraits.mjs` resolves body, palette, worn uniform dyes, hair, beard, skin and eyes from compiled rows and packed metadata. A lab recipe alone can show the wrong colours. The current `rolls` selection explicitly handles speakers at the emerald office and a west gate contact. It excludes a hand-painted override. It does not discover every place. For another place adapt both the compiled file lookup and which packs supply models, preserve hand-painted exceptions and constrain writes to the intended roll.

After the village roll and packs agree, with the NPC lab open, the existing batch runs as `node --experimental-strip-types tools/characters/crowd/portraits.mjs`. Inspect its configured targets first because this writes all selected sheets. The place receives `src/places/<drawer>/portraits.webp` and `portraits.ts`, with actor IDs in cell order and 192 px square frames. `src/places/index.ts` loads them through `src/ui/adventure/portraits.ts`, prewarms the source and releases frames on abort. `src/ui/adventure/faces.ts` can still resolve a shared trade portrait and voice fallback. Compare a dialogue and journal entry while the place is resident, after leaving and after returning. Test both quest phases of anyone who moves posts.

## Verification and failure isolation

- Run relevant logic checks, for example `node --experimental-strip-types --test tests/npcs.test.ts tests/people.test.ts tests/villagers.test.ts tests/village-bodies.test.ts`. Check `npm run places:check` for distribution changes. `npm run db:test` regenerates geometry and adventure data before Rust tests. Plan that write explicitly. Before SpacetimeDB implementation use [networking](../../spacetime-networking/SKILL.md) and inspect public BitCraft on GitHub first. A compiled file on disk does not refresh an already running module.
- Compare the timeline on both sides at fixed times, including the last and first samples of a day. Walk up, talk with E, wait through a shift, reconnect and verify another player sees the intended outcome. City conversation state is shared. Village dialogue waits locally and `server/src/npc/villagers.rs` checks a moving person's recent four minutes in one-second samples with 3 m vertical tolerance. Test a floor above and below, a distant observer and an overlapping use prompt. A talking placement uses a separate horizontal check.
- For a playable settlement, [open every speaker's dialogue](../../writing-quests/references/workflow.md#open-the-cast), including optional replies and both sides of a phase change. Walk through the real door, approach from the player's side of the gate and try competing pickup and talk prompts. Verify a merchant exchange or quest hand-in through its saved result. Report planned roles, functional encounters and any assisted travel or combat separately.
- During a busy shift inspect `src/village/attendance.ts`. Village slots and borrowed city slots are separate (`SEATS` and `GUESTS`). Count simultaneous candidates by group across neighbouring places. Engaged, quest and nearby speaking actors have priority. Verify no one vanishes during a conversation, no duplicate phase survives and nearby workers do not visibly pop as shifts change. Check the packed model by name after loading because a similar fallback can look plausible.
- Current village thresholds in `src/village/index.ts` distinguish remote roster reach (1,500 m or quest-driven), settlers (600/800 m) and local day load/forget (260/380 m). City visibility reaches 190 m, with cadence changes at 25 and 60 m. Model LOD switches separately at 7/18/45 m in `src/city/people/kit/index.ts`, ending near 700 triangles. Confirm actual thresholds before tuning.
- Reuse the shared skin, outline and shadow programs. Rehearse the initial cast during loading and draw incoming batches offscreen before exposure. Check actual outfit uploads in `src/city/people/bodies/index.ts`. Share one clerk renderer across offices as in `src/housing/office/offices.ts`, even when individual staff entities come and go.
- [Trace from the first step](../../profiling-performance/SKILL.md) along the same route to first contact, a fight, departure and return. Visit a second office too. Compare the worst frames against texture uploads and staff setup alongside program counts and draw calls. Report pack bytes, loading time, visible roster and any unmeasured stages. A good average can mask a single freeze.
