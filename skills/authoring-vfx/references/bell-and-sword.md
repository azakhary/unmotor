# Two effects, reconstructed from the working project

Use these as technical recipes. The earlier Claude artist workflow built Knock against a Muse 2 clip in Three.js, then migrated its look into NixieFX once object meshes, code materials and live parameters could express it. The later golden Wide Swing already had those tools. Start with the current editable project. The original videos are outside the checkout. The prompts describe intent, the current assets and gameplay code specify the shipped timing, and only a supplied clip can prove fidelity to that take.

## Knock — make a falling bell feel heavy

**Inputs.** Read `docs/character-fx/skills/throw-and-knock.md` and `docs/character-fx/skills/prompts/take-3/knock-2.txt`. The refined reference pass used a wider start frame, an impact crop and ringing crop from the first generated bell, then a floor-crack reference. Preserve that order. Give the artist the clip, a frame before the fall, the silhouette flash, both extremes of the rock, a wave, the first broken crown and the final target. Keep the cut low enough to see the boots. Preserve mass through the entire descent. Only the low light, rolling wave and shards should stretch.

**Clocks.** Match `moves.bell` and `src/vfx/skills/bell/beats.ts` against `vfx/particle-data/effects/skill-bell.json`. The gesture releases control at 0.95 s and lasts 1.5 s. The show lasts 2.5 s including two seconds of stun from the blow. The effect timeline has a small pad to 2.51 s. Set the linear `age` keys to (0, −0.5), (0.5, 0), (2.5, 2). Negative age is the wind-up.

| Gesture seconds | Age after contact | Event to inspect |
|---|---|---|
| 0.08–0.33 | −0.42 to −0.17 | Shadow and ground establish target. Dim surroundings for the caster. |
| 0.33–0.50 | −0.17 to 0 | Iron and clapper enter. Accelerate from 5.2 rim radii above ground using a power of 1.6. Lock near 0.47 s. |
| 0.50–0.60 | 0 to 0.10 | Flash **behind** the dark shell, rocks and motes on impact. Make a tiny hop beginning 0.035 s after landing, lasting 0.11 s. |
| 0.59, 1.14, 1.50 | 0.09, 0.64, 1.00 | Emit separate waves. Silence between their fronts matters. |
| 0.85, 1.20, 1.42 | 0.35, 0.70, 0.92 | Lean +0.47, −0.17, then 0 radians with a small final correction. Clear the lower shell so the enemy reads. |
| 1.42–1.76 | 0.92 to 1.26 | Release shards progressively from crown to lip. Their travel and erosion continue after release. |
| 1.45–2.50 | 0.95 to 2.00 | Two faint, counter-moving head halos follow the stunned target. No target means no halo. |

**Build the volume.** In `src/vfx/skills/bell/shape.ts` one unit is the rim radius. Revolve a measured profile through 72 sectors. Use explicit hard corners at raised bands and smoothed normals over the shoulder. The skin reaches 2.2 units, the loop reaches 2.78. Model the inside, lip underside and clapper. An opaque cone with a glowing decal cannot expose an interior at a grazing camera angle.

1. Unwrap the shell into circumference × distance along the profile. Scatter a deterministic set of fracture seeds. Clip each cell against bisectors of neighbors, including the seeds repeated by one circumference in both directions. Clip again against profile bands and azimuth sectors before mapping back to the curved surface. Fill outside, reversed inside and side walls on actual fracture boundaries. Avoid drawing walls across every subdivision.
2. Use one indexed buffer with `position`, `normal`, `uv`, `core` (pivot xyz and material kind), `fling` (velocity xyz and release fraction or delay), `dice` (two turn controls and distance to edge). All vertices of a piece must agree on its pivot, velocity, spin and delay. Keep a gap on the caster side of the rubble. The full generator uses 26 slabs and 46 smaller stones.
3. Read `vfx/assets/skills/bell/pieces.glsl`. Kind 0/1/2 is outer/inside/cut iron, 3 a ballistic stone and 4 a lifted slab. Subtract the pivot, rotate the local vertex and normal together, then restore the moving pivot. For iron, interpolate release age between 0.92 and 1.26 by `fling.w`. Shrink with age, lift the center, erode the edges. Reuse this deformation for the world and light passes or the engraving will detach. Let stones follow gravity and one smaller bounce. Sink the slabs after their kick.
4. In `bell/index.ts`, allocate the full bell and rubble once across hosts. Pass the identical bell geometry to `iron` and `glow`. Each host owns its own mutable `ground`. The mesh writer gives the editor lightweight sketches, including a 72-shard bell. These sketches are insufficient for assessing final fractures. Regenerate after mesh changes with `node --experimental-strip-types tools/vfx/meshes/bell.mjs`.

