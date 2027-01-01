# Controls, fit and live movement

## Which surface changed?

| Surface | Actual owner | What follows a change |
| --- | --- | --- |
| Editable shape | Python plan, `build.py`, `player.py` or `export.py` | Regenerate each affected target. A change to paint or simplification also needs the relevant bake and pack. |
| Editor colour and motion | `characters/editor/parts/hair.ts`, `characters/hair/index.ts`, `swing.ts` | Style, roots and tips are person choices. Swing controls persist separately as preview preferences. |
| Baked player | `characters/hair/springs.ts`, `characters/editor/bake.ts` and `characters/game/chains.ts` | Rebuild player bakes for changed spring generation or weights. A pure runtime integration correction only needs the updated code. |
| NPC | `tools/characters/hair/export.py`, `tools/characters/clothes/npc_head.py`, `characters/npc/person.ts` | Rest geometry, head fit, dyes and ordinary skeletal weights. No independent swinging lock chains. |
| Character maker / world | `src/player/people/People.ts`, `Hairstyles.ts`, `Body.ts` and the baked model | Verify the selected style key, the actual loaded file and whether the current distance level runs physics. |

## Character Lab controls

To inspect coverage, open **Anatomy inspector → Final** and use the independent **Clay** and **Hair** preview switches in `characters/editor/anatomy/index.ts`. Choosing **None** changes the recipe. The preview switches persist locally. `characters/look.ts` hides the hair group and skips its shadows while hidden, then restores normal appearance for exports. If a card is selected and the head looks bare, check this switch before regenerating anything.

The Hair page includes style cards, None, a colour preset and separate Roots and Tips fields. `person.hair` chooses geometry. `person.colours.hair` and `hairTip` override the palette in `styles.ts`. Choosing a preset sets both. A root-only override with no explicit tip allows the material to lighten and warm the tip automatically. Resetting colour removes overrides. In the editor shader tip influence reaches .6 through a smooth transition toward the ends. A study tint, a character maker tint and editor root/tip controls are different mechanisms.

The Swing group uses `previewGroup` keyed by `rivetland.characterLab.hairSwing`, with normal 1 and range .3–2.5 for all three. Changing it applies to the worn instance, saves the preview group and wakes drawing. Switching styles reapplies it. Reset restores all three to 1. Avoid writing these values into saved character recipes.

| Label | Internal field | Action when tuning |
| --- | --- | --- |
| Springy | `stiffness` | Solver rate scales by the square root. Raise when a lock takes too long to return. It changes the response frequency as well as perceived resistance. |
| Calm | `damping` | Multiplies the loss term. Raise to remove overshoot after a stop, lower to let a soft tail finish its arc. |
| Air | `air` | Scales aerodynamic drag in the editor. Wind speed is separate. Check it on a constant-velocity walk as well as a stop. |

Start at 1/1/1, use the same motion and angle and change one dimension at a time. Separate late return from overshoot by observing the first arrival at rest and the next excursion. A high-frequency jump during a static pose warrants an attachment or time-step investigation. If implementing a new preview control, follow the existing apply/save/wake/reset path, reapply on newly loaded instances, reload the same origin and verify the saved person stays intact. No current editor slider reshapes bangs, parting or length. Edit [guide curves](curves.md) for those. For an actual game motion change inspect the baked solver before choosing values.

## Fit to the wearer

`characters/hair/index.ts` reads `hair.json` for point count, index counts, head reference and chain descriptors. In `hair.bin` each data stream is contiguous. For n points the layout is float32 position (3n), float32 UV (2n), signed normalized int16 normals and tip share (4n), uint8 joint IDs (4n), uint8 weights (4n), then uint32 near, middle and far index lists. Expected bytes are `36*n + 4*sum(lists)`. `lists` counts indices, so divide by three to report triangles. The generator normalizes integer weights by returning the rounding remainder to the strongest influence. Joint IDs must fit in a byte. The generator also asserts fewer than 65536 points.

