// The seated pilot, seat, console and cockpit tub, built with the same Builder
// as the armour: one rig, one shader, one wireframe. Coordinates are plate units.
// The head under the helmet adapts Humanoit's procedural Anime surface to a fixed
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

const BONE = 'seat';

// canopy.webp pixel (crop at 700,345 of the 2048 painting) -> plate units
const px = (x, y, z) => [(700 + x) * 1932 / 2048, (345 + y) * 1932 / 2048, z];

// local frame: +x viewer's right, +y up, +z the way the pilot faces
function frame([ox, oy, oz], yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return (x, y, z) => {
    const Y = y * cp - z * sp, Z = y * sp + z * cp;
    return [ox + x * cy - Z * sy, oy - Y, oz + x * sy + Z * cy];
  };
}

export function buildPilot(b) {
  const H = b.hull.bind(b, BONE), C = b.lathe.bind(b, BONE), K = b.link.bind(b, BONE);

  // ── tub: recessed bulkhead with raised frames, seat in front of it
  H('cGraphite', [px(122, 256, 30), px(130, 176, 28), px(150, 122, 26), px(178, 86, 24), px(292, 84, 24), px(338, 108, 24), px(312, 206, 28), px(268, 266, 32), px(190, 290, 34)], null, { d: 12, taper: 0.04 });
  K('cGraphite', px(284, 84, 38), px(316, 122, 38), 12, 12, 0.6);
  K('cGraphite', px(316, 122, 38), px(290, 212, 40), 12, 12, 0.6);
  K('cGraphite', px(160, 98, 36), px(136, 168, 38), 10, 10, 0.6);
  K('cGraphite', px(136, 168, 38), px(128, 244, 40), 10, 10, 0.6);
  H('cLeather', [px(236, 124, 44), px(286, 120, 44), px(294, 130, 44), px(292, 176, 46), px(284, 184, 46), px(238, 186, 46)], null, { d: 13, taper: 0.08, bevel: 5 });
  H('cLeather', [px(200, 190, 46), px(286, 186, 46), px(298, 200, 48), px(288, 244, 50), px(262, 280, 52), px(196, 284, 52)], null, { d: 15, taper: 0.08, bevel: 6 });

  // ── torso, shoulders, arms reaching the console
  const T = frame(px(228, 234, 76), 0.42, 0);
  const ring = (y, rx, rz, n = 20) => Array.from({ length: n }, (_, j) => {
    const a = j / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 0.8;
    return T(Math.sign(s) * Math.abs(s) ** e * rx, y, Math.sign(c) * Math.abs(c) ** e * rz);
  });
  b.form(BONE, [ring(29, 19, 15), ring(21, 36, 20), ring(8, 45, 25), ring(-14, 43, 27), ring(-42, 37, 25)], 'cSuit');
  C('cGraphite', T(0, 24, 2), T(-2, 40, 6), [[0, 24], [0.3, 25], [0.35, 21], [0.7, 21], [1, 18]], 20);
  for (const s of [-1, 1]) {
    const shoulder = T(s * 44, 10, 0), elbow = T(s * 55, -22, 12), wrist = T(s * 34, -31, 44), hand = T(s * 27, -32, 54);
    C('cSuit', T(s * 33, 18, 0), T(s * 58, 1, 2), [[0, 13], [0.25, 18], [0.6, 18], [0.85, 14], [1, 8]], 16);
    C('cSuit', shoulder, elbow, [[0, 15], [0.5, 14.5], [0.9, 12.5], [1, 9]], 14);
    C('cSuit', elbow, wrist, [[0, 11], [0.3, 12.5], [0.9, 10], [0.9, 11, 'cGraphite'], [1, 10.5]], 14);
    C('cGraphite', wrist, hand, [[0, 8], [0.4, 10.5], [0.8, 9.5], [1, 6]], 12);
    // harness webbing and buckles
    K('cStrap', T(s * 25, 27, 6), T(s * 21, 6, 27), 10, 10, 0.34);
    K('cStrap', T(s * 21, 8, 27), T(s * 12, -36, 29), 10, 9, 0.34);
    K('cGraphite', T(s * 20.5, 7, 30), T(s * 18.5, -4, 31), 14, 14, 0.4);
  }
  K('cStrap', T(-34, -18, 25), T(34, -18, 25), 8, 8, 0.5);
  C('cBrass', T(0, -18, 28), T(0, -18, 34), [[0, 8], [0.6, 8], [1, 6]], 12);

  // ── head and helmet share one frame, so nothing slides when the mech turns
  const N = frame(px(222, 144, 88), 0.5, 0.14);
  const profile = [
    [0, 0, 0.294, 0.294], [0.048, 0.123, 0.352, 0.035], [0.105, 0.209, 0.376, -0.148],
    [0.16, 0.259, 0.395, -0.227], [0.225, 0.301, 0.398, -0.26], [0.281, 0.327, 0.38, -0.328],
    [0.41, 0.358, 0.362, -0.402], [0.5, 0.373, 0.418, -0.43], [0.59, 0.38, 0.431, -0.438],
    [0.7, 0.374, 0.416, -0.424], [0.8, 0.343, 0.37, -0.383], [0.9, 0.271, 0.285, -0.302], [1, 0, 0, 0],
  ];
  const bell = (x) => Math.exp(-x * x);
  b.form(BONE, profile.map(([y, width, front, back]) => Array.from({ length: 16 }, (_, i) => {
    const a = i * Math.PI / 8, x = width * Math.sin(a), c = Math.cos(a);
    const orbit = -0.017 * bell((Math.abs(x) - 0.21) / 0.156) * bell((y - 0.46) / 0.114);
    const bridge = 0.052 * bell((y - 0.368) / 0.109) * bell(x / 0.074);
    const tip = 0.061 * bell((y - 0.281) / 0.044) * bell(x / 0.064);
    const z = (front + back + c * (front - back)) / 2 + Math.max(c, 0) * (orbit + bridge + tip);
    return N(x * 68, (y - 0.56) * 68, z * 68);
  })), 'cLeather', { every: 4 });

  // helmet: poles at the ears, so the racing stripes are true bands over the crown
  const X = [-1, -0.97, -0.88, -0.74, -0.54, -0.34, -0.2, 0, 0.2, 0.34, 0.54, 0.74, 0.88, 0.97, 1], SEG = 36;
  const ball = (rx, ry, rz) => X.map((x) => Array.from({ length: SEG }, (_, j) => {
    const a = j / SEG * Math.PI * 2, r = Math.sqrt(1 - x * x);
    return N(x * rx, Math.sin(a) * r * ry, Math.cos(a) * r * rz);
  }));
  const side = (i) => Math.abs(X[i] + X[i + 1]) / 2;
  const band = (i) => side(i) > 0.2 && side(i) < 0.34;
  // j counts ten-degree steps from straight ahead, up over the crown and back
  const face = (i, j) => j >= 29 && side(i) < 0.81;
  const neck = (i, j) => j >= 23 && j < 29 && side(i) < 0.92;
  b.form(BONE, ball(42, 46, 45), (i, j) => (face(i, j) || neck(i, j) ? null : band(i) && j < 17 ? 'cRed' : 'cIvory'), { every: 2 });
  b.form(BONE, ball(40.4, 44, 43.4), (i, j) => (j >= 31 && side(i) < 0.9 ? 'cVisor' : null), { every: 2 });
  b.form(BONE, ball(39, 43, 41), (i, j) => (j >= 24 && j < 32 && side(i) < 0.92 ? 'cGraphite' : null), { every: 4 });
  // brow lip over the visor
  b.form(BONE, X.slice(2, 13).map((x) => Array.from({ length: 8 }, (_, j) => {
    const a = j * Math.PI / 4, r = Math.sqrt(1 - x * x) * 45.5 + Math.cos(a) * 2.4;
    return N(x * 43, 0.5 + Math.sin(a) * 2.6, r);
  })), 'cIvory', { every: 4 });
  for (const s of [-1, 1]) {
    C('cIvory', N(s * 33, -9, -2), N(s * 49, -9, -2), [[0, 20], [0.45, 20], [0.6, 18.5], [0.6, 15, 'cGraphite'], [0.72, 15], [0.72, 12.5, 'cIvory'], [0.95, 12], [1, 9]], 24);
    K('cIvory', N(s * 36, -20, 6), N(s * 27, -37, 25), 15, 12, 0.7); // cheek guard
  }
  // oxygen mask: muzzle, twin ventilators, hose to the chest
  C('cGraphite', N(0, -27, 24), N(0, -36, 50), [[0, 21], [0.4, 21], [0.55, 18], [0.85, 15], [1, 11]], 18);
  for (const s of [-1, 1]) C('cGraphite', N(s * 12, -37, 34), N(s * 20, -43, 50), [[0, 10], [0.5, 10.5], [0.5, 9], [0.65, 9], [0.65, 11], [0.95, 11], [1, 8]], 16);
  K('cGraphite', N(21, -43, 44), N(31, -54, 30), 8, 8, 1);
  K('cGraphite', N(31, -54, 30), T(24, 2, 31), 8, 8, 1);

  // ── console: raked faces, tucked behind the red sill
  H('cGraphite', [
    px(176, 222, 112), px(212, 222, 112), px(233, 240, 110), px(164, 238, 128), px(206, 241, 132),
    px(140, 264, 136), px(152, 284, 142), px(208, 284, 144), px(254, 264, 130),
  ], [[0, 1, 4, 3], [1, 2, 4], [3, 4, 7, 6, 5], [4, 2, 8, 7]], { d: 34, taper: 0.1, bevel: 2, lift: 2 });
}