**Settle on the map.** With target radius r, height h and horizontal distance d from the player, choose size = max(r + 0.32, 0.62h, clamp(d − 0.42, 0.95, 1.45)). The last bound applies only to the distance term. Push away from the caster by max(0, min(0.62 + 1.03 × size − d, 0.84 × size − r)). On a miss use a point two metres forward. Sample terrain at the center and ±size along both axes. Clamp gradients to ±0.7, rotate slopes into the rubble frame. `floor.ts` lays 13 rings × 40 spokes plus center over 3.4 radii, height offsets clamped to ±1.6 m with a 0.015 m lift. Lower vegetation while cracks show.

**Pose and surface.** Move the pivot around the lip as the tilt reverses. Translate by pivot minus rotated pivot so the point of support stays on the ground. Parent the clapper near y = 2.02 to the moving bell with its own damped swing. Keep the flash aligned behind the bell along the camera-to-center ray even off axis. The three wave slots use launch leans +0.05, −0.09, +0.02 radians. Expand their radius with ease-out and reduce vertical thickness. Shape the mesh like a curled shell and vary the pattern around it. `aside.glsl` attenuates light in front of the caster.

| Project material | Responsibility | Typical fault |
|---|---|---|
| `iron.material` | Opaque depth-writing iron, clapper and stones in world light | Raising all RGB values destroys the short black silhouette. |
| `light.material` | Slightly depth-offset luminous pass over the same skin | Unsynchronized pivots produce floating glow. |
| `floor.material` | Ground shadow, cracks, hot channels, decay | A flat card floats on hills. |
| `air.material` | Flash, waves, water, pillars and daze | A continuous full-bright ring obscures the tilt. |
| `motes.material` | Directional sparks, embers, motes and flakes | Simultaneous births disguise the top-down break. |

The iron sheet `iron.webp` repeats along U only. Its upper UV half holds relief and the lower half heat. `surface.glsl` samples relief with clamped V and screen derivatives. Its noisy bottom-up reveal uses `meltFrom` and `meltTo`, separate from the crown-first fracture. The floor sheet clamps at the edges. Keep the warning, iron, air and head feedback independently editable. For a migration, retain the texture axes, alpha convention, depth and draw order before adjusting sliders. A tiny numerical difference at age zero can change a branch. `tests/skill-bell.test.ts` checks exact clock values at 144 Hz.

## Wide Swing — one readable stroke all around the player

**Route.** The older blue paper-cut design and its `src/vfx/skills/line/` sources explain history. The active action is `line` → `sunwheel` → `skill-sunwheel`. Leave `storm` on Clear the Room. Verify `src/adventure/loadout.ts` and `data/village/bestiary.json`. Q, R and F default to Throw (3), Wide Swing (2) and Knock (4) respectively. The historical test assigned Clear the Room (6) to F. Check the active per-character loadout. Keep the ordinary sword combo under `data/character-fx.json`. The approved correction to the golden concept flattened the plane and sped up the cut. Treat `docs/character-fx/skills/prompts/take-4/golden-swing.txt` as a look reference. Do not import its tilt, its five-second duration, or its invented displacement of targets as gameplay.

**Clock.** Set the gesture from `moves.line` (contact 0.36, settle 0.70, free 0.80, end 1.20 s). `tools/heroes/moves/skills/index.mjs` contains a prior capture with a different native contact. The mover remaps its hit to the gameplay clock. The rotating light and the body have separate clocks. Check wrist and tip against the actual pose. The visible air ring is gone around 1.2 s. Keep the ground tail through 1.6 s.

| Parameter | Keys in game seconds | Result |
|---|---|---|
| `age` | t − 0.36 | One clock for the blow, chips and sparks. |
| `blade` | 0.06→0, 0.22→1, 0.62→1, 0.92→0 | Weapon charges before movement. |
| `turn` | 0.270→0, 0.317→0.206, 0.343→0.41, 0.367→0.68, 0.396→0.84, 0.44→1.04, 0.49→1.25, 0.54→1.42, 0.60→1.56 | Front accelerates through contact and continues partway into another lap. It reads as one stroke. |
| `closed` | 0.50→0, 0.62→1 | Seal the full band for a distinct held frame. |
| `tear` | 0.62→0, 0.80→0.36, 1.00→0.78, 1.18→1.13 | Remove from inside out into long strokes. |
| `spread`, `floorLight` | Spread 0.34–0.62. Floor rises 0.34–0.44, stays to 1.05, vanishes 1.58. | The floor outlasts the sword. |

