# Start from a failure

Choose a symptom and follow its link for the diagnosis. The middle column gives a short instruction to add to a task. Adapt it to the requested scope. The last column tells you what evidence would settle the question. When the player reserves testing, give them that check and label the outcome unverified.

[Review and delivery](#review-and-delivery) · [Gameplay](#gameplay) · [Characters](#characters) · [Motion and effects](#motion-and-effects) · [World and story](#world-and-story) · [Full directory](README.md)

## Review and delivery

| What went wrong | Instruction to reuse | Evidence to look for |
|---|---|---|
| [The review opened an old build](working-locally/SKILL.md#common-mistakes) | Name the checkout, listener, world, save origin and requested stopping point. If I ask to test it myself, end the background checks too. | The handoff leads to the requested place on the intended build and says what remains untested. |
| [An attractive study used the wrong source](generating-references/SKILL.md#common-mistakes) | List each approved input and its role, including what to leave out. Check the actual submission against that list. Show me the requested stage before moving on. | The selected variant and the submitted inputs agree. A HUD-only capture preserves the actor, pose and camera. |
| [The FPS number improved but the first hit still hitches](profiling-performance/SKILL.md#common-mistakes) | Prove the probe fires the intended action. Compare the same cold approach, first contact and repeat under matched weather, refresh and load. | The event actually plays. Program counts and frame timings cover the first draw as well as the steady loop. |
| [A distant player pays for the whole city](streaming-places/SKILL.md#common-mistakes) | Trace one placement from its ID to its asset and owner. Start in another region and follow the real arrival route. Include the far view and first reflection. | A normal start shows the expected requests. Expensive local resources wait for arrival and draw unseen before display. |
| [Both services answer but the world never opens](spacetime-networking/SKILL.md#common-mistakes) | Inspect the analogous [BitCraft code](https://github.com/clockworklabs/BitCraftPublic) first. Compare the served bindings with the active module, required views and world revision before changing reconnect behavior. | Identify the first failing subscription or join. A reconnect on the intended account restores the expected state. |
| [Peers freeze while the camera stays smooth](multiplayer-movement/SKILL.md#common-mistakes) | Trace one actor from input through simulation, publication, receipt and displayed movement. Count holds and jumps in the same interval. | The evidence separates missing samples, delayed arrivals and a stalled display. Record whether actors were rendered. |

## Gameplay

| What went wrong | Instruction to reuse | Evidence to look for |
|---|---|---|
| [The new screen loses a working control](recreating-ui/SKILL.md#common-mistakes) | Inventory actions, shortcuts, disabled states and focus before drawing. Map every retained control to a real handler. Compare the same state at the same crop and width. | The action, close path and return to movement work. A strict canvas-only request includes the first visible boot frame. |
| [E opens a conversation instead of picking up an item](interactive-items/SKILL.md#common-mistakes) | Resolve the display name to the village ID. Check the speaker schedule, height, walls, quest phase and E priority at the reported time. | The survey flags possible overlaps. An actual press at that spot advances exactly one intended action. |
| [An attack works only when standing idle](combat-and-progression/SKILL.md#common-mistakes) | Trace the binding, target, action window, rejection and queued input through a real transition. Preserve neighboring moves. | Show which input was accepted, when the strike landed and whether damage and cooldown happened once. |
| [The craft lands sideways or the pilot slides](building-transport/SKILL.md#common-mistakes) | Separate route heading from parking yaw. Review the approach, deceleration, final turn and stop from outside with the pilot visible. | Different routes keep the actor in the cockpit through turns and produce a usable exit on the ground. |

## Characters

| What went wrong | Instruction to reuse | Evidence to look for |
|---|---|---|
| [Residents share one face or wear the wrong bodies](creating-npcs/SKILL.md#common-mistakes) | Inventory every role, including children, pilots and background workers. Follow one identity from its recipe through the baked roster, portrait and schedule. | The same person appears at the right place, time and distance. Occupation and age read without a label. |
| [A new body destroys the selected look](shaping-bodies/SKILL.md#common-mistakes) | Change only the requested shape. Preserve the approved face, hair and wardrobe. Compare front and profile and return the preset to neutral. | Check side depth, neck, deforming joints, tissue and reset drift on the destination rig. |
| [The portrait matches head-on but falls apart in profile](sculpting-faces/SKILL.md#common-mistakes) | Match angle, crop and eye scale. Compare the clay shape before paint and inspect the jaw, lids and temple transition in profile. | A real side view and a blink separate volume, texture, pupil alignment and lid motion. |
| [Hair reads as a bundle of bent strips](making-anime-hair/SKILL.md#common-mistakes) | Start on the intended wearer with one connected unpainted mass. Trace the arcs and gaps in two projections, share borders to the split, then curve both edges of each tip. | Check a third angle, portrait wireframe, scalp coverage and stability at rest. See the actual cut at the intended detail level. |
| [A good front hides the wrong back or swollen toes](fitting-garments/SKILL.md#common-mistakes) | Show one front, side and rear fit before multiplying it. Compare the same stocking in light and dark dyes. Keep each accepted shape separate from its color choices. | Isolate outline, lining and geometry. Check the closed toe and the actual equipped outfit in the requested viewer. |

## Motion and effects

| What went wrong | Instruction to reuse | Evidence to look for |
|---|---|---|
| [The performance is missing frames](human-mocap/SKILL.md#common-mistakes) | Preserve the complete approved take. Audit first and last frame, shot boundaries, ramps and actor tracks before sending the solve to the requested machine. Keep the gameplay edit separate. | Match source time, solve, retarget and installed clip at contact. Show skips explicitly and check which action actually plays. |
| [The horse floats even though the fit scores well](animating-animals/SKILL.md#common-mistakes) | Keep the exact donor, transfer, solved proxy and retarget on one time axis. Inspect stance and slip separately for each hoof at gameplay speed. | A missing contact pair stays unknown. Review the moving floor, both sides of the saddle and turns before claiming a planted gait. |
| [The correct-looking effect replaced the wrong action](authoring-vfx/SKILL.md#common-mistakes) | Map the requested binding to its move and saved project first. Give the Claude artist the approved clip and contact map. Keep adjacent skills intact. | Compare the installed result and source in synchronized video at normal speed. Reopen and edit a layer in NixieFX. |
| [An approved sound is missing in play](integrating-sound/SKILL.md#common-mistakes) | Tie each audition to the selected recording, remove rejected inputs, then trace the exact file through the location, built output and playback trigger. | Report present, decodable and heard separately. Recheck the first gesture and what stops on leaving. |

## World and story

| What went wrong | Instruction to reuse | Evidence to look for |
|---|---|---|
| [A wet road turns bronze](authoring-textures/SKILL.md#common-mistakes) | Freeze camera and weather. Separate base paint, roughness, normals and reflection breakup. Check the real repeat distance before repainting. | Compare a dry control and moving glancing view. The changed channel accounts for the fault. |
| [A dry landing is blocked on the server](shaping-terrain/SKILL.md#common-mistakes) | Sample the same X/Z on both generated surfaces and across the first step in each direction. Check any grade, deck, water or cutout before tuning movement. | The sampled heights and effective floor agree within the game’s tolerance. Matching revisions alone leave this open. |
| [The district looks right only at one hour](weather-and-light/SKILL.md#common-mistakes) | Check the local climate at its center, boundary and outside, by day and night. Keep weather, surface wetness and lighting as separate observations. | The intended exception persists across time and elevation. Compare the same clothed actor and a neighboring district. |
| [A familiar city feels backwards](building-cities/SKILL.md#common-mistakes) | Mark the real approach, primary gate, first contact, major axes, scale and landmark order before dressing a single street. | Walk from the actual arrival. Repeat from above and find each distant structure at its physical location. |
| [New buildings look like the old boxes at a distance](modeling-scenery/SKILL.md#common-mistakes) | Inventory every placement of the old family. Match the approved outline and materials across near, simple and horizon meshes. | Compare the same approach through each switch. Check remaining older neighbors, stairs and visible supports. |
| [Windows reveal empty or stretched rooms](furnishing-interiors/SKILL.md#common-mistakes) | Follow the same furnished room from the opposite sidewalk, at an oblique angle, through the door and looking back out. Keep real balconies visible. | Furniture, openings, lighting and perspective agree through the handoff. The route from curb to upper floor is traversable. |
| [A well-spaced hunt is still impassable](designing-quest-routes/SKILL.md#common-mistakes) | Measure occupied area, approach, return and target-to-target paths. Include unlucky drop counts, fences and trees that can regrow. | Survey the regenerated route. Check movement between targets and the handoff to the correct speaker through the correct gate. |
| [A quest pitch is mistaken for a playable chain](writing-quests/SKILL.md#common-mistakes) | Map each promise to a compiled job, starter, objective, refusal branch and return. Check speaker knowledge and journal state in both orders. | A new character can find the starter. Later dialogue respects earlier decisions and the reward is granted once. |
