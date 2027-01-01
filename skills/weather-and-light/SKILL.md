---
name: weather-and-light
description: Author or diagnose Rivetland's local climate, forecast, daylight, sky, fog, sun shafts, precipitation, wind, night lights and character shading. Use for regional transitions, wet reflections, sky-edge artifacts, flickering ink, shaking trees, uneven actor colours or lighting cost.
---

# Weather and light

For critique or research only, explain what the picture shows, check the requested reference implementation where available and stop at the proposed change. For a code-only audit, inspect source without running measurements. For an authorized repair with testing deferred, wire the fix now, skip browser and capture jobs and say what remains unverified. Keep a requested preview separate until approved.

Check `docs/README.md`, `docs/biomes.md` and the latest approved look against the served checkout. Establish whether the fault follows a place, weather kind, camera or material.

Lock the same build, position, eye height, direction, lens, hour, weather, wetness, indoor state and character preset. Record whether the report came from automatic climate, a local forced view or a shared override. A screenshot can establish a symptom. Replay the transition to establish where it begins.

1. Use the [workflow](references/workflow.md) for the climate pipeline, weather probabilities, named areas, preview commands, day cycle, wetness and verification. Use the [field guide](references/field-guide.md) to replay a timestamp and separate eye height from altitude with the offline helper.
2. For cloud cover, fog, shadows, god rays, smoke over sky, bridge ink, lamp pools, character or portrait colour, read [lighting](references/lighting.md).
3. For rain, snow, dust, particles, foliage jitter, signs and cloth, read [wind and precipitation](references/wind-and-precipitation.md).
4. Keep one climate writer and live uniform bindings. Prefer the existing shared programs. Rehearse first draws during loading. When play is in scope, combine the changed region, a control, the approach across the edge and a fight into one review. If the owner reserves playtesting, hand off the local view and console settings.

## Common mistakes

- **Fixing only the screenshot.** Rain under a bright sun may be a shared cloud rule. Check a plain, a bright forest, a dark wood and the intentional exceptions before adding a local override. A permanent change needs the [whole destination](references/field-guide.md#make-rain-and-fog-permanent-across-a-whole-destination), including secondary areas and night rows.
- **Reading the sky from the road.** Wet ground can outlast rain. Forced clear can still have fog. Compare the [actual mix](references/workflow.md#establish-which-sky-is-active) and the [wet surface](references/field-guide.md#rain-with-rays-white-bamboo-and-wet-streets) independently.
- **Judging fog from outside.** Stand inside the affected country at eye level by day and night. Check a slanted aerial view for bands and the climb for visibility. Avoid flat mist sheets and decorative orbs on ordinary clear nights.
- **Hiding a flicker by blurring everything.** Check [wind phase](references/wind-and-precipitation.md#keep-the-wave-stable-far-from-the-origin) if the grove moves, [depth and coverage](references/lighting.md#separate-sky-transparency-and-ink) if thin lines or transparent edges break up.
- **Declaring character lighting fixed at one hour.** Keep skin and clothing identical through the [daylight and night comparison](references/field-guide.md#a-good-night-portrait-can-still-fail-in-daylight). For a reference match, identify proven and missing shader stages before tuning.
- **Changing the subject to sell an effect.** Check [what stays solid](references/lighting.md#protect-the-subject-through-effects) before adding transparency, emission or distortion. For broken clothing ink or a glowing forehead, [isolate the material first](references/lighting.md#check-the-wearer-before-changing-the-lamp).

Use [terrain](../shaping-terrain/SKILL.md) for ground, snow-bearing surfaces and vegetation. Keep city-specific art in [place packs](../streaming-places/SKILL.md). Use [effects](../authoring-vfx/SKILL.md) for authored effects and [performance](../profiling-performance/SKILL.md) for frame costs. Before changing SpacetimeDB follow [networking](../spacetime-networking/SKILL.md) and inspect the relevant code in [BitCraftPublic](https://github.com/clockworklabs/BitCraftPublic) first.
