# Ship the same game through different hosts

**Recommendation.** Give players a browser link on day one. Once the first encounter is playable, package exactly that build on the slowest iPhone and Android phone you aim to support. A shared TypeScript client makes this cheap to try. The test tells you whether the project can keep that advantage through release.

## What an agent should build

Keep simulation, asset loading, Three.js rendering and PixiJS UI independent of platform services. Provide small adapters for saves, lifecycle, haptics and purchases. In a browser, hide unavailable features. In a mobile build, fail a release check if a required plugin is missing. Keep per-frame work out of native plugin calls.

| Target | Path | Where the promise ends |
|---|---|---|
| Browser | Serve a versioned HTTPS build. Offer installable PWA support where useful. | Test caching, storage loss and older saves across upgrades. |
| Mobile | [Capacitor iOS](https://capacitorjs.com/docs/ios) uses WKWebView. [Capacitor Android](https://capacitorjs.com/docs/android) uses Android WebView. | Both provide native apps with web rendering. Graphics capabilities depend on the installed host and GPU. |
| Windows, macOS, Linux | [Electron](https://www.electronjs.org/docs/latest/) bundles Chromium for a consistent browser version. [Tauri](https://v2.tauri.app/reference/webview-versions/) uses platform WebViews. | Budget for packaging, signing, controller support and storefront integrations. Test each OS. |
| Console | Scope a dedicated port before committing to a launch. | [Nintendo](https://developer.nintendo.com/the-process) requires separate Switch access. Assume no supported export until an approved developer validates a runtime and platform requirements. |

For an initialized Capacitor project with both platforms added, [build the web client, then run `npx cap sync`](https://capacitorjs.com/docs/basics/workflow). Verify the packaged game starts without the development server. Keep the native projects under version control. Use Xcode and Android Studio to sign release candidates, then test through TestFlight and Play internal testing.

## Performance decisions

Start with a verified WebGL 2 path. Enable WebGPU per tested device profile after [adapter selection](https://developer.mozilla.org/en-US/docs/Web/API/GPU/requestAdapter), device creation and a representative frame succeed. Verify every required material, effect and UI pass on both paths.

JavaScript has real parallelism. Move a measured CPU bottleneck such as pathfinding into a [worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers), transfer buffers and measure round-trip time. [Shared memory](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer) requires a secure, cross-origin isolated context on the web. Test that capability inside each packaged app. Keep ordinary messages as a fallback. Workers cannot fix excess pixel shading. For GPU bottlenecks, inspect render targets and overdraw first.

## Proposed release checks

These adapt Rockbite’s prototype practices. No device performance results are claimed here.

- Repeat the same busy encounter for 20 minutes. Publish hardware, OS and WebView versions, render resolution, cold launch time, p50/p95/p99 frame intervals, memory peaks and late-session slowdown. Compare identical visuals. Choose a 30 or 60 fps target in advance and report missed frames.
- Test cutouts, keyboard dismissal, interrupted audio, backgrounding, forced termination and reconnect. Combine [native app events](https://capacitorjs.com/docs/apis/app) with document visibility. Resume once, discard stale frame time and restore the last durable save.
- Test purchases interrupted before acknowledgement. Validate receipts, grant each transaction once and recover pending purchases. Default to store billing for digital goods and check applicable exceptions in [Apple §3.1](https://developer.apple.com/app-store/review/guidelines/#payments) and [Google Play’s payments policy](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en).
- Bundle gameplay code for review. [Apple §§2.5.2 and 4.2](https://developer.apple.com/app-store/review/guidelines/) restrict downloaded code that changes functionality and require value beyond a wrapped site. [Google Play](https://support.google.com/googleplay/android-developer/answer/16559646) distinguishes interpreted JavaScript from native updates and still requires policy compliance. Route feature changes through store releases by default. Recheck privacy disclosures and SDK requirements at submission.


[All guides](../index.md) · [Try the harbor](../quickstart.md)