For a gap after a face edit, compare the kit's `skull.bin` with `skull()` on the neutral target head in the same head-joint space. In `characters/hair/skull.ts`, `between` measures target radius minus source radius wherever both grids have skin, treating ears separately. A larger rear skull needs outward motion. Trace the failing point through `along`. Switching back must start again from the original positions.

In `characters/editor/parts/hair.ts`, changing `face.head` or the face shape calls `onHead` and clears `fitted`. A body change also clears `fitted`. The editor fits against the current head and rig, settles, then resolves clothing coverage and updates after the pose. Check the rear, profile and a moving turn. If only one outfit fails, inspect its shoulders, collar and coverage samples first. Hardware is skipped and a high collar should not push short hair into the skull.

For the NPC, `export.hung` places head, neck and chest indices 7, 6, 5 with increasing lower-body attachment below the crown. Neck involvement begins about .20 m down and chest about .27 m, reaching the chest by .39 m. Validate equivalent bones if the template changes. `follow` ties adjustments to the actual drawn face. A changed body kit can invalidate these bindings even when the old hairstyle still loads. Check a narrow, broad and bent frame, a smile, hats that compress hair and clips fitted to a particular cut.

## What a baked player carries

The hero bake stores rest geometry, joints, skin weights and spring parameters. Turns, stops, collisions and wind drive the swing live. For a report of strange motion, start with the file the wearer actually loaded. Compare its `hair_` bones and parent links against the authoring chains in `hair.json`. A correct editor preview can still tear after export. `tools/characters/hair/clip.js` is an early NPC lab experiment that moves points with a trial spring. Use the real hero solver to judge player movement.

1. `player.py` extracts center paths from tip-bearing shells. It begins the free segment below .12 m from the bare crown if at least .02 m remains. Scalp, dark ties and shells that end in ties have no such chain. Each loose tail or braid uses its own centerline. A short continuation starting within .03 m of a longer free body's end can join that chain. Position the tassel root deliberately.
2. Authoring chains use roughly 35 mm per link with a 2–11 clamp. Shell weights interpolate between lock centers and then fade toward the owning lock approaching the notch, over construction-coordinate y=.56–.70. Check that the two halves of a center lock agree. This fine representation is distinct from the exported game bones.
3. In the hero path, `chainSprings` builds the longer locks first. A long style keeps one chain per hanging lock with roughly .10 m per link clamped to 1–4. The short-style case with chains but none longer than .45 **head units** uses one `hair_short_1` joint, frequency 2.4, damping .75 and .013 m limit. The older `fewSprings` path groups locks and is unsuitable for a hero branch diagnostic. Verify which flag the exporter actually used.
4. An airborne root at least .66 head units from the origin can attach to another longer chain when close to a non-root sample, within .25 head units. `branch` returns the parent and distance fraction. A shorter curl that remains rigidly near the head during a turn often missed this selection. Inspect serialized parent names and distances first.
5. `surface` merges coincident points across UV seams using rounded positions and builds adjacency over all three index sets. Fourteen smoothing rounds share half of each point's influence with its neighbours. Keep the four strongest shares above .004 including head influence, renormalize and leave the residual on the head. Without this transition, adjacent vertices on one sheet can be pulled by unrelated joints.

## Live solver invariants

In `characters/game/hero.ts`, `settle` sets the pose and updates matrices before soft motion and chains. Physics must be enabled and `level < 2`. A far model at rest is intentional. Keep runtime work off distant NPCs. For a close player in `characters/game/chains.ts` preserve these invariants.

