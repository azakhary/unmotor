// The pilot's face adapts Humanoit's procedural Anime surface to a fixed
// expression and a 16-sided head. No external character package or textures.
// https://github.com/azakhary/humanoit/blob/959065747c8c8a414a30b73dd648870ffa357086/src/portrait/anime-surface.js
/*
MIT License

Copyright (c) 2026 Avetis Zakharyan and Humanoit contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

// Origin at the seat, +Z forward, crown at y=1. Bake the fixed pose into a
// single indexed mesh so the pilot costs one draw call even in the full rig.
export function createPilot(THREE) {
  const p = [], normals = [], colors = [], indices = [];
  const v = (...xyz) => new THREE.Vector3(...xyz);
  const ivory = 0xf5eee0, seal = 0x171c23, iron = 0x39424a, signal = 0xe43216;
  const flight = 0xe9551f, brass = 0xffb54f, skin = 0xf3b087, black = 0x241925;
  function add(geometry, color, center, scale, rotation) {
    const tint = new THREE.Color(color);
    const offset = p.length / 3;
    const q = rotation?.isQuaternion ? rotation : new THREE.Quaternion()
      .setFromEuler(new THREE.Euler(...(rotation || [0, 0, 0])));
    geometry.applyMatrix4(new THREE.Matrix4().compose(v(...center), q, v(...scale)));
    p.push(...geometry.attributes.position.array);
    normals.push(...geometry.attributes.normal.array);
    for (let i = 0; i < geometry.attributes.position.count; i++) colors.push(tint.r, tint.g, tint.b);
    for (const i of geometry.index.array) indices.push(i + offset);
    geometry.dispose();
  }
  const oval = (color, center, radii, tilt) =>
    add(new THREE.SphereGeometry(1, Math.max(...radii) > .14 ? 12 : 8, Math.max(...radii) > .14 ? 6 : 4), color, center, radii, tilt);
  const box = (color, center, size, tilt) =>
    add(new THREE.BoxGeometry(), color, center, size, tilt);
  function tube(color, a, b, r, end = r) {
    const dir = v(...b).sub(v(...a));
    const q = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), dir.clone().normalize());
    add(new THREE.CylinderGeometry(end, r, dir.length(), 8), color,
      v(...a).lerp(v(...b), .5).toArray(), [1, 1, 1], q);
  }

  // Sample directly at chin, cheek, eye and crown heights. Keep the bridge,
  // tip and eye sockets even though the whole face may be just 12 pixels tall.
  const profile = [
    [0,0,.294,.294], [.048,.123,.352,.035], [.105,.209,.376,-.148],
    [.16,.259,.395,-.227], [.225,.301,.398,-.26], [.281,.327,.38,-.328],
    [.41,.358,.362,-.402], [.5,.373,.418,-.43], [.59,.38,.431,-.438],
    [.7,.374,.416,-.424], [.8,.343,.37,-.383], [.9,.271,.285,-.302], [1,0,0,0],
  ];
  const face = new THREE.BufferGeometry(), points = [], triangles = [];
  const bell = x => Math.exp(-x * x);
  for (const [y, width, front, back] of profile) {
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      const x = width * Math.sin(angle), c = Math.cos(angle);
      const orbit = -.017 * bell((Math.abs(x) - .21) / .156) * bell((y - .46) / .114);
      const bridge = .052 * bell((y - .368) / .109) * bell(x / .074);
      const tip = .061 * bell((y - .281) / .044) * bell(x / .064);
      const z = (front + back + c * (front - back)) / 2 + Math.max(c, 0) * (orbit + bridge + tip);
      const a = points.length / 3, b = i === 15 ? a - 15 : a + 1;
      if (a >= 16) triangles.push(a - 16, b - 16, a, a, b - 16, b);
      points.push(x, y, z);
    }
  }
  face.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  face.setIndex(triangles);
  face.computeVertexNormals();
  add(face, skin, [0, .565, .061], [.46, .42, .46]);

  // Open flight helmet with an offset ear mic and a racing stripe.
  oval(seal, [0, .755, -.012], [.215, .224, .202]);
  oval(ivory, [0, .8, -.044], [.231, .20, .217]);
  oval(ivory, [0, .9, .06], [.22, .095, .21]);
  // Aligned latitude bands keep the stripe readable at icon sizes.
  add(new THREE.SphereGeometry(1, 2, 6, Math.PI * .46, Math.PI * .08, 0, Math.PI * .66),
    signal, [0, .9, .06], [.222, .1, .215]);
  oval(seal, [0, .843, .118], [.207, .032, .154]);
  oval(black, [0, .63, .237], [.038, .008, .011]);
  for (const s of [-1, 1]) {
    oval(black, [s * .079, .737, .205], [.027, .034, .025]);
    oval(ivory, [s * .079 - .006, .751, .227], [.008, .008, .005]);
    oval(black, [s * .079, .783, .225], [.049, .01, .012], [0, s * .39, s * .09]);
    oval(seal, [s * .188, .736, .042], [.064, .118, .131]);
    oval(ivory, [s * .215, .737, .04], [.062, .099, .116]);
    tube(signal, [s * .255, .734, .05], [s * .28, .734, .05], .066);
    oval(iron, [s * .28, .734, .05], [.009, .04, .041]);
  }
  tube(seal, [.217, .698, .108], [.105, .622, .246], .013);
  oval(seal, [.096, .622, .246], [.045, .022, .021]);

  // Pressurized suit, chest harness and hands wrapped around two grips.
  oval(flight, [0, .307, -.026], [.296, .285, .19]);
  oval(iron, [0, .553, .014], [.218, .059, .205]);
  oval(seal, [0, .588, .014], [.188, .037, .177]);
  box(seal, [0, .328, .151], [.28, .163, .044]);
  box(ivory, [0, .341, .18], [.15, .071, .018]);
  for (const s of [-1, 1]) {
    const shoulder = [s * .277, .432, .002], elbow = [s * .36, .19, .11];
    const hand = [s * .272, .31, .35];
    const sleeve = [s * .306, .347, .04];
    tube(flight, sleeve, elbow, .105, .087);
    oval(ivory, shoulder, [.12, .11, .12]);
    tube(ivory, shoulder, sleeve, .111, .116);
    tube(seal, [s * .196, .493, .135], [s * .103, .143, .144], .044);
    box(brass, [s * .173, .403, .18], [.072, .052, .024], [0, 0, -s * .24]);
    oval(iron, elbow, [.09, .084, .09]);
    tube(flight, elbow, hand, .095, .076);
    tube(iron, [s * .28, .085, .425], [s * .27, .39, .354], .032);
    oval(seal, hand, [.083, .079, .082]);
    oval(iron, [s * .25, .307, .402], [.061, .046, .042]);
    tube(iron, [s * .132, .1, 0], [s * .158, .122, .39], .125, .106);
    oval(seal, [s * .158, .122, .39], [.11, .12, .095]);
  }
  const mesh = new THREE.BufferGeometry();
  for (const [key, data] of Object.entries({ position: p, normal: normals, color: colors })) {
    mesh.setAttribute(key, new THREE.Float32BufferAttribute(data, 3));
  }
  mesh.setIndex(indices);
  const group = new THREE.Group();
  group.name = 'Pilot';
  group.add(new THREE.Mesh(mesh, new THREE.MeshLambertMaterial({ vertexColors: true })));
  return group;
}
