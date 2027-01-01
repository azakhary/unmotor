# Coupler Sparks

Open this folder in [NixieFX](https://nixiefx.com/editor). Select **Coupler Sparks** to edit the small electrical discharge on the right elbow. The effect uses a local origin with the camera looking down the negative Z axis. Its distances are in the same 1,932-unit space as the mech artwork.

The [Three.js adapter](../sparks.js) plays the authored effect with the NixieFX runtime. The mech controls the clock. The first frame holds a burst for reduced motion. On the assembly slider, scrub across 40% for the elbow connection or 73% for its outer shell. Scrub back to compare the same seeded particles.

To change the effect in the source repository, save the JSON in this folder and run the following at the repository root after installing the website dependencies.

```sh
website/node_modules/.bin/nixie-fx validate website/assets/mech/nixie
npm run build:site
```

The website build includes the effect in the JavaScript bundle for both the live site and standalone mech. Reload after building. If your edit does not appear, check that you changed the source copy under `website/assets` rather than the generated copy under `website/dist`.