- Cap elapsed simulation time at .05 s. Split a displayed frame into equal substeps no longer than about 1/120 s, two at 60 Hz and four at 30 Hz. Interpolate root turn and body capsules throughout. Irregularly carrying leftover fixed steps to the next display frame can visibly alternate too much and too little motion.
- Initialize the roots and previous pose on reset and large jumps. A non-branch root moving more than .4 m in a frame triggers a fresh state. Carry about .8 of ordinary hair root translation and .97 for short hair. Lower links retain more world-down orientation. Keep upper links close to the knot.
- Solve parents before their branches. A branch takes its root from the **current parent link**, including its rotation. Save its previous branch root, follow the parent, then apply that substep's full root change. Only unbranched roots start from the body transform and distribute that frame's change across substeps. Replacing a branch root with a head-relative point at a frame boundary injects motion even when the wearer stands still. Increasing damping hides the cause.
- Neighbouring compatible hair links within about .06 m share deviations from goal and velocities. The solver uses `.5 * (1 - exp(-40*h))`. This dissipates relative motion. Forcing a fixed spatial separation fights body collision and fixed link lengths and can add a tremor. Do not delete the links to cure a branch initialization error.
- The implicit step uses target, damping and wind, then a limit on deviation. Two rounds project out of the interpolated body capsules and restore segment length. Rest clearance is measured on the worn figure. Check chest, upper arms, back and raised shoulders while turning. Distinguish a defect inside a rigged rest pose from a collision introduced during motion.

## Smallest discriminating validation

**Static attachment.** Start with the affected bake. From a trusted game checkout with Node 22.18+ and dependencies installed, set `HAIR_SKILL` to this skill's folder. Run [at-rest.mjs](../scripts/at-rest.mjs) with one complete, uncompressed lab bake. No browser or export is needed.

```sh
node --experimental-strip-types "$HAIR_SKILL/scripts/at-rest.mjs" output/character-lab/baked/main-loose-pigtails/hero.glb
```

The helper uses the checkout's `Chains` and reads its internal link endpoints. It holds a 10° forward head tilt with wind off, settles for three seconds and reports the largest frame-to-frame displacement over two seconds at each rate. Check **branch count** first. Zero branches cannot test branch attachment. The model uses the baked Body and Face, without separate clothes, figure edits or animation. A previous branching fault moved pigtails about 181 mm per frame at 30 Hz while a turn looked plausible. The corrected static measurement in the project notes was below .1 mm. Compare like conditions and treat this as an example. If the isolated rig is stable, check the actual outfit, wind and pose before changing the solver.

**Dynamic continuity.** Run, turn sharply, reverse, stop and settle. Scrub a side view and a rear view around peak reversal. Match the playback and capture rates. For a solver investigation, start with a single failing style in a small replay of `Chains.step` using its actual joints. For each distinct nondegenerate edge calculate its posed length divided by its rest length using the same LOD, then locate the worst triangle and inspect the surrounding area. Record the near-zero rest exclusions and absolute changes too. Historical comparisons in `docs/characters/hair.md` dropped from 6.5× to 1.4× for a bob and 11.7× to 2.8× for long waves. Observed improvement is not proof that all stretching is gone. A remaining localized spike indicates a discontinuous weight, missing branch, mismatched duplicate or anomalously tiny rest edge.

**Cost and loading.** Record the actual baked triangle counts, visible draws, decoded buffers and compressed file bytes separately. The documented isolated chain timing of .02–.05 ms per person in Node is a prior reference only. Measure representative moving players under equivalent load for a performance claim.

`People.ts` loads a base model per body. Keep alternatives on demand and the last complete look visible during a switch. `Hairstyles.fetch` shares an in-flight load. `take` and `give` count wearers and `sweep` evicts an unused entry after 60 seconds. Missing files can leave the original hairstyle visible. Confirm the requested file actually loaded and that tint, outline and scalp still match in the world and portrait. For lifecycle changes run `node --experimental-strip-types --test tests/hairstyles.test.ts`. Verify switching, a second wearer and release of the last one.

For shared rendering changes compare loaded program count and loading time on the same build settings. Exercise first appearance, switching, level changes and a real fight with the warmed game. Existing hair should use existing variants. Record any increase or visible hitch. A solver-only fix does not justify rebuilding untouched assets. A static board or cache unit test does not verify the solver.
