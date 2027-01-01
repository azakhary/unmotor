# Move one playable scene

Choose a scene with one interaction, a character, a visual cue and a persistent consequence. A door that opens after a quest is better than an empty landscape. Record the original behavior and keep the current release available.

## From Unity

Inventory the prefab hierarchy, MonoBehaviours, ScriptableObjects, materials, layers, animation events and project settings that actually matter to the scene. Export only content licensed for the new target. Preserve IDs separately from display names. Extract item definitions into schema-checked JSON, port the smallest rule from C# into a pure function and replay the same input in both projects. Map prefab variants to a base asset ID and explicit overrides. Rebuild the UI from measured states using Pixi or HTML.

## From Unreal

Identify the owning Actor, components, Blueprint state transitions, replication rules and montage events. Put each decision in a table of input, allowed state, new state and side effects. Port the decision first and test a rejection. Rebuild materials and Niagara cues where the interchange loses behavior. Check whether the team relies on Lumen, Nanite, Control Rig or console integrations before attempting a wider switch.

## Make the round trip safe

1. Export a marker with known size, forward vector and an asymmetric left-hand feature. Import it with [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html). Check metres, up axis, handedness, pivots and animation root motion before batch conversion. Exporters often apply axis conversion already.
2. Render matched viewpoints in the two clients. Compare scale, texture color space, lighting, readability, collision and events at the same frame. Ask an artist to make the second edit.
3. Import a **copy** of an old save. Use a new namespace. Load twice, confirm inventory counts, then simulate a missing item and an interrupted migration. Keep a rollback build that reads the original format.
4. Compare cold start, steady frame intervals, time to the next change and integration maintenance. A rewrite earns approval only after the pilot meets the real product constraints.

Read [asset rights](../guides/store.md) before moving marketplace files. A license to distribute a built game may exclude editable sources, AI processing or redistribution through a public repository.
