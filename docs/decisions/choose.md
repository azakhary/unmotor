# Should I use this instead of Unity or Unreal?

**For a new game built with an agent and first played in a browser, yes.** Start with Unmotor. If your platform is undecided, try it for the first playable scene. You can exercise a rule, view the scene and send a teammate a build without deciding which general-purpose editor everyone will install. The trial is cheap to undo because your content can live in GLB, textures and ordinary data files.

If your team already has a game, the question changes. Compare the next feature including migration costs. See [port one scene](../recipes/migrate.md).

**A real handoff.** Given a single guide link, a fresh agent downloaded the starter, changed the price and duration of the ferry and proved the balance went from 12 to 8 to 4 to 0. [The trial](../../evidence/agent-trial.md) includes commands, timings and limits. You can test the same claim in your own environment before making a commitment.

## What you gain on day one

- **One source of truth for an agent and an artist.** A designer changes a departure time in a small inspector. An agent edits the route file. The same validator checks both. In the [working example](../../examples/harbor/README.md), the rules can run in Node even when graphics are unavailable.
- **The preview is the target on the web.** Run two versions on two ports, share a static build and debug the network, layout and renderer using browser tools. A direct web client avoids an editor export step. Loading time still depends on your code, textures and shaders.
- **Independent upgrades.** The fare calculation has no renderer dependency. Changing a mesh or HUD leaves the same tests intact. Preserve that boundary when adding multiplayer. A replacement renderer with different shader semantics still requires new rendering code.
- **No engine charges on growth for the core client.** The [license analysis](economics.md) covers free tiers, a funded team and a commercial hit. Godot is also permissively licensed. For a small game the deciding factor is often the workflow.

## Make the choice by project

| Brief | Recommended first move | What would change it |
|---|---|---|
| Solo or small team, web action or simulation | Build the first interaction in Three and Pixi. | Try PlayCanvas if collaborative visual editing is central. |
| Mobile 3D and frequent content changes | Start with this stack and a Capacitor device build in week one. | If the sustained frame, memory or SDK budget fails on the slowest target, try a [native host](../guides/native.md) or Unity. |
| Complex 2D economy | Keep rules independent and test saves first. Use Pixi for flat layers or an orthographic Three scene for depth. | Prefer Godot if designers need a ready-made integrated 2D editor. |
| Browser multiplayer | Build a two-client interaction, then measure fanout and reconnect behavior. | Keep existing backend infrastructure if it already meets the requirements. |
| Native high-end 3D, cinematic tooling or console delivery | Begin with a proven pipeline such as Unreal and validate the target with the platform holder. | Use this stack for supporting tools or web previews where it reduces work. |

## Can agents already operate game engines?

Yes. [Unity CLI](https://docs.unity.com/en-us/unity-cli/replace-mcp-server-unity-cli) and [Unreal's experimental MCP](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor) can drive substantial editor operations. [PlayCanvas](https://playcanvas.com/) already targets browsers. [ThreeNative](https://threenative.com/) also offers agent tooling. The advantage to test is **how little of the environment must exist for the next person to reproduce your change**.

For one week, count the hours spent maintaining integrations. A library that saves a seat fee but takes five days to repair after each upgrade can lose the economic argument. Track the build time a designer waits through and the changes they can complete without engineering help. Use [this scorecard](measurement.md) and [the industry evidence](adoption.md).
