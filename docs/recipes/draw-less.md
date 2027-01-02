# Draw only what the player can see

A browser game can look finished and still send the GPU millions of triangles nobody sees. This is a check you can do by reading the code, before you have a device to profile on. It finds waste. It does not tell you how many milliseconds you saved, so report counts as counts, and use [Find the real bottleneck](performance.md) when you can measure.

## Count first

List everything that is drawn and multiply it out:

> triangles × instances × passes

Passes are the part people forget. A mesh with an outline and a shadow is drawn three times. In one beach game, a few hundred small fish, rays and crabs came to 765,000 triangles this way, more than the sand and the water together. They were drawn even when the player looked inland.

Count from three or four real camera positions, not for the whole level. Then start with the biggest row.

## Check in this order

1. **Search for `frustumCulled = false`.** It is often added to stop something from disappearing and then forgotten. The real fix is a bounding sphere that is large enough for the wind, waves or skeleton that move the vertices in the shader.
2. **Split big instanced meshes by place.** Three.js culls an `InstancedMesh` as one object. One mesh for all the plants on the map is always in view. Use chunks of 10 to 30 m that share a material.
3. **Skip what something else hides.** The camera's view is only the first test. The sea bed is invisible through the surface at a flat angle. Land is invisible from under water. Fog hides everything beyond a known distance. In the same game this took the reef from 1.92 to 0.55 million triangles in the view from the beach.
4. **Keep moving and drawing apart.** Animals out of view still need to swim on, but they do not need matrices, uploads or draw calls.
5. **Give far things fewer triangles.** See the code below. Keep outlines for near things only.
6. **Look at what casts a shadow.** Leave out tiny and distant things, and outlines always. Things that never move can keep a saved shadow.
7. **Cut holes in terrain rings.** If a fine grid covers the middle of a coarse one, remove those triangles from the index. Throwing the pixels away in the fragment shader still pays for every vertex. Split each ring into parts so that the ones behind the camera are culled.
8. **Draw large backgrounds late.** Solid sand and sky should come after the things that stand in front of them, so covered pixels are never shaded. Set `renderOrder` for this. Three.js 0.188 sorts solid objects by material before distance, so near things do not reliably come first.
9. **Stop work that is painted over.** If one layer of a shader completely covers another, put the covered one in a branch. Leave a margin of a pixel or two around the edge, because neighbors need it for `fwidth` and mipmaps.
10. **Use small blurs for small radii.** A blur less than a pixel wide reads the same few texels again and again. Four well-placed reads can replace twenty.
11. **Freeze what never moves.** Set `matrixAutoUpdate = false`, and upload only the instances that changed with `addUpdateRange`.
12. **Warm up hidden shaders.** Anything that is skipped at the start compiles when it first appears. Draw it once during loading, or the first dive will stutter.

## Far versions without a visible swap

Keep the vertices and change only the index. Position, normal, color and texture stay exactly the same for every triangle that is left, so the light does not jump. Make the shorter index by leaving out whole small parts, or with `simplify` from [meshoptimizer](https://github.com/zeux/meshoptimizer), which returns an index into the same vertices.

```js
import * as THREE from 'three'

// The same vertices with another list of triangles. Dispose all versions together: they share buffers.
export function withIndex(geometry, index) {
  const far = new THREE.BufferGeometry()
  for (const name in geometry.attributes) far.setAttribute(name, geometry.attributes[name])
  far.setIndex(index)
  far.boundingSphere = geometry.boundingSphere
  far.boundingBox = geometry.boundingBox
  return far
}

// versions: [near, middle, far]. ends: where near and middle end, in metres, for example [18, 36].
export class Swap {
  constructor(mesh, versions, ends) {
    if (!mesh.boundingSphere && mesh.isInstancedMesh) mesh.computeBoundingSphere()
    if (!mesh.isInstancedMesh && !versions[0].boundingSphere) versions[0].computeBoundingSphere()
    Object.assign(this, { mesh, versions, ends, now: 0, ball: new THREE.Sphere() })
  }

  update(eye) {
    const { mesh, versions, ends, ball } = this
    ball.copy(mesh.isInstancedMesh ? mesh.boundingSphere : versions[0].boundingSphere).applyMatrix4(mesh.matrixWorld)
    const d = ball.distanceToPoint(eye)
    let k = this.now
    while (k < ends.length && d > ends[k] * 1.12) k++ // leave late
    while (k > 0 && d < ends[k - 1]) k-- // come back early, so a player on the line sees no flicker
    if (k !== this.now) mesh.geometry = versions[this.now = k]
  }
}
```

Measure the distance to the edge of the bounds, not to the center, or the near side of a large chunk changes too early. An outline made from the same mesh must swap at the same moment.

## Traps

- **Cheaper materials are not always identical.** In Three.js 0.188, `MeshStandardMaterial` also dims diffuse light by what the surface reflects. Switching to `MeshLambertMaterial` can change approved lighting even when nothing looks shiny. Compare pictures first.
- **Some small shapes are already minimal.** Leaves with four triangles cannot lose any without changing the outline of the tree. Use fewer and larger leaves from the start.
- **Engine rules change.** Read the sorting, culling and lighting code of the version you have installed.
- **A missing object looks like a speed-up.** Take the same views before and after with a fixed random seed: near, far, from above, in first person, and on both sides of anything that hides things. Check that the console has no shader errors. Then move through each swap distance, because stills do not show popping.
