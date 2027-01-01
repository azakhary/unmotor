# Where Blood belongs in this stack

**Recommend TypeScript for the starter and Blood for one optional experiment.** The language worth following is [Anomaly’s Blood](https://github.com/anomalyco/blood), a general-purpose language that compiles to native code and WebAssembly. The exact spelling [blud](https://github.com/2na3k/blud) identifies a third-party language server for Blood. Keep Sculta and Blender as the tools for authoring meshes.

Blood has an unusually useful combination for an agent writing game logic. It offers fast incremental checks, explicit dependencies such as the clock, property tests that reduce failures to smaller examples, and [instructions for coding agents](https://github.com/anomalyco/blood/tree/dev/skills/blood). Imagine asking an agent to repair a cooldown that expires one tick early. It could substitute a test clock and save the smallest failing input as a regression test. Whether it does that more reliably than in TypeScript remains an open question. The [MIT-licensed project](https://github.com/anomalyco/blood/blob/dev/LICENSE) warns of breaking changes throughout pre-alpha. Pin the compiler and budget for upgrades.

## What already exists

[ThreeBlood](https://github.com/ThreeNativeHQ/threeblood) implements a defined subset of the Three.js r188 API in Blood. It can target browser WebGPU through Wasm and build native apps. Its [compatibility table](https://github.com/ThreeNativeHQ/threeblood/blob/d4c48f77c067051d1fc78f365c9d33bdd82f50c9/docs/api/differences.md) lists 654 omitted members at the reviewed revision. Existing JavaScript plugins need separate integration. Its MIT license comes with additional notices for bundled components and separate terms for example assets.

The project reports Android emulator coverage and an unsigned iPhone build that CI links without running it. Its [desktop stress test](https://github.com/ThreeNativeHQ/threeblood/blob/main/docs/performance/README.md) uses different shadow caching and lighting across engines. Treat those numbers as a reason to investigate. They cannot predict performance on a phone or establish superiority over Unity or Unreal.

## The first runtime experiment

1. Implement a fixed-step projectile simulation in TypeScript. Record inputs, integer positions and hit events. Reimplement that single function in Blood. Use its [existing Wasm interface](https://github.com/anomalyco/blood/blob/dev/docs/guide/ffi.md) to exchange one packed batch per tick, including entity IDs, positions and effect IDs. The standard Wasm target documents one thread. Test a worker separately if profiling justifies it.
2. Keep Three.js, PixiJS, Humanoit character playback and [NixieFX](https://github.com/azakhary/nixie-fx) in the existing JavaScript host. A hit event triggers a named effect at the target socket. This tests Blood gameplay without porting the effects engine.
3. Replay identical inputs on desktop and two physical phones. Require matching hit sequences and positions. Compare p95 frame time including transfers, startup cost, bytes and memory. Give agents the same three bug fixes in both languages and record retries, time, cost and regression failures.
4. Adopt the module only if it solves a measured problem at acceptable complexity. If native rendering becomes the goal, try one animated GLB and one Nixie effect in ThreeBlood. Publish supported features and visual comparisons before committing to a full Blood effects runtime.

This is a proposed trial. No performance or agent productivity results were measured here.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
