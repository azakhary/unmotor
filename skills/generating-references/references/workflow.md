# Reference production

[Commission](#commission) · [Choose the capture](#choose-the-capture) · [Choose an available route](#choose-an-available-route) · [Image pass](#image-pass) · [Motion pass](#motion-pass) · [Review and handoff](#review-and-handoff)

Choose a path below. **Commission** establishes the deliverable. **Image pass** and **Motion pass** describe alternative ways to make it. **Review** turns the selected image or clip into implementation instructions. [Prompt recipes](prompts.md) are ready to adapt. [Field guide](field-guide.md) covers working examples and local video inspection.

## Commission

Read the latest brief and distinguish an exploration from a fixed design. For a game checkout, inspect `docs/README.md`, existing pictures and their matching prompt text in `docs/concepts/`, and the actual target in the game or lab when allowed. Verify the chosen version. A whole area concept can be approved while an individual prop is still undecided.

If testing a named method, read its procedure first. Put the permitted tools and excluded stages in the artist brief. A direct modeling trial may allow painted references while excluding external 3D generation, including an inherited sculpt. Hold inputs, time allowance and comparison views constant. Report any head start. When parallel work is requested, split independent studies while sharing one list of decisions, costs and queued work. Leave modelers waiting on a choice out of that queue.

| Decision needed | Inputs in priority order | Deliverable |
|---|---|---|
| Which direction to build | User’s subject, visual style, spatial limits | A few genuinely different labeled choices in comparable framing. Vary layout or silhouette before surface decoration. |
| How to improve this shot | Clean gameplay screenshot, chosen study, known-good rendering sample, concise critique | Same-camera repaint, ranked differences and recaptured result when building is in scope. |
| How to model it | Selected form, scale or rig template, missing-side evidence | Isolated object, front/back/side or overhead, material and part notes. |
| What texture to paint | Approved crop, coverage in metres, target UV convention | Tileable albedo first. Generate other maps from that exact albedo after review. |
| How it moves | Original start frame, optional ordered material crops or authorized motion video | Locked-camera clip, frame index, beat map, source limitations and handoff. |
| Whether a current result matches | Selected source and actual result, same view and phase | Matched comparison and named differences. No generation needed unless a repaint is requested. |

For each input, note **keep**, **ignore** and **how to check**. Separate framing, form, style, material and motion. If two sources disagree, use the user's latest specific direction and say which parts remain inferred. Inspect provided files visually. Verify the selected video, time range and list of required movements before any transformation. A good sample of one gait cannot stand for a requested full sequence.

Resolve the **destination** as carefully as the source. A skill name, current key binding, action ID and existing effect together disambiguate two circular attacks. A placement, floor and door distinguish rooms sharing an address. Check that the target is still current. A visual study of a new attack leaves the approved basic hits alone.

For a revision, write one line naming the approved base, exactly what may change, exceptions and the next review. For example, keep the light uniform as drawn, show the heavy version beside it with a vest and wider steel shoulders, leave the ordinary guards in the light version. Carry that line into the prompt, review captions and handoff. If a new source replaces one angle or part, retire the conflicting input there and keep the other approved parts. Give a specialist only the requested isolated component and its attachment dimensions.

Only use inputs eligible for the intended use and authorized for upload. Avoid unrelated interface elements, personal data and third-party identities in reference frames. Inspect the original before cropping. Preserve originals, use new names for derivatives and exclude prompts, generated boards, job logs and videos from runtime exports. A concept used to discuss form does not grant permission to distribute its source or use it as a texture.

## Choose the capture

**Playable photograph.** When the player wants to frame their own shot, preserve the requested session, avatar, equipment, camera height, zoom, movement and input. In Rivetland's developer console, `ui off` hides the interface and `ui on` restores it. A dialog can bring it back. For requested clear midday light, use `time 12` and `weather clear` before hiding the interface. Preserve the previous settings for restoration (`time auto` and `weather auto` for the shared clock). Check ordinary running and camera follow if testing is in scope. Wait for the user's chosen frame when they are supplying it.

**Repeatable study.** Reuse existing captures if the scene still matches. For authorized offline captures, see `tools/shots/README.md`. The tool controls the lens and player itself, opens headless Chrome and queues its own GPU work. Save the view name, eye, target, field of view, aspect, hour, weather, character preset and build. Reuse them for the result. Label a diagnostic preset separately. For instance, `npm run shots -- alder --only skyline --hour 16,21 --out output/shots/alder-study-01` takes two fixed views of the same skyline. Use a fresh output folder. Check that the intended models and furnishings have loaded. A planning view with haze suppressed cannot establish how the skyline reads in play.

**Location request.** Pair the marked overhead with an approach near eye height, set back enough to see what could fit. Reject foreground obstructions. For interiors first match X, Y and Z against the rotated building, floor elevations and room bounds. Keep the eye and line to the subject inside the room, clear of walls and furniture. Use two angles in a tight room before widening the lens further. `tools/boards/rooms.mjs` samples around the marker at 1.63 m with a 46–63° vertical field of view. Review ambiguous floors and exterior notes describing an interior by hand.

For a request board, include a legible close-up and the exact text with its public author. Keep the saved coordinates and disclose any staging. See `tools/boards/README.md` for the offline passes. For authorized updates, match existing entries by ID, fill missing views and verify the attachments, text and attribution on the destination.

## Choose an available route

- **Nano Banana** was used for reference-conditioned paintings, isolated props, turnarounds, screenshot edits, object icons and aligned map studies. Use the requested version through an authorized image interface that can accept the needed number of references in order. The same brand name can refer to different models. Record the actual selection. Use an ordinary image model only when the task permits another provider and it supports the necessary controls.
- **Muse 2 on Higgsfield** supplied the bell and golden swing studies. Use a connected model interface, its CLI, or the user’s chosen interface. The multi-image generation path treats the first image as guidance. Writing “first frame” in a prompt cannot guarantee exact pixel registration. For a strict start frame, check that the chosen model and mode actually expose that control. Happy Wan was considered as a possible fallback in the original exploration. Verify current capabilities, price and authorization before switching.
- **Existing video or stills** can be the highest-fidelity route for a measured reconstruction. Use them directly when the required angle, timing and subject are present. If the source is missing, a new generation is a proposal. Do not label it the original. A user-selected standalone tool may be used within its allowed scope.
- **Critique** can come from an artist, a second vision-capable reviewer or the same agent independently before looking at suggestions. An image generator does not need to perform this step. Avoid sending a private build to additional services without authorization.

Read the chosen model's current guide and tool schema before preparing the request. Check supported input combinations, order, duration, dimensions, workspace, credits and model-specific plan limits. If the user designated an integration or account, use it. Finding a configured key alone grants no permission. Keep secrets in the provider's authentication mechanism.

Distinguish preparing, uploading and submitting. An estimate can upload media too. Check the requested quantity, cost per job and total including segments, maps or authorized retries. Include jobs already pending. A free-only request excludes paid calls. A compute budget does not automatically cover video credits. If short, report available credits, minimum cost and whether anything was submitted. Leave upgrades, purchases and account switches alone without explicit approval. Keep the prompt and input manifest ready. Use an alternative only within the user's authorization.

## Image pass

### Reconstruct a project without its original generator

The reference implementation in `tools/art/nano.mjs` relies on an external adapter. Treat it as an example of the input contract. No external checkout is needed to follow this method. The portable request consists of an ordered list of images, text prompt, aspect ratio and requested image size. Use the chosen interface’s own input names. The historical wrapper expected a prompt file, at least one JPEG, PNG or WebP reference and a new output path. It saved a neighboring text prompt. Its common defaults were landscape 16:9 and 2K. A transport-neutral planning record can look like this, with no provider-specific credentials or links.

```json
{
  "study": "canal-gate-arrival",
  "take": "B02",
  "purpose": "repaint the approach without changing the walkable opening",
  "inputs": [
    {"file": "arrival.png", "role": "camera, scale, curb, gate width"},
    {"file": "gate-study.jpg", "role": "tower profile, surface materials"},
    {"file": "street.jpg", "role": "lighting and ink only"}
  ],
  "promptFile": "B02.txt",
  "requested": {"family": "Nano Banana", "aspect": "16:9", "size": "2K"},
  "state": "prepared"
}
```

Resolve these file names against the study folder. Before submitting, open the input thumbnails in that order. After receiving the image, record actual provider model, returned pixel dimensions, file format, generation status, and the user’s decision when given. Keep a provider job handle private for recovery. Do not treat this planning JSON as the provider API.

Where the game's configured adapter is available and authorized, the command below **submits one image**. Run it from the game root with the prompt and three images in `output/studies/canal-gate-arrival/`. The wrapper forwards repeated `--ref` arguments in order. It has no model selector or dry run. Confirm the model upstream and choose a fresh output stem for both the image and its sibling text file.

```sh
study=output/studies/canal-gate-arrival
node tools/art/nano.mjs "$study/render/B02.jpg" --prompt "$study/B02.txt" \
  --ref "$study/arrival.png" --ref "$study/gate-study.jpg" --ref "$study/street.jpg" \
  --aspect 16:9 --size 2K
```

### Optional still-image CLI route

If the requested Nano Banana version is available through the selected Higgsfield CLI, inspect its schema first. Some installations have used `nano_banana_flash` for Nano Banana 2. The example below applies only when that model is wanted. Check the returned display name. Do not use the alias as a shortcut for Nano Banana 3.

```sh
higgsfield model list --json
higgsfield model get nano_banana_flash
higgsfield generate create --help
```

For a single-image edit, save the prompt as `study.txt` with the authorized source `subject.png`. Confirm the model, image input and dimension defaults are suitable. Add any supported aspect and size arguments identically to the estimate and creation. Run the cost query only when upload is allowed.

```sh
higgsfield generate cost nano_banana_flash --prompt "$(cat study.txt)" --image subject.png
```

If that model, estimate and one submission are authorized, use a new output directory. For multiple images confirm that the adapter accepts repeated inputs and preserves their order before adapting this example.

```sh
mkdir still-01 && higgsfield generate create nano_banana_flash \
  --prompt "$(cat study.txt)" --image subject.png --wait --json \
  > still-01/job.json 2> still-01/job.log
```

Use the recovery rules in the motion section for the returned job. If the model or upload format differs, use the chosen provider’s supported interface and carry over the planning record.

### Build from large shapes to small ones

1. Attach the requested design and a compatible finish sample. Name what to take from each, including the specific panel of a regional painting. State the rendering style in each prompt too. In Rivetland, keep clean stylized ink, large calm colour planes, readable light and shadow, controlled accents and plausible construction. Use the [direction examples](prompts.md#translate-the-brief-into-visible-choices) to separate appearance, use and mood.
2. Follow [the two viewpoints](prompts.md#two-views-of-one-location) for layout. Derive facade, work area, occupants, individual props, rooms and night sheets from the selected plan and player-height picture. Give each interior its own exterior and state the room's purpose, defining furniture, finish level and open routes. Check the actual terrain and entrances. A tower on the horizon must correspond to a reachable location.
3. Select size by purpose. Try 16:9 2K for an approach or wide garment pose, square 2K for an object, four-view head sheet or surface, and portrait ratios for full figures. Inspect the returned dimensions and crop. For blur, compare texels per metre on the actual UVs against a neighbouring surface from the same camera. Upscaling a stretched swatch cannot reconstruct missing detail.
4. Test the direction on a representative pilot before scaling. Reject boxy guides if their silhouettes would make boxy models. For a [scenery rebuild](../../modeling-scenery/SKILL.md), pair each part study with its actual approach, dimensions, clearances and near and distant views. Check one built sample in context, including the transition to the road or ground. For a shared kit put each destination screenshot first and the same design second, varying ground cover and light. For distinct biomes vary relief, vegetation, weather and light across real sites. Compare the set at thumbnail size.
5. For isolated modeling input, give real dimensions, a neutral backdrop, even light, a near-orthographic three-quarter angle and about 8% margin. Preserve a useful floor or centerline. Ask for true profiles for asymmetry, mechanical contact points and hidden faces. Derive back from front, then both sides from front **and** back. Check marks in subject coordinates. Generated back details are proposed until accepted.
6. For textures, derive a flat dry albedo from the chosen surface. Remove perspective and lighting. Show it as a 2×2 repeat. Feed this same original to each map pass. Compare joints and edges at identical resolution before packing. Inspect map meaning and registration, then tile seams, mips and target lighting. The game’s `tools/art/maps.mjs` normally requests colour and three more maps in one run. If only the colour is authorized, submit that single image separately. See [authoring textures](../../authoring-textures/SKILL.md).

For batches, track item IDs, ordered inputs, prompt, model, settings, cost and status. Adapt concurrency to the live service. Some game scripts skip existing files by name alone. Check that each decodes and matches the current request. Use a fresh folder for a changed direction and retry only missing or faulty items within scope.

On a stop, halt affected dispatch, check pending jobs and preserve completed takes. Report what is still running. Apply the latest clarification to the scope of any restart. Correct the source prompt, templates and assigned briefs, then check a revised pilot. Retire withdrawn inputs from every active view and queue. Keep late results separate.

## Motion pass

### Assemble the shot

For several effects, first review actual action passages and verify the source, event and timestamps. Discard ads, intros and unrelated frames. Make a labeled board with short real-time loops. Describe one distinctive silhouette, material, movement and ending per skill. Five recoloured rings still read as one effect. Try palette changes on a copy and name which actions keep their colours. When the user wants to choose a mix, show these donors **before** generating and wait for the selection. Then build an original study from the chosen traits using only authorized inputs.

Use a clean neutral frame from the target lab. Put the whole actor, weapon and feet in frame, preserve distinctive landmarks and reserve space for the largest extent. Use one dummy for a targeted blow and multiple separated targets to judge an area effect. Choose leg and arm contrast for capture. State the number of participants, planted foot, handedness, support and final pose. Use static light except for light caused by the effect. Keep the camera fixed. Supply crops for texture or energy only when needed, with no competing camera, UI or figure. Reinserting a completed attack as a full reference once led to that exact still appearing in the middle of the generated swing.

For a motion transfer, check that the selected mode consumes the **actual video** alongside the marked rig image. Check the chosen file, aspect, duration, direction, start pose and movement order against the upload preview. An edit, a restyle and a continuation can yield different actions. If the source exceeds one job, record source start, exclusive end, overlap, retained frames and status per segment. Verify complete coverage without duplicate beats. Disclose omissions, including fades. A trial covers only its own interval.

If the user requests the transfer first, confirm submission before unrelated tasks. Report the source file, duration sent, coverage returned and any gaps. For a preview-before-training request, show a synchronized comparison over the requested range and keep training stopped until approval, including automatic restarts. Use only the designated compute environment and budget, even for a pilot. See [the motion transfer example](field-guide.md#motion-transfer-when-a-supplied-video-defines-the-action).

### Example Higgsfield route

These commands describe the CLI used for the original studies. Check the installed version and selected model before using them. An equivalent connector workflow is model discovery → inspect mode and accepted media → estimate → create one job → poll that same job → inspect the full result. No installation or particular provider account is bundled.

```sh
higgsfield model list --json
higgsfield model get muse_video_2_0
higgsfield generate create --help
higgsfield generate cost --help
```

For the golden swing, place the prompt in `golden-swing.txt` inside a private study folder with four approved inputs. The historical recipe uses five seconds and 16:9. A cost query can also upload inputs. Only use it when sending the inputs is allowed. Estimate with the same options as generation.

```sh
higgsfield generate cost muse_video_2_0 --prompt "$(cat golden-swing.txt)" \
  --duration 5 --aspect_ratio 16:9 --image start.jpg --image ring.jpg \
  --image sweep.jpg --image floor.jpg
```

For an authorized submission, use a **fresh** take directory. On a failure or timeout, inspect the provider job status before attempting another creation.

```sh
mkdir take-01 && higgsfield generate create muse_video_2_0 \
  --prompt "$(cat golden-swing.txt)" --duration 5 --aspect_ratio 16:9 \
  --image start.jpg --image ring.jpg --image sweep.jpg --image floor.jpg \
  --wait --json > take-01/job.json 2> take-01/job.log
```

Keep job output private because it may contain temporary access links. Check remote status after the command finishes. If a job handle exists, resume waiting on that job. Otherwise inspect the job list, errors and submission time before risking a second charge. Stop at the agreed attempt or credit limit. Use the provider’s normal result mechanism to save the finished clip as `take-01/clip.mp4` and verify it decodes. Exclude provider metadata and access links from shared artifacts.

### Review time

```sh
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,avg_frame_rate,r_frame_rate,nb_frames,duration -of json take-01/clip.mp4
```

Use the [frame board](field-guide.md) to inspect original presentation timestamps. Preserve the full clip, a labeled speed-adjusted review when useful, and an index. A request for 60 fps gameplay is direction for the motion. Read the actual media cadence. Frame index divided by nominal rate is unreliable for variable frame rate. Inspect first, last and every contact frame at full size and watch at 1× when possible. Mark camera drift, duplicated frames, occlusion, limb identity switches, floor skating, cuts and invented props.

Use **separate selections** for motion, material, shape and timing. A camera push can spoil a motion study with a useful opening pose. A body hidden by an effect may need a second clean pass or hand correction. Check the beats independently. Send the original frame numbers, missing intervals and corrected game times to the motion and effects owners. Map from the original once. For example, a contact at 0.72 s appears at 0.40 s in a 1.8× preview. A second speed change would put it at 0.22 s.

## Review and handoff

1. List the faults you see at playing distance before reading anyone else's critique. For a requested second opinion use a separate text critique of the same screenshot with the designated vision model. The project’s `skills/polishing-a-location/scripts/critique.mjs` uses Gemini Helium, then Nano Banana. Its `--print` previews prompts, `--text` still submits the critique, and normal mode sends both requests. It depends on the configured adapter. For manual review or another model, use [the critic and painter prompts](prompts.md).
2. For an authorized repaint, combine both lists, remove unsupported guesses and ask for an edit of the exact screenshot. Preserve camera, scale, depth, routes and lighting unless lighting is the variable. Inspect registration using a skyline, doorway and nearby object. If those moved, treat it as art direction or rerun with tighter anchors. Compare the originals at native aspect. A stretched contact sheet can hide drift.
3. Place source, repaint and actual recapture side by side. Separate silhouette, surface maps, lighting, depth, postprocessing and motion. Wide neon halos can mimic thick fog. Test glow, exposure and haze independently. Trace repeated props to their shared source and compare a second placement before extending the fix. For the hero, compare [body proportions](../../shaping-bodies/SKILL.md) in a matched neutral pose, then inspect materials, lighting and ink on the same clothed actor in the original street.
4. Show every requested option with stable labels and one meaningful difference per choice. For a [cast](../../creating-npcs/SKILL.md), inventory the current roster, then mix distinct new candidates into one numbered grid. Cull lookalikes, inspect faces and crop edges, freeze the picks, then split out reusable parts. For a multi-part plan record each decision separately and carry uncancelled choices forward. Ask only about open decisions.
5. Distinguish studies awaiting selection from the active edition. When updating an existing gallery, change the current draft, hover cards, paired images and offline copy together. Check category totals, vacancies and search results against what the images actually show. Mark missing revisions visibly. Open the exact page and full-size links before reporting it ready.
6. Hand off actual files, reference roles, target ID, dimensions or timestamps, inferred details, corrections and acceptance views. Label generated study, studio render, composite and actual game separately. For staged reviews show matched reference, 3D result, topology and materials before integration when requested, then the same camera and weather at each site. For motion, respect the requested left/right order and match action phase. State if only stills were reviewed. Stop where the user takes over.
