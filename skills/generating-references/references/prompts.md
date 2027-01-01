# Prompts by job

[A. Player approach and a matching model sheet](#a-player-approach-and-a-matching-model-sheet) · [B. Critique → repaint → recapture](#b-critique--repaint--recapture) · [C. Outfit, head and hair](#c-outfit-head-and-hair) · [D. Make a tile and registered maps](#d-make-a-tile-and-registered-maps) · [E. First bell study for Muse 2](#e-first-bell-study-for-muse-2) · [F. Golden sword correction pass](#f-golden-sword-correction-pass) · [G. Animal motion and mechanical props](#g-animal-motion-and-mechanical-props)

These are portable rewrites of working briefs. The cited files contain the project versions. Keep the ordered media roles and measurable constraints, then substitute the requested subject and established art direction. Names in this guide describe the job. Leave those names out of a prompt unless they are meaningful to the model.

## A. Player approach and a matching model sheet

Pattern from `docs/concepts/goon/gate.txt` and `docs/concepts/highgate/props.txt`. Start landscape at 2K where available. Give the first request a blockout approach and a local style painting. Use the selected output as input 1 of the second request. Keep common nouns for props so a modeler can count the results.

**Approach**

> Image 1 sets the road, viewpoint, wall footprint and clear width of the entrance. Image 2 sets the rendering and materials. Paint the view of an approaching traveler at eye level on the dusty road in late afternoon. The masonry wall rises nine metres. Two stepped cylindrical towers frame a high arch. A riveted steel gate hangs halfway up, leaving the road open. Put a large bronze moon relief just above the arch. Run dark unlit glass tubing along the ribs. Give the wall real buttresses and an accessible watch walk. Warm brick, pale plaster, oxidized teal seams, broad stepped light and shade, thin dark ink along silhouettes. Keep the tall entrance readable even at thumbnail size. Place is empty of people. Use pictograms only. No captions, brands or game interface.

**Separate objects**

> Image 1 supplies the gate’s materials and shapes. Image 2 supplies the drawing finish only. A 4-column by 3-row sheet on an even pale gray background, twelve complete isolated objects, each centered in its own region with open space between silhouettes and all parts visible. Row one has a brass lantern, a curved street pole, a moon relief and a signal horn. Row two has a chain bollard, a cast-iron bench, a planter and a hand cart. Row three has a copper valve, a crate stack, a gate winch and a blank direction post. Near orthographic three-quarter views, consistent light from upper left, solid beveled edges and obvious mounting points. No frame, lettering, dimension lines or scenery.

Check the road axis and silhouette at actual camera height. For the sheet, count unique subjects and inspect edges at full size. Isolate a missing winch in a separate request with a physical size and 8% margin. A scale comparison across differently sized sheet cells is unreliable.

### Two views of one location

Start on the ground. Attach the actual approach, north-up plan, relevant region painting and finished in-game style sample. State which picture fixes the camera, which fixes the site and which is for finish only. Keep the slope and entrances. Give the painter freedom to design the roof profiles, porches and work areas. A tight repaint of a rectangular blockout often returns the same boxes.

Next, attach the wider oblique capture, the plan and one to three ground paintings in that order. Name the facing of the camera and the front-door notation on the plan. For an east-facing camera, for example,

> Keep the angle and crop of image 1. Its top points east and its right side south on the north-up plan in image 2. Every short red mark on the plan is a front door. Keep the same buildings, count, orientations, road junctions and terrain. Identify the market by the curved roof in image 3 and the workshops by the paired chimneys in image 4. Show how a cart can turn between them.

For a separate layout proposal, attach that faithful overhead painting last. Allow regrouping or rotation while fixing entry roads, grades, building count and the landmarks the user wants preserved. Compare proposed moves with real clearances, update the draft plan when authorized, then photograph the same angles again. Show each round. In `skills/polishing-a-location/scripts/compose.mjs`, `--print` lists ordered inputs and prompts without submitting. A fresh normal run sends one job per ground view plus both overheads. Submit separately for a ground-only review.

### Translate the brief into visible choices

- **Local character.** Give the place a region, era and dominant influence. Point to a physical colour sample, such as faded container red on a winter worksite. Snow alone implies no festive decorations. For blunt military power, show a narrow inspection lane, steel shutters and imported surveillance gear. For uniforms specify the job, amount of accent colour and excluded motifs. Compare both ranks at the gate.
- **Inside and outside.** Specify upkeep, use, access and occupancy independently. A prosperous underground club can have intimate lighting and daring adult stagewear on well-kept premises. Show the equipment that distinguishes the business. Check private doors, sightlines and the same host on each side of the window. For [interiors](../../furnishing-interiors/SKILL.md) pair the measured plan and current prop library with the new study. Draw door types, stairs, landings and lift stops where they actually fit.
- **Focus.** For a garden lost behind a planter, paint two shallow furrows and a single bowed rail on the actual field screenshot. Keep the approach open. For a proposed symbol, explain its in-world meaning, separate the shapes and test readability at player distance through a change of detail level.
- **Walkable shapes.** Preserve the paths and tread heights. Show rounded stair noses, open rails and grain that follows the timber. In a cave, mark where the roof narrows and rises and where the subject first appears. Draw the entrance and chamber in section. A rectangular collision envelope can sit behind irregular visible stone.

## B. Critique → repaint → recapture

Pattern from `tools/goon/improve.mjs` and the paired passes in `docs/concepts/highgate/passes/`. Keep the original aspect ratio. Run the critique separately from the image edit. Replace the example faults with verified observations.

**Critic**

> Review the actual game capture against the selected target. Name the six most visible defects in descending order at player distance. For each give its screen location, visible evidence, a likely cause, a competing explanation and a cheap distinguishing test. Separate missing shape from weak material response, exposure, shadows or glow. Preserve the camera, layout and route. Omit anything you cannot see.

**Painter**

> Image 1 is the exact game frame to improve. Image 2 is the approved local architecture. Image 3 sets the clean ink and separation of light from shadow. Repaint image 1 at the same resolution. Keep the camera, crop, stairs, doorways, road edges and building sizes fixed. Make the thin canopy read as heavy copper over a real beam. Give the upstairs windows deep reveals, quiet the repeating plaster streaks, and separate the warm lamp cores from the blue-green air so the dark wall still reads between lamps. Keep all changes constructible in 3D. Preserve the time of day. No additional floors, people, writing or overlays.

For a room, replace road edges with circulation lanes and door swings. Use that room's own exterior plus one approved interior. Inspect image alignment before ranking the changes. Compare a fresh actual game shot with the proposal, using the same exposure and camera.

**Choose the scope of the edit**

- **Softer surface.** Keep the character silhouette, muscle volume, pose, skin tone and camera pixel-aligned. Reduce only the dark lines between muscles. Use a broad, soft transition through each hollow. Compare contours before using the result as a shading target. A repaint cannot tell you which shader input caused a dark line.
- **New construction.** Keep the site, footprint, approach and scale. Replace the entire building with a timber country chapel, a narrow steeple, pitched roof, siding and side hall. Show the new rear, entrance and interior from the same design. Retire sheets derived from the former building before sending any to the modeler.
- **Distant landscape.** Measure landmark size on the selected render. A small airship might span 4% of frame width. Leave the foreground open and cluster buildings near the horizon. For a character-free opening, remove the cast, specify the new palette and reserve space for a separate logo. Show both clean art and finished lettering at final size. Check what the image and headline imply together. Keep changes to copy on the selected artwork.

## C. Outfit, head and hair

Pattern from `tools/characters/clothes/views/`, `tools/characters/face/drawing.txt` and `tools/characters/hair/heads.mjs`. These requests require a real render of the chosen rig. A sheet alone cannot determine topology or hidden seams.

**Back from the approved front, then profile from both**

> The first picture is the approved front of the same clothed adult mannequin. Rotate the camera 180 degrees to see the back, heels and back of the head. Keep the T pose, framing, boot line, straight arms and waist-height long lens. Carry the waist seam, hem, cuffs and belt around level with their front heights. The left hip pouch stays on the wearer’s left. The jacket back is a continuous panel with its hood resting behind. Front buttons stay on the front. Even studio light on a plain gray ground. No labels.

> Image 1 is front, image 2 is back. Show the wearer’s left side exactly in profile, facing the left edge. The lifted left arm points at the camera, with the hand foreshortened over the shoulder. Preserve the boot line, collar height and distance from chest to fabric. Show precisely where front and rear panels join. Same camera scale and background as image 1.

**Registered face drawing**

If the task is likeness, use the clay view for shape, the neutral textured portrait for features and the stylized image for the final finish. Compare front and profile at the same expression with hair clear in neutral light. For a cast, draw distinct profiles for [fitting to the shared topology](../../sculpting-faces/SKILL.md). Stretching a single face changes scale more readily than identity.

For body edits, lock the approved face, hands, pose and framing. Label any provisional donor. For fashion, attach authorized originals directly. Check the inherited prompt and any intermediate guide for changes to silhouette, era or attitude. A short direction often suffices.

> Keep the same adult performer, supplied pose and setting. Use the other pictures only for cropped layers, swept hair, makeup and stage styling. Preserve the jacket’s asymmetric cut and the confident expression.

> Image 1 supplies this adult character’s head, features and neutral expression. Image 2 supplies only line quality and shading. Paint directly over image 1 with every contour fixed. Keep eyelid margins, mouth corners, nose base, ears, neck and head outline at the same pixel coordinates. Use a thin brown lash line, a quieter upper fold, two gentle lip tones, a small lip highlight and a delicate shadow under the mouth. Preserve all facial proportions. Plain background and even light.

**Hair on a four-view template**

> Keep image 1 as a 2 × 2 sheet with four unchanged views of the same head. Image 2 supplies only the selected haircut. Draw the same hair across all views with a visible part, broad flowing locks and a compact curved perimeter. The longer lock covers the wearer’s right temple and stays on that side when seen from behind. Keep the scalp, eyes, ears, collar and panel positions fixed. Broad, grouped shine follows the curve of each lock. Leave the original lighting and background intact.

Check front/back landmark heights, profile handedness, and continuity of the part and tips across all views. Overlay the face image at partial opacity. If eyelids or mouth moved, re-register before any projection. Pass to [garments](../../fitting-garments/SKILL.md), [faces](../../sculpting-faces/SKILL.md) or [anime hair](../../making-anime-hair/SKILL.md).

## D. Make a tile and registered maps

Adapted from `tools/art/maps.mjs`. Use a square 2K study, one image per pass. Review the tile before spending on auxiliaries.

> Extract only the masonry between the gate and the tower from image 1. Paint a four metre square in straight front view, edge to edge. The left edge continues into the right, the top into the bottom. Dry diffuse colour under uniform neutral light. Broad painted stone faces with a few worn corners, quiet joints and no unique repeated stain. No perspective, ambient shadows, glints, objects, signs or borders.

Feed the chosen albedo into each separate request. Start with “Keep every edge and joint at the exact same coordinates as this square, preserving the crop and opposite-edge continuity.” Append just one instruction.

- **Height.** “One grayscale height field. High surfaces light, recessed mortar dark. A pigment stain alone has no depth.”
- **Normal.** “OpenGL tangent normals, positive green up. Flat faces near RGB 128, 128, 255. Bevels follow the mortar joints.” Confirm the target renderer’s normal convention.
- **Roughness.** “Grayscale. Polished stone is darker, porous stone and mortar lighter. Describe finish independently of colour.”
- **Emission.** “Retain only self-luminous material in colour. Everything else is black, even reflected light.”

Check repeating seams, channel alignment and direction with oblique lighting before packing. A visually plausible normal map can still invert the relief.

## E. First bell study for Muse 2

The exact staged originals are `docs/character-fx/skills/prompts/take-3/knock.txt` and `knock-2.txt` under the same folder. The [shot briefs](../assets/shot-briefs.md) supply the second bell, golden ring and animal proxy prompts. For the initial bell request use a start still, impact material, ground cracks and blue-light crop. Request a 5 s, 16:9 study.

> Image 1 fixes the camera, swordsman on the left and pale training dummy on the right. Images 2, 3 and 4 define only the contrast at impact, torn ground and bright blue energy. A single fast overhead sword chop calls down one massive blue-black cast iron bell. As the sword lifts, tighten a round shadow under the dummy. By 0.55 s the front boot plants and the whole bell slams over the dummy. Briefly show the flared lip, worn shoulder bands and top loop as a dark silhouette against a cold flash behind it. Blue cracks spread low across the stone. Slabs rise and fall. Rock on the rim, first away then back with less force. Each tilt launches a thin transparent violet sound wave with a carved edge. Leave a beat of still air between pulses. Through 2.2 s break the bell from crown to rim in iron chips and floating blue motes. Return to a quiet guard for the rest of the clip. Keep one sword in the right hand, both boots, the whole bell and clear space above the loop in frame. Fixed tripod, crisp painted 3D game lighting, no cut, zoom or interface.

Reject a crop through the crown, a stretched descent or a complete loss of the weapon arm. For refinement use a wider start, impact and wave crops from the strongest own take, then ground cracks. The new crop order requires the revised prompt. Preserve the useful silhouette even if timing must be compressed. Send the original video with its measured frame numbers to the artist. Use [the runtime recipe](../../authoring-vfx/references/bell-and-sword.md) for actual contact and aftereffects.

## F. Golden sword correction pass

The original project prompt `docs/character-fx/skills/prompts/take-4/golden-swing.txt` requested a tilt that was later removed. Use the [horizontal gold sweep](../assets/shot-briefs.md) for a first proposal. If the original is already accepted with a flatter, faster correction, apply that correction directly during implementation. For an authorized retake, retain the same four inputs from the [CLI recipe](workflow.md) and adapt the corresponding timing paragraph.

> Wind back over the first quarter second. Sweep at waist level on a plane parallel to the floor. By 0.60 seconds the complete circle is visible, the leading edge already racing past its starting point. Hold the bright outline briefly before it tears from the inside outward. Keep the same white-gold core, fine outer rim and rolling dust, with no change of camera. Both boots stay visible. The broad sweep is gone by 1.2 seconds and only two floor rings remain, dissolving by 1.6 seconds.

Inspect the front edge and far side separately. A camera orbit can mimic a body turn. Compare stationary dummies frame by frame, and judge the body and the effect independently.

## G. Animal motion and mechanical props

For a limb-tracking study use the [tracking proxy brief](../assets/shot-briefs.md) with the authorized source video and a render of the actual simplified rig. Keep markers strong enough for tracking and finishes simple.

For an idle mechanical creature with no approved performance, use a clean isolated still. If a later take was selected for the curl of individual arms, pass that exact take and timed crops to the artist. Preserve the base and vary the arm timing independently where the donor was too symmetric.

> The central mounting plate stays fixed. Eight articulated arms move around it. Let one tip curl into a tight spiral while a distant arm unfolds from base to tip, pauses and reverses. Stagger the other pairs so their silhouettes change independently. Keep the body and mounting points rigid. Fixed camera and constant light. No new appendages.

Show the whole loop and a close view of the tips. Check mount drift, changing arm count and simultaneous mirrored motion again after joint and collision limits are applied. Inspect both sides of every segment boundary at speed. Use [animal animation](../../animating-animals/SKILL.md) for the capture and solve.
