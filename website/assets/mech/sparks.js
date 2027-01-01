import { ThreeVfxEffectInstance } from 'nixie-fx/three';
import bloom from './nixie/effects/coupler-bloom.json';
import sparks from './nixie/effects/coupler-sparks.json';

// A power-up at the elbow. NixieFX plays the light, glints and sparks. The branching
// plasma between them is live ribbon geometry. Both are functions of one clock, so any
// moment can be reached from either side and looks the same.
const LOOP = 24;
const DURATION = bloom.timeline.duration;
const RATE = 60; // NixieFX steps per second
const IGNITE = 0.4;
const KEY = 0.68; // the held pose: frame zero, and each contact on the slider
// Loop seconds of each held pose. The forearm releases at 5.1 and seats at 10.2,
// and the coupler ignites on both.
const DISCHARGES = [0, 2.7, 5.38, 7.95, 10.48, 13.2, 15.9, 18.6, 21.3];
const LOCKS = [0.4, 0.73, 0.97]; // slider: forearm, shell, full power
const SLIDER = 0.05; // slider length of one second

const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
// Smooth value noise in time, one channel per id.
const drift = (id, t) => { const k = Math.floor(t), f = smooth(0, 1, t - k); return hash(id, k) * (1 - f) + hash(id, k + 1) * f; };

function clock(time, manual) {
  if (manual != null) {
    const lock = LOCKS.findLast(at => manual >= at - KEY * SLIDER);
    return lock === undefined ? [-1, 0] : [(manual - lock) / SLIDER + KEY, 0];
  }
  const t = (time + KEY) % LOOP, i = DISCHARGES.findLastIndex(at => t >= at);
  return [t - DISCHARGES[i], i];
}

// Paths are drawn from the contact, +x right and +y up, in 1932-unit artwork space.
const CONTACT = [9, 5];
// kind: blade = straight plasma shard, arc = lightning off the joint, crawl = over plates
const PATHS = [
  // [kind, half width, start, points]
  ['body', 40, .00, [[-4, -4], [42, 42], [108, 90], [174, 137], [222, 170], [325, 253]]],
  ['body', 20, .02, [[0, 2], [50, 38], [122, 84], [196, 138], [262, 196]]],
  ['blade', 7, .00, [[0, 0], [150, 122], [300, 236]]],
  ['blade', 6, .02, [[0, 0], [84, 92], [150, 148]]],
  ['blade', 5, .03, [[4, 0], [96, 62], [190, 128]]],
  ['blade', 4.5, .01, [[0, 0], [20, 48], [36, 96]]],
  ['blade', 4, .03, [[0, 0], [34, 52], [58, 82]]],
  ['blade', 4, .02, [[0, 0], [-8, 34], [-14, 62]]],
  ['blade', 4, .03, [[0, 0], [52, 24], [104, 42]]],
  ['blade', 3.5, .02, [[0, 0], [44, 4], [82, 6]]],
  ['blade', 3.5, .03, [[0, 0], [-26, 14], [-48, 32]]],
  ['blade', 3.5, .04, [[0, 0], [22, -30], [34, -56]]],
  // the two loops that leave the bolt and rejoin it
  ['arc', 2.3, .04, [[30, 34], [62, 70], [88, 92], [90, 122], [96, 138], [127, 147], [146, 128], [172, 142], [201, 168], [228, 194]]],
  ['arc', 2.3, .05, [[44, 36], [94, 66], [118, 86], [150, 108], [184, 96], [192, 124], [195, 152], [250, 172]]],
  ['arc', 1.9, .06, [[60, 54], [104, 76], [132, 116], [160, 112], [188, 150], [214, 152], [240, 184], [268, 206]]],
  ['arc', 1.5, .08, [[127, 147], [134, 128], [158, 122]]],
  ['arc', 1.5, .08, [[201, 168], [214, 184], [222, 206], [232, 214]]],
  ['arc', 1.4, .07, [[88, 92], [72, 104], [66, 122]]],
  // upper arm
  ['crawl', 2.1, .05, [[-4, 6], [-18, 46], [-22, 66], [-42, 88], [-66, 84], [-76, 101], [-90, 122]]],
  ['crawl', 1.3, .09, [[-22, 66], [-34, 62], [-46, 70]]],
  ['crawl', 1.2, .10, [[-66, 84], [-80, 80], [-88, 86]]],
  // across the forearm shell
  ['crawl', 2.0, .05, [[8, 8], [56, 14], [99, 19], [119, 31], [141, 38]]],
  ['crawl', 1.3, .09, [[99, 19], [112, 12], [126, 14]]],
  ['crawl', 2.1, .06, [[8, -2], [52, -12], [75, -33], [94, -28], [117, -47], [151, -49]]],
  ['crawl', 1.3, .09, [[94, -28], [110, -20], [122, -24]]],
  ['crawl', 1.3, .10, [[75, -33], [82, -50], [98, -58]]],
  // down to the red plate
  ['crawl', 2.4, .06, [[2, -4], [14, -42], [42, -80], [52, -94], [80, -113], [90, -141], [94, -170], [116, -198]]],
  ['crawl', 1.5, .10, [[90, -141], [92, -158], [84, -184], [86, -200]]],
  ['crawl', 1.3, .09, [[42, -80], [36, -98], [40, -112]]],
  ['crawl', 1.4, .08, [[2, -4], [2, -30], [6, -56]]],
];

