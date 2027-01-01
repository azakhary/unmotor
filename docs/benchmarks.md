# Recommended models and benchmarks

**N/A means testing pending.** No score is available yet. Leave these cells out of comparisons and averages. The [game checks](../evidence/README.md) and [starter trial](../evidence/agent-trial.md) cover separate questions.

## Recommended LLMs

Use these four models for game development with the stack. The table is unranked.

| Benchmark | Grok 5 | GPT Astra 6.3 | Claude 5.6 | GPT Ada |
| --- | --- | --- | --- | --- |
| 3D prop modeling | N/A | N/A | N/A | N/A |
| Stylized character modeling | N/A | N/A | N/A | N/A |
| Face fidelity | N/A | N/A | N/A | N/A |
| 3D environment fidelity | N/A | N/A | N/A | N/A |
| Animation | N/A | N/A | N/A | N/A |
| VFX | N/A | N/A | N/A | N/A |

## Recommended image models

Compare the images a model produces for the same art brief. Review 2D design separately from building an editable 3D model.

| Benchmark | OpenAI Sunburst 2.6 | Nano Banana 3 |
| --- | --- | --- |
| Asset creation | N/A | N/A |
| Texturing | N/A | N/A |
| Character design | N/A | N/A |

## Benchmark briefs

### 3D prop modeling

**Task.** Build a hinged lantern from the same front and side drawings. Export an editable model and a GLB with a working hinge.

**Review.** Inspect the wireframe and shaded turntable. Check for duplicate faces, open seams, distorted normals and unnecessary geometry. Rotate the handle to catch a misplaced pivot or a hidden intersection. [Modeling workflow](guides/geometry.md)

### Stylized character modeling

**Task.** Build a courier from a turnaround sheet. Preserve the oversized boots, tapered coat and asymmetrical satchel. Deliver an editable character and a skinned GLB.

**Review.** Compare the silhouette and proportions at gameplay scale. Pose the elbows and knees, then inspect the coat and bag for stretching or clipping. A strong front view can hide a collapsed shoulder. [Character workflow](guides/characters.md)

### Face fidelity

**Task.** Reconstruct an original character’s face from front and profile references. Reserve a three-quarter view for evaluation. Render with a fixed lens, expression and neutral lighting.

**Review.** Compare the brow, eye spacing, nose projection, jaw and likeness in the reserved view. Inspect an untextured render to catch features painted onto the wrong shape. [Face and character skills](guides/skill-map.md)

### 3D environment fidelity

**Task.** Rebuild a market street from a reference frame and a scale plan. Match the camera, then move it sideways along a fixed path.

**Review.** Compare landmark placement, depth, materials, light direction and color at the matched view. Watch the second view for broken scale, missing geometry or a backdrop that fails to move in perspective. [Level workflow](recipes/level-lab.md)

### Animation

**Task.** Animate a running stop and turn on the same supplied rig. Export the clip and play it on the unmodified character.

**Review.** Compare contact frames, weight transfer, balance, arcs and recovery timing against a reference clip. Track the planted foot in world space to reveal sliding that the moving camera may conceal. [Motion workflow](guides/skill-map.md)

### VFX

**Task.** Recreate a short impact effect on the same moving target. Trigger it from a fixed hit event in the supplied scene.

**Review.** Compare anticipation, impact timing, shape, color and decay at normal speed and frame by frame. Repeat the hit against light and dark backgrounds. Check for obscured silhouettes and particles that outlive the effect. [Impact workflow](recipes/impact.md)

### Asset creation

**Task.** Create matching inventory icons for a key, a lantern and a satchel. Use the same style reference, palette and transparent canvas for each item.

**Review.** Place the exports on both light and dark inventory panels at 48 pixels. Check instant recognition, clean edges, consistent lighting and scale. Look for halos or leftover backgrounds.

### Texturing

**Task.** Paint a base color texture for a supplied UV layout of a worn metal lantern. Provide the same material references and texture resolution to both models.

**Review.** Apply each map to the unchanged mesh. Inspect the seams, UV alignment, material separation and wear placement under rotating light. Watch for baked highlights that stay fixed as the light moves.

### Character design

**Task.** Design a courier for an original game world. Create a front, side and back view from one written brief with a fixed palette and a signature satchel.

**Review.** Judge silhouette, personality, visual hierarchy and consistency across views. Verify that costume seams and straps connect and that a modeler could build the character without guessing at missing details.

## How to record a result

1. Freeze the brief, permitted tools, reference files, time budget and review views before the first run. Give each model a clean copy.
2. Record the exact model identifier and settings, prompts, retries, elapsed time, costs and human edits. Save failed attempts as well as completed work.
3. Review anonymous outputs together. Keep the asset, matched captures and review notes for each run. Choose and document a common scoring scale before awarding ratings.
4. Replace only the tested cell with a score linked to its evidence. Report failures explicitly. Leave untested cells as N/A.

[How to measure a change](decisions/measurement.md) · [Browse the stack](tools.md)