**Geometry.** Follow `src/vfx/skills/sunwheel/shape.ts`. Set start angle to −100°, nominal reach 3.3 m and floor radius 2.7 m. The band covers radii 1.55–3.55 m, with ten cross rows, 128 spokes and 0.10 × v² rise across the width. A low wall at radius 3.14 m, height span 0.5 m, keeps the ring legible edge-on. Add three offset fine rims, 64 air sparks, one blade quad and one flash. Build the second mesh as a 14 × 64 ground disc, 34 rolling dust quads and 22 rising sparks. Deterministic variation keeps rerenders stable. Regenerate both editor meshes with `node --experimental-strip-types tools/vfx/meshes/sunwheel.mjs`.

Use one `gold.material` for the two object emitters. `at` is a vec4 carrying along/across, kind 0–7 and seed. Kinds are band, wall, rim, floor, dust, spark, blade, flash. `way` is velocity and size, `life` is birth and span. Use periodic noise for strips crossing the wrap and matching samples at u = 0 and 1. Inspect the very thin rim at game resolution for a seam or dotted aliasing. Preserve transparent, premultiplied, double-sided rendering with depth test and no depth writes. The working defaults have HDR core (1.55, 1.22, 0.62), body (1, 0.63, 0.055), tail (0.90, 0.34, 0.012), dust cover 0.85. Start with these linear parameter values and inspect in daylight before adding glow.

**Placement.** In `sunwheel/part.ts` follow the avatar until 0.27 s. Then freeze the origin, conform the ground mesh to sampled heights plus 0.03 m and reveal its slot. Position the air layer 1 m above the feet with a 0.035 rad lean and terrain contributions limited to ±0.12. Use the actual `Grip` and `Blade tip` joints for the charge. Set `armed` only if both resolve and the body is still casting. Track an available hit point to 60% of target height through 0.03 s after the blow, gate with `struck`. Here the flag reflects a selected target. Damage confirmation has a separate owner. Guard a late first sample in any adaptation. The inspected code sets `hit` only before 0.39 s but the flash shader accepts a strike through age 0.20 s (game time below 0.56 s). On a first sample at 0.42 s, initialize the point from this target or suppress the flash to avoid a previous pooled position. Dim the caster’s screen to at most 0.66, flatten grass over 3.4 m and light nearby surfaces using the stage pool. Verify attack reach independently. In the current checkout `data/village/bestiary.json` gives Wide Swing a 3 m primary range and a 3.4 m area. In `server/src/adventure/orders.rs`, `aim` validates the primary and admits up to three more eligible, visible enemies already fighting, with height and lag tolerances. This was a separate gameplay decision. The show owns the primary flash and `src/creatures/hunt.ts` routes confirmed secondary hits to the ordinary blade flash. The lab's extra dummies appear only for `storm`. For a request to hit everyone, test five or more engaged enemies, a neutral bystander, an occluded enemy and the radius boundary on the server. Check actual damage and compare cost and cooldown against Clear the Room. Report the cap explicitly if it remains.

## Capture a comparison

These are readability checks in stock lab views. To match the original camera, use the fitted projection and timing notes in the [field guide](field-guide.md).

```sh
node --experimental-strip-types tools/vfx/sheet.mjs --action bell --times .30,.42,.50,.55,.85,1.2,1.5,1.8,2.3 --view 208:12:6.4 --light Night --frames --out output/knock.jpg
node --experimental-strip-types tools/vfx/sheet.mjs --action line --times .233334,.316667,.35,.366667,.45,.60,.80,1.183334,1.5 --view Wide --light Shore,Night --frames --out output/gold.jpg
```

Compare like beats. Inspect the full 360° silhouette, ground contact, character readability and the last frame after each layer should die. Check the [workflow](workflow.md) before trusting a regression score. Use separate shots of Wide Swing, Clear the Room and a normal slash to prove the intended action changed. Share visual deviations, verified timing and measured renderer deltas separately.

## Inspect the actual timing code offline

The [bell curves](../assets/bell-beats.ts) and [sword timings](../assets/sunwheel-beats.ts) are snapshots of the two `beats.ts` modules. They contain no engine dependencies. In the skill directory run this on Node 22.18+ to check how age and gesture time differ. Use current game values if the checkout has moved on.

```sh
node --experimental-strip-types --input-type=module <<'JS'
import * as bell from './assets/bell-beats.ts'
import { beats } from './assets/sunwheel-beats.ts'
for (const age of [-bell.FALL, 0, ...bell.WAVES, ...bell.BREAK, bell.STUN].sort((a,b)=>a-b)) {
  console.log({gesture: age + bell.CONTACT, age, height: bell.height(age), radians: bell.lean(age)})
}
console.log(beats)
JS
```

At gesture 0.59 s the bell is 0.09 s past impact, at the top of its small rebound and emitting its first wave. At the same gesture time the sword ring is about to close. Using a single normalized clip fraction for both poses would lose that distinction.
