# Hide repeating textures

A seamless texture can still look fake. Once ten copies of it are in view, the eye finds the same patch again and again and the surface turns into wallpaper. Water, sand, grass, rock and long walls show it first. The fix is usually called **hex tiling** or **stochastic tiling**, combined with **macro variation**.

## Look for it

Check every large surface from three cameras: where the player stands, far away at a low angle, and straight down from high above. Repeats that hide at eye level show up clearly from above. Look for the same blob twice, a woven or grid look, and detail that is equally strong everywhere.

Check every layer. On an ocean, the surface ripples, the light pattern on the sea bed, the foam and the dark reef patches can each repeat separately.

## Fix it in this order

1. **Repair the tile.** One bright stone or dark stain will be noticed in every copy. Paint it out first.
2. **Hex tile the layers people can recognize.** Each soft hexagon reads a different random part of the texture, so neighbors never match.
3. **Add macro variation.** Change strength, color or wear slowly over tens of metres. On water, use gusts, sand drifts and depth. On land, use damp patches, wear and a second material.
4. **Draw large one-off shapes from noise.** Reefs, clearings and puddles should not come from a small tiled mask.

Rotating a second copy of the same tile or multiplying two scales helps a little, but the grid often survives. Keep brick, planks and paving out of hex tiling, because it breaks their joints. For those, shift whole rows and add wear on top. The [texture field guide](../../skills/authoring-textures/references/field-guide.md#5-breaking-repetition) has examples.

## Code for Three.js

This needs WebGL 2. One small texture of random numbers feeds both the hexagons and the large noise.

```js
import * as THREE from 'three'

export function noiseTexture(size = 256) {
  const data = new Uint8Array(size * size * 4)
  let s = 91
  for (let i = 0; i < data.length; i++) {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    data[i] = (t ^ (t >>> 14)) >>> 24
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}
```

```glsl
uniform sampler2D uNoise; // noiseTexture()

vec2 random2(vec2 cell) { return texelFetch(uNoise, ivec2(cell) & 255, 0).rg; }

// Smooth noise from one texture read. It repeats only after 256 cells.
float noise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  f = f * f * (3. - 2. * f);
  return textureLod(uNoise, (i + f + .5) / 256., 0.).b;
}

// Three nearest hexagons: a random shift and a weight for each.
void hexCells(vec2 uv, float density, out vec3 w, out vec2 a, out vec2 b, out vec2 c) {
  vec2 st = mat2(1., 0., -.57735027, 1.15470054) * uv * density;
  vec2 cell = floor(st);
  vec3 f = vec3(st - cell, 0.);
  f.z = 1. - f.x - f.y;
  float s = step(0., -f.z), s2 = 2. * s - 1.;
  w = vec3(-f.z * s2, s - f.y * s2, s - f.x * s2);
  w *= w; w *= w;                      // sharp borders keep the detail crisp
  w /= w.x + w.y + w.z;
  w *= step(.03, w);                   // drop weak reads
  w /= w.x + w.y + w.z;
  a = random2(cell + s);
  b = random2(cell + vec2(s, 1. - s));
  c = random2(cell + vec2(1. - s, s));
}

// dx and dy are dFdx(uv) and dFdy(uv), taken before any branch.
// density is hexagons per tile. Start near 1.7.
vec4 hexTile(sampler2D map, vec2 uv, vec2 dx, vec2 dy, float density) {
  vec3 w; vec2 a, b, c;
  hexCells(uv, density, w, a, b, c);
  vec4 sum = vec4(0.);
  if (w.x > 0.) sum += w.x * textureGrad(map, uv + a, dx, dy);
  if (w.y > 0.) sum += w.y * textureGrad(map, uv + b, dx, dy);
  if (w.z > 0.) sum += w.z * textureGrad(map, uv + c, dx, dy);
  return sum;
}
```

Use the same shifts and weights for the color, height, roughness and normal of one material. For a map of slopes that averages to zero, blend the slopes and divide by `sqrt(dot(w, w))`. Otherwise the borders between hexagons look flat.

Then add the slow change on top:

```glsl
vec3 color = hexTile(uSand, uv, dFdx(uv), dFdy(uv), 1.7).rgb;
color *= mix(.82, 1.12, noise(worldPosition.xz / 19.) * .65 + noise(worldPosition.xz / 7.) * .35);
```

## Traps

- **Seams around each hexagon.** Use `textureGrad` with gradients from the original UV. A normal texture read sees the random jump and picks the blurriest mip.
- **It became slow.** Most pixels need one or two reads, but 16× anisotropic filtering multiplies each one. On our test ocean, moving the noise into a texture and lowering filtering to 4× brought the frame cost back to about what it was before the fix. Skip layers that are too faint or too far away to see.
- **Bands in the noise.** A simple linear congruential generator can line up from row to row in a power-of-two texture. Use the generator above.
- **Fine stripes at a distance.** Repeats made with `sin()` have no mipmaps. Fade them out when one wave gets close to the size of a pixel.

## Check the result

Save a picture from the same camera before and after. Shift a copy of each picture over itself and compare. In a tiled surface some shift matches strongly. In a fixed one no shift stands out from the noise. Our ocean went from 0.54 to 0.13 on a scale where 1 is an exact copy. Then watch it move, because a still cannot show sliding or shimmering.

The method comes from [Heitz and Neyret](https://eheitzresearch.wordpress.com/722-2/) and [Mikkelsen’s practical version](https://github.com/mmikk/hextile-demo).
