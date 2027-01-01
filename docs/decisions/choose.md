# Should I start my game with Unmotor?

**Yes, if a small team can review code and wants to share a playable game by link.** With Unmotor, an AI coding agent can change a game rule, test it without graphics and build the version a player opens in a browser. You can do this locally for free and sell the game without engine seat fees or royalties.

Unmotor is a [guide, starter project and collection of agent skills](https://github.com/azakhary/unmotor). The [starter](../../examples/harbor/README.md) uses Three.js for the world, PixiJS for the interface and plain JavaScript for the rules. It runs directly on those libraries. You can keep shipping the code even if you stop using the guide.

## What stays free if the game succeeds?

| Option | What happens as the team or revenue grows? |
|---|---|
| Unmotor starter | The [starter](../../LICENSE), [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) and [PixiJS](https://github.com/pixijs/pixijs/blob/dev/LICENSE) use the MIT license. Commercial use is allowed with no seat fees, revenue ceiling or royalties. Keep the required notices. |
| [Godot](https://godotengine.org/license/) | Also MIT, with the same engine cost advantage. Pick it if working in an integrated scene editor saves more time than working directly in web code. |
| [Unity](https://unity.com/legal/editor-terms-of-service/software) | Unity 6 and earlier allow royalty-free distribution. Unity Personal has a $200,000 financial ceiling over the last 12 months. Above it, developing in Unity requires a paid plan. |
| [Unreal](https://www.unrealengine.com/eula/unrealengine) | Games can start free. Under standard terms, a 5% royalty generally applies to eligible revenue beyond the first $1 million in lifetime gross revenue per product. Exclusions and reduced rates apply. |

The [free path](../recipes/free-path.md) uses generated art and local saves. The sample needs no hosted backend, paid account or AI key. Budget separately for your team's time, AI usage, hosting, distribution, assets and optional services. Check [the cost examples](economics.md) and each dependency's terms before release.

## What can you verify in one change?

Try [the harbor](https://unmotor.dev/play/), then download the [source](https://github.com/azakhary/unmotor) to change the rules. From the repository root with Node 24, run `npm ci` and `npm test`. Change the fare from 3 to 4 in [route.json](../../examples/harbor/route.json). Run `npm test` and `npm run build`, then serve `examples/harbor/dist/` on a static host.

Start with 12 coins. Your balance should fall to 8 after the first crossing, 4 after the second and 0 after the third. The fourth purchase must fail. The [rule tests](../../examples/harbor/trip.test.js) also cover double charges and interrupted trips. An artist can swap the boat without touching the fare calculation.

A [recorded agent trial](../../evidence/agent-trial.md) completed that edit and a duration change, passed all ten tests and produced a static build. The trial used a warm package cache. It establishes that a fresh agent could make and check the change. It gives no speed comparison with other engines.

In a larger game, [Rivetland](../games/rivetland.md) uses the same division of work with a server responsible for paid trips and recovery. The [three game studies](../../evidence/README.md) report 135 selected checks in our own projects. The starter is public and reproducible. Those project checks are first-party evidence with separate codebases.

## What might change the decision?

**Your team maintains the integration.** For a week, track time spent on animation, physics, asset imports and editor tools. Have a designer change content and a developer test the result on the slowest target device. [Compare the same task](measurement.md) in the strongest alternative before committing to production.

- **Designers need a visual workflow.** Try Godot for scene and animation editing, or [PlayCanvas](https://playcanvas.com/) for a collaborative web editor. [Unity](https://docs.unity.com/en-us/unity-cli/replace-mcp-server-unity-cli) and [Unreal](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor) have agent tools too.
- **Mobile is the business.** Test a [device build](../guides/shipping.md) in week one. Measure sustained frame time and memory, and try the required store SDKs. If those fail, compare a [native host](../guides/native.md) and Unity, including seat costs.
- **Multiplayer is central.** Test [two clients](../recipes/authority.md), a lost connection and a duplicate purchase. A static client still needs a trusted server for shared outcomes.
- **High-end native 3D or consoles are required.** Validate the target with the platform holder. Compare Unreal's cinematic and production tools against the cost of building your own and check whether its terms fit.
- **A game already exists.** [Port one scene](../recipes/migrate.md) and count migration time before considering a rewrite. Look at [industry adoption data](adoption.md) for context.
