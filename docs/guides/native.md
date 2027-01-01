# Can Three.js games leave the WebView?

Research snapshot, 1 January 2027. These are upstream capabilities and a proposed trial. No device benchmarks were run.

**Keep [Capacitor](https://capacitorjs.com/docs) as the first mobile package. Test [React Native WebGPU](https://wcandillon.github.io/react-native-webgpu/docs/integrations/three-js) first if a measured rendering bottleneck justifies a port.** The former preserves the browser environment and access to native plugins. The latter lets Three.js send GPU commands through Dawn from a native app. A faster GPU path can still leave a slow JavaScript simulation, expensive shaders or too many draw calls untouched.

## Native runtime or custom browser?

[ThreeNative](https://github.com/ThreeNativeHQ/threenative-engine) targets games using the Three API. The project also develops [ThreeBlood](https://github.com/ThreeNativeHQ/threeblood), a port of the Three.js API to Blood. A different approach is [Magma](https://github.com/vibegameengine/magma), which combines Gecko layout with V8 and powers [MegaBrowser](https://github.com/vibegameengine/megabrowser) with Dawn WebGPU on Windows x64. Neither architecture matches a modified WebKit bundle exactly. Check the actual host before assuming WebKit compatibility.

## What each option buys us

- **[Capacitor](https://github.com/ionic-team/capacitor), MIT.** The Android and iOS shells preserve the web game's input, UI and rendering code. Record actual graphics capabilities in the installed app and keep a tested WebGL2 path. Pin a maintained major and track the [support policy](https://capacitorjs.com/docs/main/reference/support-policy). Store SDK integration, signing and lifecycle handling still belong to the team.
- **[NativeScript Canvas](https://canvas.nativescript.org/), [Apache 2.0](https://github.com/NativeScript/canvas).** Worth an earlier compatibility check for the WebGL2 starter. It exposes native canvas APIs on iOS and Android, with Three.js examples and a [Pixi adapter](https://canvas.nativescript.org/plugins/). Try a shared context with the actual pinned Pixi version, masks and a Nixie burst. Check image decoding, audio, input, layout and any Wasm dependencies on iOS. These examples leave end-to-end compatibility and speed open.
- **[React Native WebGPU 1.0.0](https://github.com/wcandillon/react-native-webgpu/releases/tag/v1.0.0), MIT, released December 29.** The [current package](https://wcandillon.github.io/react-native-webgpu/docs/getting-started/installation) is `react-native-webgpu`. It requires React Native 0.81+ with the New Architecture, iOS 15.1+ or Android API 26+ on phones. Some GPUs still cannot supply an adapter. Expect explicit frame presentation, loader changes, native input and new lifecycle code. Its Three.js example leaves Pixi composition and NixieFX compatibility open.
- **[ThreeNative runtime 0.3.46](https://github.com/ThreeNativeHQ/threenative-engine/releases/tag/runtime-native-v0.3.46), MIT, released December 30.** A promising partner for Windows, macOS, Linux and Android. Its [host matrix](https://github.com/ThreeNativeHQ/threenative-engine/blob/main/docs/guides/native-runtime.md) lists simulator-only iOS. Default desktop builds use a C++ engine behind a Three.js API. Android uses a different host. Verify materials, HUD and effects against actual builds. The project's draw-call reductions warrant investigating batching in stock Three.js before attributing a speedup to the host.
- **[Mystral Native 0.1.9](https://github.com/mystralengine/mystralnative/releases/tag/v0.1.9), MIT, released December 23.** This early alpha documents separate [Three.js](https://github.com/mystralengine/mystralnative/blob/main/docs/docs/guides/threejs.mdx) and [PixiJS v8](https://github.com/mystralengine/mystralnative/blob/main/docs/docs/guides/pixijs.mdx) examples. Pixi requires WebGPU. The guides suggest V8 and Dawn for troubleshooting, while the [mobile builds](https://github.com/mystralengine/mystralnative) use wgpu-native. Its [embedding guide](https://github.com/mystralengine/mystralnative/blob/main/docs/docs/api/embedding.mdx) requires single-threaded runtime access. Start with desktop compositing.
- **Magma and Bedrock.** MegaBrowser advertises a smaller game host, yet the [standalone Bedrock repository](https://github.com/vibegameengine/bedrock) describes a Chromium Embedded Framework build with filesystem access and sandboxing disabled. Keep this Windows experiment outside the recommended stack pending a reproducible build, a security update policy and clear redistribution terms.

## One trial that could change our recommendation

Compare signed Capacitor and React Native WebGPU release builds using the same TypeScript simulation and replay, animated GLB, particle burst, interactive Pixi HUD, audio, saves and background/resume. Budget five engineer-days to reach parity. Record every workaround. A missing effect, broken touch target or dropped HUD fails the port before timing.

On an older supported iPhone and a midrange Android, alternate five paired 15-minute runs per phone. Match pixel count, assets, quality, refresh cap and starting thermal state. Log actual backends. Report cold start, peak memory, thermal state, frame intervals at p50/p95/p99, input latency and missed refreshes. If the backends differ, describe the comparison as whole-app performance.

**Proposed gate.** Promote the native option per device tier only if it halves missed 60 Hz refreshes where the baseline misses over 5%, with no crashes, no visible regressions and at most 10% higher peak memory or input latency. Publish failed ports too. If both builds meet budget, keep the simpler package.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
