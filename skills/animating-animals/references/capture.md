# From a film to an animated animal

Use for a subject with no matching performer model. The working case used a bay horse. This reconstructs an offline method. The temporary training code, weights, donor and generated films are outside the game checkout. Build these stages in an isolated work directory, or adapt your own equivalents. The permanent handoff is [a specific animated GLB](workflow.md#source-contract). A compatible existing GLB skips this work.

1. [Agree on the source and sequence](#agree-on-the-source-and-sequence)
2. [Make the motion readable](#make-the-motion-readable)
3. [Train on known poses](#train-on-known-poses)
4. [Fit a whole take](#fit-a-whole-take)
5. [Smooth, cut and plant](#smooth-cut-and-plant)
6. [Transfer to the finished mesh](#transfer-to-the-finished-mesh)

## Agree on the source and sequence

For a search request, show the shortlist before making anything. Check the clip list, playable examples with timecodes, skeleton, format, price and permitted use. Distinguish measured mocap from authored game loops, research landmarks and footage. Check each requested action separately. A fast canter and a jump preview do not establish that the downloadable pack includes a gallop and a jump. Mark inaccessible examples unverified. For a free-only search, separate free-to-watch footage from motion available for reuse at no charge. If nothing qualifies, report the missing actions. A search authorizes no purchase or paid generation.

For a selected take, identify the exact file and version by digest, duration and a strip of action boundaries. Keep it unchanged. If the film cannot be used, uploaded or processed as directed, say which step is blocked and resolve it before changing source, provider, scope or compute host. A style picture controls appearance. The approved film controls timing. A proxy render controls pose and limb identity.

For staged capture, keep a small private manifest. For each piece record source start and exclusive end, input handles, proxy image and model, returned take, frames retained and review state. Confirm the intervals cover the requested range once in order. Preserve any omitted slate, hold or fade and disclose the cut. Before submitting, match the actual video slot to that source interval at its start, a distinctive middle event and the end. Check the image slot against the approved clay pose. A useful progress update names the source, duration covered, confirmed submissions, retries and remaining approval. Avoid claiming a full transfer on the strength of one test stride.

1. If generation comes first, send the agreed pieces as soon as the proxy and inputs are ready. Confirm submission before starting independent preparation. Show synchronized source and proxy over the entire requested range. Mark any frames that must be inferred.
2. Where proxy review is required, wait for that decision before training or renting compute for it. For a requested redo, replace only the affected piece within budget, show the join again and respect any separate approval to run inference. Rereading a corrected clip with the same actor normally needs no new training.
3. If the lab is temporary, keep it isolated outside the checkout and report what will expire. For an agreed reusable handoff, include the approved proxy, training recipe, skeleton, calibration, chosen weights, held-out evaluation and solve in the permitted location. Verify a reload. The game GLB alone cannot run the reader.

## Make the motion readable

Inventory timing first. Keep the original file and record frame rate, time base, frame count, dimensions and a source-frame map for every piece. Separate real slow motion from generation drift. If only the jump is needed, keep the approach, compressed support, flight, first landing and recovery. When asked for a full reel, show the full duration. A short proof can validate an approach but cannot replace it.

### Clay actor

Build a simple, recognizable proxy with overlapping spheres, capsules and tapered forms, one closed skin and a skeleton. Blender in background mode can do this. Put joints at the centres of the hinges. Verify auto weights by bending a near foreleg next to a straight far one and viewing the underside. Isolate each leg’s weights before it meets the trunk. Give the head, jaw, ears, curved neck and tail enough shape to be recognized. Render a clean stance showing separation of all four legs. Render three-quarter and opposite views to check identity.

Use metres, X forward, Y left, Z up. Give each bone a name, parent, rest head and tail, in parent-first order. The example has 27 heads plus six tips for landmark supervision. Keep the prototype and render skin in the same frame.

| Chain | Example layout |
|---|---|
| root → spine → chest → neck1 → neck2 → head | Root around (-0.50, 0, 1.36), poll near (0.98, 0, 1.86), muzzle tip near (1.40, 0, 1.50) |
| root → tail1 → tail2 → tail3 | Independent tail ending around (-1.01, 0, 0.54) |
| chest → scapula → humerus → radius → fcannon → fhoof | Each side, knee height 0.52, fetlock 0.19, toe 0.02 |
| root → femur → tibia → hcannon → hhoof | Each side, stifle height 0.94, hock 0.58, fetlock 0.20, toe 0.02 |

Suffix paired bones L or R. Use red left fore, blue right fore, green left hind, yellow right hind, dark hooves, neutral light body, dark mane and tail. A camera on +Y sees a left-facing animal and red/green near legs. These are anatomical labels. Flipping the image without transforming joints and colors corrupts supervision.

Compose yaw around Z, pitch around Y, roll around X as `Rz @ Ry @ Rx`. Positive pitch lowers the nose. Let the torso roll over independently of the spine joints. For the example, fore cannon pitch spans −8° to 130°, hind cannon −88° to 40°, radius −80° to 55°, tibia −45° to 70°, hoof −55° to 80°. Cannons have about 2° yaw and 3° roll freedom. These limits describe the proxy’s rest angles. Recompute for other skeletons.

### Video transfer

With approved input, use a video-reference model that can follow the timing and a separate image of this actor. Read the selected model’s current prompting guide for input labels, allowed combinations, clip limits and timing controls before composing the transfer. The horse used Higgsfield Muse 2 in generate mode at 16:9. The edit test produced two red forelegs. Within an approved trial budget, compare difficult crossings before scaling up if the service has changed. See [example prompts](field-guide.md) and [reference generation](../../generating-references/SKILL.md).

Keep the camera, full outline, ground line, leg colors, contact order and lead. Use one action-continuous shot per piece, usually under ten seconds. Give a moving boundary at least half a second extra and discard any eased tail. Collect decoded frames, crop geometry, source offset, usable span and discarded handles in a manifest. Example at 24 fps, verified against the full 55 seconds:

| Start in seconds | 0 | 5 | 9 | 14 | 22 | 30 | 37 | 44 | 50 |
|---|---|---|---|---|---|---|---|---|---|
| Frames kept | 120 | 96 | 120 | 192 | 192 | 168 | 168 | 144 | 120 |

The first take stopped early at 5 s. Regenerating 6 s and retaining the first 120 frames removed the false stop. Reread the entire sequence with the same trained network. Check each join at speed and with both sides synchronized. Check the head in idles, leg colors during crossing and the roll in falls. Label lost or cropped frames. Correct the transfer if the actor stops or changes legs in the generated film. A more accurate detector will faithfully reproduce that mistake.

## Train on known poses

Render a labelled actor you control. Match the proxy’s image distribution, including its imperfections. A practical stack is Blender for preparing the mesh, Python with NumPy, PyTorch, torchvision, ModernGL on EGL, OpenCV for decoding and SciPy for offline fitting.

When the user chooses a remote GPU such as RunPod to spare the workstation, run the pilot batch there too. Local render throughput is a poor estimate of training load. Check the agreed rate, time cap and automatic stop, then verify headless rendering, CUDA and disk space on the host. After an interrupted connection, inspect the existing job and checkpoint timestamps before restarting. Give each candidate its own filenames. Verify downloaded artifacts, release only the resources you created for this task and confirm billing has stopped. Report any cleanup you could not verify.

Keep a record of which processes run where. A remote training job needs no local container daemon. If asked about an unexpected process, check its host, start time and parent against your launches. Report what you can attribute before resuming. If asked to stop local work, stop your own processes and verify their exit immediately. Leave unrelated services alone. If asked for progress mid-training, show the current checkpoint against its input and label it provisional.

### Generate supervision

1. Save rest vertices, normals, triangles, four normalized weights and joint IDs, part labels, palette and skeleton. In each batch sample limited local angles with varied amplitudes, plus rearing, rolling, lying and airborne whole-body variants. Once reliable tracks exist, draw around 40% from a bank with 1.5°, 5° or 12° perturbations, smaller off-axis. Exclude holdout footage from the bank and all teacher data.
2. For a unit rest bone direction `d`, vary length and thickness by `G = thickness*(I-ddᵀ) + length*ddᵀ`. Tie left and right parameters. Try length σ 5% with head and neck variation 2.4 times greater. For each bone compute its posed head from the parent. Use `A = Rworld G` and `translation = posedHead - A restHead`. Propagate rotations without scale. Skin vertices by their weighted affine transforms. Save posed heads and leaf tips.
3. Draw separate RGBA and projected shadow passes, 256². Sample mostly near-side views, some opposite-side, yaw σ 15°, elevation −3° to 13°, distance 4.5–11 m. Fit the projected bounds into a jittered square with 1.05–1.5× margin, occasionally 1.5–2.8×. Save normalized image coordinates, camera depth relative to the root, mask, camera-relative body rotation and four contacts in fore L/R then hind L/R order. Estimate floor from skinned minimum and lowest toe minus 2 cm. Occasionally lower it for flight. Label toes within 5 cm as touching.
4. Perturb light, palette, soft shadows, horizon, background, occlusion, blur, gamma and resolution. Vary ear size, jaw and arch, thickness, paint boundaries and lumps. Check a grid of rendered labels overlaid on actual pixels before training. A reversed vertical readback can look credible in a side silhouette.

### Reader and losses

One working design uses a ResNet-34 encoder, dilated residual block at the deepest level, then three nearest-upsample stages concatenating skip features, each followed by convolution, normalization and ReLU. Emit 64² maps for each landmark heat and depth plus one foreground logit. Softmax spatially per joint. Take expected XY on pixel centres and probability-weighted depth. Pool the deep features and concatenate detached XYZ. A small MLP outputs four contact logits and two rotation axes. Normalize the first axis, orthogonalize and normalize the second and take the cross product for the third.

Example synthetic loss and training settings, for matching units:

- Inside normalized bounds 0.01–0.99, use 20× summed absolute XY error and 0.25× heatmap cross entropy against a normalized Gaussian σ 0.014 of the crop.
- Add 2× absolute depth error, foreground binary cross entropy against area-downsampled alpha, 0.3× contact BCE and 1.5× mean absolute rotation matrix error.
- Batch 96 on the example 4090, AdamW weight decay 0.001, one-cycle peak learning rate 0.0005 with 8% warmup, gradient norm cap 1. Accumulate an exponential moving average with new weight 0.1 initially, 0.004 after step 300. Evaluate and save candidates every 250 steps. Adjust batch and steps to the actual machine and budget.

### Learn the render gap

Compare synthetic holdout pixel error, p95, contact rate and rotation error with overlay sheets on generated video. The first model improved on simulated poses while losing the real low head. Add the missing visual variation. For unlabeled practice, **freeze** a good checkpoint as teacher. Read two lightly rotated and scaled crops. Transform predictions back. Keep points agreeing within 3.5% of crop half-size with probability mass over 0.6 near both peaks. Transform those pseudo-labels into a more strongly rotated, zoomed and recolored student crop. Ramp in a smaller XY and heatmap loss, continuing the supervised batches. A teacher that followed the student folded the head into the neck over time. Restart from the earlier good checkpoint. Compare two candidate reads of the entire reel plus an excluded canter. Keep whichever generalizes. A new species needs a new bank, contact topology and reader.

## Fit a whole take

Read each piece independently for cropping, then solve continuous motion with explicit piece IDs. Require consistent image size and sampling rate. Start with the full frame in a square. Twice refine the centre and extent from the mask using a five-frame median and Gaussian σ 2, margin 1.18. Antialias before resizing. Gate heatmaps by a five-pixel max-pooled mask. Find the highest peak, compute XY within ±3 cells around it and keep that probability mass as confidence. Convert to full-frame pixels. Averaging distant peaks can put a knee between two legs.

Fit differentiable forward kinematics to the concatenated observations. Initialize the camera from the proxy render. The example used a perspective guess of `width × 50/36` focal pixels and looked from (0, 6.2, 1.15) at (0, 0, 0.98). Smooth predicted rotations per piece and project to SO(3) by SVD with determinant correction. Upright confidence used a sigmoid around 42° side tilt so a rear can pitch freely while a fall can roll.

Optimize over all frames together. Example Adam OneCycle peaks over 1,500 steps were 0.04 for joint and root angles, 0.02 root translation, 0.05 pan in 100-pixel units, 0.01 log zoom, 0.003 for per-piece symmetric bone-length deviations. Implement the terms in stages:

1. Robust screen error in units of 6 px at 1280 width, weak relative-depth prior, soft angular limits, stronger penalties against sideways torsion during upright action. Downweight uncertain, off-screen and distal tail landmarks. Reduce observations for 1–5 frames either side of each generation join, wider for slow motion. After early alignment, suppress gross outliers.
2. Penalize angular, root and camera second differences. Mask camera smoothing across piece boundaries. Keep the skeleton continuous through edits that represent a continuous action. Allow pan and zoom to follow a jump. Regularize per-piece proportions, then return to fixed lengths on export.
3. After initial convergence add contact-height and penetration losses. For a falling body estimate lowest skin from a distributed vertex sample. Detach its angular derivatives so the **skin floor** can shift body height without twisting the torso. Use paired-frame contact weights to estimate negative mean planted forward velocity, temporally filtered, soft-zeroed near rest. Penalize tangential toe velocity relative to this moving ground. Release contact constraints for flight.
4. Archive local angles, root rotation and translation, FK transforms, landmarks, confidence, image residuals, contacts, ground speed, camera, names, FPS and cut IDs. Check reprojections per segment, including worst frames. A residual of a few pixels compares a rig to estimated landmarks. It cannot prove depth or physical contact.

## Smooth, cut and plant

Use [the companion guide](field-guide.md) for a smoothing implementation. Work at native time first. Minimize `Σ w(t)‖x-y‖² + Σ λ(t)‖Δ³x‖²` with `w = 1/(1+(meanFrameErrorPx/9)^4)` in the example and `λ = [2 sin(π fc/fps)]^-6`. Estimate joint speed after a light Gaussian pass, expand fast intervals with a short maximum filter and smooth that envelope. Start with `fc = clamp(1.3 + degreesPerSecond/16, 1.3, 10)` Hz, always below Nyquist. Apply separate rates to the root and position. Reproject filtered rotation matrices to proper rotations. Compare third differences **and** hoof reach, peak and event time. Upsample continuous channels to 60 Hz for cutting and linearly interpolate contact probability.

Search one complete stride within a clean window. In the horse reel the duration searches were 0.95–1.20 s walk, 0.70–0.90 trot, 0.50–0.66 canter, 0.46–0.60 gallop. Score angle, root rotation, triple-weight root height and first derivatives divided by 12, using quarter weight for the tail. Compare repeating windows covering 40% of the cycle up to 0.8 s. Crossfade the matching spans with smoothstep, reorthogonalize and keep one period. Preserve one-shot endpoints.

Identify each toe’s stances from contact >0.3 and height <6 cm. Close gaps with a five-sample structuring element, open with four at 60 Hz. Process cyclic masks over three copies and take the middle. Estimate loop speed as negative median local forward velocity on stances, snapping below 0.12 m/s to zero. For one-shots integrate smoothed ground speed. Unwrap each stance spanning the seam by adding one stride to the next copy.

Optimize leg angles, a small body offset and, for moving loops, one speed correction. Pin each toe’s `forward + accumulated travel` and lateral coordinate to its weighted stance mean, height to zero. Ease weights over up to four samples at each end. Allow most rotation in pitch. Penalize errors around 4 mm, floor intrusion 5 mm, angle corrections 0.2 rad, body corrections 5 cm, plus second differences of corrections, cyclic on loops. A 350-step Adam fit with cosine decay worked here. Inspect contact count and slide in m/s on moving ground before and after. A solver with no detected contacts can report zero error.

## Transfer to the finished mesh

Make matched front, side and back drawings in proxy stance. Build a symmetrical body without mane and tack, checking actual file type. Scale to the rig’s metres. Mirror a clean half only for symmetric anatomy, weld and check boundaries, normals and unweighted points. Sample leg cross sections to place the new hinges. Bind to the same hierarchy. Refit paint by minimizing contour distance against orthographic renders. Give markings such as the blaze one source view to prevent doubling. Add hair, blanket and straps separately with surface-projected attachment and nearby skin weights. Check reins and forelock under extreme neck rotation. Bone weighting alone provides no independent swing.

For each transferred bone, find a rest correction mapping the target bone direction to the source direction. Preserve anatomical twist with an additional pole when needed. The horse left root, spine, chest and scapula bases unchanged. Compute `Wtarget = Wsource × correction` and rebuild positions down the **target** offsets. Shift height by median old-minus-new toe height over contacts. Repeat the toe fit with retained stance masks and fixed travel. Convert world to local with `Wparentᵀ Wchild`. Export one GLB, in-place, with a real motion sampled at each clip’s native duration. Read it back in Three.js, compare FK tips at identical timestamps and inspect the skin and attachments. Continue with [packing, gameplay and validation](workflow.md).