// Each ribbon is drawn as haze, then cyan, then white, across all paths, so a hot core
// is never covered by a neighbour's glow. [width multiple, width added, opacity, layer]
const LAYERS = {
  body: [[1.9, 8, .5, 0], [1, 0, 1, 3]],
  blade: [[2.2, 9, .3, 0], [1.25, 1.5, .95, 1], [.62, 0, 1, 2]],
  arc: [[2.5, 11, .42, 0], [1.9, 1.6, 1, 1], [1, 0, 1, 2]],
  crawl: [[2.5, 12, .5, 0], [1.9, 1.7, 1, 1], [1, 0, 1, 2]],
};

const VERTEX = /* glsl */`
attribute vec4 info; // across, along, layer, opacity
varying vec4 vInfo;
void main(){ vInfo=info; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const FRAGMENT = /* glsl */`
precision highp float;
varying vec4 vInfo; uniform float uTime;
float rnd(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+1.),f.x),f.y); }
void main(){
  float d=abs(vInfo.x), e=1.-d, layer=vInfo.z, a; vec3 c;
  if(layer<.5){ a=e*e; c=vec3(.25,.58,1.); }
  else if(layer<1.5){ a=smoothstep(0.,.8,e); c=mix(vec3(.10,.62,1.),vec3(.36,.88,1.),e); }
  else if(layer<2.5){ a=smoothstep(0.,.45,e); c=mix(vec3(.66,.95,1.),vec3(1.),smoothstep(.1,.6,e)); }
  else {
    // plasma: filaments of charge run outward through a soft cyan sheath
    float u=vInfo.y;
    float n=.62*noise(vec2(u*5.-uTime*4.2,vInfo.x*4.5+9.))+.38*noise(vec2(u*11.-uTime*7.,vInfo.x*11.));
    float heat=e+(n-.5)*.85;
    a=smoothstep(.02,.8,heat)*smoothstep(0.,.5,e)*(1.-.35*u);
    c=mix(vec3(.16,.62,1.),vec3(.36,.90,1.),smoothstep(.1,.5,heat)*(1.-.45*u));
    c=mix(c,vec3(.95,1.,1.),smoothstep(.55,1.,heat+.3*(1.-u)-.1));
  }
  gl_FragColor=vec4(c,a*vInfo.w);
}`;

// Break long runs into kinks, the same way every time.
function lightning(points, kind, id) {
  const step = kind === 'body' || kind === 'blade' ? 18 : 11, kink = kind === 'arc' ? 2.6 : kind === 'crawl' ? 2.2 : 0;
  const out = [];
  points.forEach(([x, y], i) => {
    out.push([x + CONTACT[0], y + CONTACT[1]]);
    const next = points[i + 1];
    if (!next) return;
    const dx = next[0] - x, dy = next[1] - y, l = Math.hypot(dx, dy), n = Math.floor(l / step);
    for (let k = 1; k <= n; k++) {
      const f = k / (n + 1), off = hash(id * 17 + i, k) * kink;
      out.push([x + dx * f - dy / l * off + CONTACT[0], y + dy * f + dx / l * off + CONTACT[1]]);
    }
  });
  const along = [0];
  for (let i = 1; i < out.length; i++) along.push(along[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { points: out, along: along.map(v => v / along.at(-1)) };
}

function createPlasma(THREE) {
  const ribbons = PATHS.map(([kind, width, delay, points], id) => ({ id, kind, width, delay, ...lightning(points, kind, id) }));
  const strips = ribbons.flatMap(r => LAYERS[r.kind].map(layer => ({ r, layer })))
    .sort((a, b) => [0, 2, 3, 1][a.layer[3]] - [0, 2, 3, 1][b.layer[3]]); // haze, body, cyan, white
  const count = strips.reduce((n, s) => n + s.r.points.length * 2, 0);
  const position = new Float32Array(count * 3), info = new Float32Array(count * 4), index = [];
  let at = 0;
  for (const s of strips) {
    s.at = at;
    s.r.along.forEach((u, i) => {
      for (const side of [-1, 1]) { info.set([side, u, s.layer[3], 0], at * 4); at++; }
      if (i) index.push(at - 4, at - 3, at - 2, at - 2, at - 3, at - 1);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('info', new THREE.BufferAttribute(info, 4).setUsage(THREE.DynamicDrawUsage));
  geometry.setIndex(index);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { uTime: { value: 0 } },
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Plasma Arcs';
  mesh.frustumCulled = false;

  // voltage: a hard first surge, then two softer swells
  const swell = t => .84 + .34 * Math.exp(-(((t - .46) / .07) ** 2)) + .2 * Math.exp(-(((t - 1.02) / .11) ** 2)) + .13 * Math.exp(-(((t - 1.36) / .1) ** 2));

  function shape(r, t, cycle) {
    const charge = r.kind === 'crawl' || r.id === 5 || r.id === 7;
    const body = r.kind === 'body', blade = r.kind === 'blade';
    // while charging, short feelers test the plates; then everything leaves the joint at once
    const gather = charge ? .95 * smooth(.04 + r.delay, .3, t) * (.7 + .3 * drift(r.id + 40, t * 9)) : 0;
    const fired = smooth(IGNITE - .01, IGNITE + .03, t - r.delay * .4);
    const reach = Math.max(charge ? .52 * smooth(.04, .34, t) : 0, smooth(0, .12, t - IGNITE - r.delay * .5) * 1.15);
    const last = body ? 1.72 : blade ? 1.58 + .2 * hash(r.id, 3) : 1.78 + .34 * hash(r.id, 5);
    const settle = 1 - smooth(last - .34, last + .12, t);
    // every branch breathes on its own beat after the held pose, never all together
    const calm = smooth(KEY, KEY + .2, t);
    const breath = body ? 1 : 1 - calm * .5 * clamp01(.5 + .9 * drift(r.id + 80, t * 5.5));
    return {
      opacity: Math.max(gather, fired) * settle * breath,
      reach, width: r.width * swell(t) * (body ? .3 + .7 * settle : .6 + .4 * settle),
      // authored lines at the held pose; they wander after it and re-form on each swell
      wander: body ? 1.5 * calm : blade ? 2 * calm : 2 + 5 * calm + (cycle ? 3.5 : 0),
      roll: cycle * 31 + (t > .98 ? 7 : 0) + (t > 1.33 ? 7 : 0),
    };
  }

  const moved = ribbons.map(r => r.points.map(p => [...p]));
  function update(t, cycle) {
    material.uniforms.uTime.value = t + cycle * 1.7;
    const shapes = ribbons.map(r => {
      const s = shape(r, t, cycle), n = r.points.length;
      r.points.forEach(([x, y], i) => {
        const hold = Math.min(1, r.along[i] * 5) * s.wander, id = r.id * 53 + i * 7 + s.roll;
        // broad bends carry the line, a little jitter keeps it electric
        const broad = Math.sin(i * .55 + r.id + s.roll), q = moved[r.id][i];
        q[0] = x + hold * (broad * drift(r.id + s.roll, t * 7) + .45 * drift(id, t * 15));
        q[1] = y + hold * (broad * drift(r.id + s.roll + 9, t * 7) + .45 * drift(id + 3, t * 15));
      });
      s.n = n;
      return s;
    });
    for (const { r, layer, at: start } of strips) {
      const s = shapes[r.id], p = moved[r.id], [scale, add, opacity, kind] = layer, span = kind === 0 ? 2 : 1;
      for (let i = 0; i < s.n; i++) {
        const u = r.along[i], a = p[Math.max(0, i - span)], b = p[Math.min(s.n - 1, i + span)];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
        const taper = r.kind === 'body' ? Math.min(1, .5 + u * 3) * (1 - u) ** 1.15 * 1.5
          : r.kind === 'blade' ? Math.min(1, .55 + u * 2.4) * (1 - u)
          : (1 - .55 * u) * Math.min(1, (1 - u) * 7 + .05);
        const w = (s.width * scale + add * s.opacity) * taper, k = start + i * 2;
        position[k * 3] = p[i][0] + nx * w; position[k * 3 + 1] = p[i][1] + ny * w;
        position[k * 3 + 3] = p[i][0] - nx * w; position[k * 3 + 4] = p[i][1] - ny * w;
        info[k * 4 + 3] = info[k * 4 + 7] = opacity * s.opacity * (1 - smooth(s.reach - .12, s.reach + .01, u));
      }
    }
    geometry.attributes.position.needsUpdate = geometry.attributes.info.needsUpdate = true;
  }
  return { mesh, update, dispose() { geometry.dispose(); material.dispose(); } };
}

export function createSparks(THREE, camera) {
  const group = new THREE.Group();
  group.name = 'NixieFX · Coupler Discharge';
  const play = (effect, seed) => new ThreeVfxEffectInstance({ effect, camera, seed, autoStart: false, captureDebugTransforms: false });
  const under = play(bloom, 1932), over = play(sparks, 1932), plasma = createPlasma(THREE);
  group.add(under.root, plasma.mesh, over.root); // draw order: glow, arcs, then sparks and ignition
  const parts = [under.root, plasma.mesh, over.root];
  let lastTime = -1, lastCycle = -1, frame = 0;

  function update(time, manual) {
    const [t, cycle] = clock(time, manual), live = t >= 0 && t < DURATION;
    for (const part of parts) part.visible = live;
    if (!live || (t === lastTime && cycle === lastCycle)) return;
    // The runtime's forces depend on the step size, so the effects always take the same
    // 60 Hz steps. Going back, or on to a new discharge, replays them from the seed.
    const target = Math.round(t * RATE);
    if (cycle !== lastCycle || target < frame) { under.seek(0); over.seek(0); frame = 0; }
    while (frame < target) { frame++; under.advanceTo(frame / RATE); over.advanceTo(frame / RATE); }
    plasma.update(t, cycle);
    lastTime = t; lastCycle = cycle;
  }
  return { group, update, dispose() { under.destroy(); over.destroy(); plasma.dispose(); } };
}
