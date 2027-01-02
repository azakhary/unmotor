# Find the real bottleneck

Start with the shortest repeatable input that causes the symptom. Save the camera pose, seed, resolution, device, browser or WebView version and active renderer. Record first use and a steady repeat. A warm trace alone can hide the main complaint.

| Symptom | First comparison | What to change if confirmed |
|---|---|---|
| Long blank startup | Cold request waterfall grouped by first necessary interaction | Split the next region and optional VFX from the initial bundle |
| First hit stalls | First texture upload and program compilation versus second hit | Rehearse a representative draw during a safe moment |
| Dense scene slows down | Same camera at half world resolution with HUD unchanged | If pixel-bound, reduce overdraw or full-size passes |
| Many walkers | Submitted instances and triangles, then simulation time with drawing disabled | Batch repeated materials, use cheaper distant representations or reduce inactive work |
| Remote players stop briefly | Server ticks, received snapshot gaps and displayed motion side by side | Fix the delayed stage. Keep interpolation corrections separate from local FPS |
| Heap grows every trip | Repeat entry and exit twenty times and count retained textures, listeners and subscriptions | Dispose at the owning boundary and cancel late arrivals |

Use [browser performance tooling](https://developer.chrome.com/docs/devtools/performance/) and inspect renderer counters. Compare p50, p95 and p99 frame intervals to a chosen 30 or 60 Hz target. Measure sustained performance after the device warms up. If changing resolution barely moves the result, investigate CPU work before reducing visual quality again.

Without a device to measure on, [count what the scene draws](draw-less.md) from the code first and remove what nobody can see.

Ask the agent to produce the smallest before/after trace, one matched screenshot and a counterexample where the change would not help. The [profiling skill](../../skills/profiling-performance/SKILL.md) and [mobile crowd study](../games/everybody-through.md) give deeper examples.
