# Coupler Discharge

Open this folder in [NixieFX](https://nixiefx.com/editor) to edit the power-up on the mech's right elbow. Each effect lasts 2.4 seconds.

- **Coupler Bloom** lights the area behind the arcs with ionised air, blue bounce on the armour and the cyan glow at the contact.
- **Coupler Sparks** adds the foreground details including charge drawn into the joint, white ignition, the horizontal glint, orange sparks and the hot coupler cap.

The [Three.js adapter](../sparks.js) draws the branching plasma between the two effects as tapered ribbons. Edit `PATHS` there to move a branch.

Both effects use a local origin with the camera looking down the negative Z axis. Distances are in the same 1,932-unit space as the mech artwork.

## Timing

| Seconds | Beat |
| --- | --- |
| 0 to 0.4 | Charge gathers and short arcs test the plates |
| 0.4 | Ignition |
| 0.68 | Held pose, used for reduced motion and the first frame |
| 1.02 and 1.36 | Two softer voltage swells |
| 1.5 to 2.4 | Arcs let go and the glow settles |

The mech controls the clock. On the assembly slider, the discharge holds its pose at 40%, 73% and 97%. Scrub either way to replay the same seeded particles. The adapter steps the effects at a fixed 60 Hz because their forces depend on step size. If you change a beat, update the matching times in `sparks.js`.

## Check an edit

To change the effect in the source repository, save the JSON in this folder and run the following at the repository root after installing the website dependencies.

```sh
website/node_modules/.bin/nixie-fx validate website/assets/mech/nixie
npm run build:site
```

The website build includes the effects in the JavaScript bundle for both the live site and standalone mech. Reload after building. If your edit does not appear, check that you changed the source copy under `website/assets` rather than the generated copy under `website/dist`.
