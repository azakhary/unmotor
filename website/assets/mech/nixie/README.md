# Elbow Sun

Open this folder in [NixieFX](https://nixiefx.com/editor) to edit the miniature fusion reactor in the mech's right elbow. It simmers, ignites and settles again every five seconds.

## What NixieFX draws

**Solar Light** (`effects/coupler-bloom.json`) is one sprite per light, alive for the whole cycle.

- *Warm Air* and *Corona* sit behind the sphere and fade into the page without an edge.
- *Spill on Upper Arm* and *Spill on Forearm Coupler* warm the air around the hardware.
- *Ignition Core* sits in front of the sphere and brings the white heat through its surface.

**Solar Eruptions** (`effects/coupler-sparks.json`) holds the short-lived particles.

- *Limb Plasma* swells out of the edge of the sun and sinks back.
- *Boiling Cells* flash and stretch on its face.
- *Returning Stream 1 and 2* are currents of fine fire that leave the surface, bend and land on it again.
- *Ignition Licks* are the longer flares thrown at the peak.

## What the shaders draw

The [Three.js adapter](../sparks.js) draws the translucent sun, broad currents of orange and gold on its surface, and two magnetic loops. Edit `ARCHES` there to move a prominence. The [veils](../veils.js) around the sun, the [heat ripple](../heat-haze.js) and the light on the armour are separate code.

## Space and timing

The origin is the centre of the sun, with +X right, +Y up and the camera looking down the negative Z axis. Distances use the same 1,932-unit space as the mech artwork. The sun has a radius of 71. The two sockets end short of the surface, leaving an air gap. The backlight shows through the thinner edges of the sun. The foreground effects add brighter patches to its face.

| Phase, seconds | Beat |
| --- | --- |
| 0 | Simmer |
| 1.5 to 2.5 | Ignition builds |
| 2.5 | Peak |
| 2.5 to 4 | Heat rolls back |
| 5 | Identical to 0 |

The mech controls the clock. *Solar Light* starts 0.1 seconds before phase 0 and ends 0.1 seconds after phase 5, and its curves must match at both ends. *Solar Eruptions* plays 1.6 seconds past the cycle so that late flares can land during the next simmer. Start no burst after 5 seconds, and keep lifetimes under 1.6 seconds. The adapter uses fixed 60 Hz steps and a fixed seed. It keeps a single cycle of billboard positions, sizes and colors in memory for the assembly slider. If you add a different renderer such as trails, update the replay code in `sparks.js` to include that geometry.

In NixieFX, *Radial* velocity offsets a particle by its current value times its age. The flares use a straight line from a positive value to just below zero, which carries them out and back.

## Check an edit

To change the effect in the source repository, save the JSON in this folder and run the following at the repository root after installing the website dependencies.

```sh
website/node_modules/.bin/nixie-fx validate website/assets/mech/nixie
npm run build:site
```

The website build includes the effects in the JavaScript bundle for both the live site and standalone mech. Reload after building. If your edit does not appear, check that you changed the source copy under `website/assets` rather than the generated copy under `website/dist`.
