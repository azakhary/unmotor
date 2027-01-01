# Production test — move a gate and ship the change

Ask a designer to move a gate three metres, widen it so two guards can pass, and move the checkpoint. A credible alternative to an integrated editor should let the designer play the change immediately. Their agent should be able to make the identical edit, show the diff and catch an unreachable checkpoint before release. This single task exercises most of the missing infrastructure.

## What to reuse

Two useful patterns already exist in Rockbite's local MMORPG source. The project checks whether a region's files accidentally load at startup and budgets exceptions in kilobytes. Its audio mixer preserves the authored level of each sound bank and multiplies it by the player's master and channel settings. Both rules are small enough to teach an agent and enforce in code. These are source observations. The proposed public exercise below still needs implementation.

## What to add to your project

**One editable representation.** Give each gate, spawn and trigger a stable ID. Store typed data by area, with metres, Y-up, explicit local transforms, asset references and a schema version. Keep the source art separately. Build a development-only inspector with [Three.js TransformControls](https://threejs.org/docs/pages/TransformControls.html), snapping, undo, validation and a play button. Both the inspector and the agent submit the same edits against a known revision. Show collision, walkable ground and triggers over the actual game. Designers can then inspect what the simulation sees.

**Safe collaboration and builds.** Unreal already addresses editing conflicts with [One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine). Split busy areas by entity when edits collide. Save in stable order, reject stale edits and generate packed runtime files from source. Run [Ajv](https://ajv.js.org/guide/getting-started.html) for JSON Schema and the [Khronos validator](https://github.com/KhronosGroup/glTF-Validator) for GLB. Add game checks for dangling references, duplicate IDs, stale bakes, missing clips and unexpected startup downloads. Keep a previous-version save fixture to test migration.

**Movement only where needed.** For a tile game, start with a grid. For 3D movement, try [Rapier’s kinematic controller](https://rapier.rs/docs/user_guides/javascript/character_controller/) on a fixed simulation step. For free-roaming NPCs, bake a walkable mesh offline with [recast-navigation and its Three.js helpers](https://github.com/isaac-mason/recast-navigation-js). Derive both from the same geometry and agent dimensions. Record those inputs and tool versions in the bake hash. Model the gate as a toggleable route and collider driven by one state. This requires integration work that [Unity AI Navigation](https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/index.html) helps teams do in its editor.

**Animation and sound.** Drive [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) from named states. Let simulation own motion and the tick when the gate unlocks. Feed that event to animation, effects and sound. Use [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) with a user-initiated start, grouped gains and explicit pause/resume. Budget extra work if artists rely on [Unreal Animation Blueprints](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprints-in-unreal-engine) or [Unity’s mixer](https://docs.unity3d.com/6000.0/Documentation/Manual/AudioMixer.html) to author complex behavior visually.

**Accessible controls.** Route touch, keyboard and gamepad through named actions. Expose remapping, subtitles and reduced motion. [PixiJS accessibility](https://pixijs.com/8.x/guides/components/accessibility) needs explicit activation and a main-thread DOM. Use HTML for text entry. A DOM-free native port needs its own accessibility implementation.

## What counts as a pass

1. Two contributors edit different areas and merge. A conflicting gate edit raises a visible error. Reopening the level preserves the accepted edit and undo restores the original.
2. A deliberately invalid edit blocks the build. After correction, player and guards respect the closed gate, traverse the open gate and reach the new checkpoint at 30 and 60 render frames per second.
3. Load an old save. Cross the boundary twenty times. Verify one unlock event per activation, no duplicate audio after backgrounding, stable live resource counts after warm-up and no remote-area assets fetched at startup.
4. Complete the interaction using keyboard alone. Check focus, labels and status announcements with a screen reader, then repeat with touch and muted audio.
5. Publish the diff, replay, device traces and human minutes spent fixing failures. Compare the same change in an existing engine project, including setup and maintenance time. The strongest selling point would be a faster, independently repeatable edit with the same quality checks.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
