// Loose plasma around the elbow sun: three short-lived wisps that lift off, fold, and tear.
// Units are plate units with the sun at the origin. Every motion is a whole number of
// cycles in the 5 s phase, so any time can be drawn in any order, forwards or backwards.
const LOOP = 5;
const WISPS = [
  // start angle, arc, radius in, out | depth in, out, half width, eddy | seed, cycles, beat, strength
  [[1.42, -1.5, 84, 124], [30, -16, 18, 12], [0.7, 1, 0.47, 1.35]],   // long, off the upper right
  [[3.72, 1.15, 86, 116], [-8, 40, 14, 10], [3.9, 1, 0.66, 1.1]],   // shorter, under the left side
  [[5.62, 0.55, 82, 112], [12, 40, 7, 7], [8.3, 2, 0.34, 0.7]],      // a brief lick, lower right
];
const N = WISPS.length, ALONG = 120, ACROSS = 10, MOTES = 420;

const FLOW = /* glsl */`
  precision highp float;
  #define TAU 6.28318530718
  uniform vec4 uA[${N}], uB[${N}], uC[${N}];
  uniform float uPhase, uHeat;
  // eddies of three sizes; their spatial rates share no common period
  vec3 eddy(float u, float s) {
    float q = TAU * uPhase;
    return vec3(sin(u * 5.3 - q + s), sin(u * 4.1 - q + s * 2.3), sin(u * 4.7 + q + s * 1.7))
      + .50 * vec3(sin(u * 11.9 - q * 2. + s * 3.1), sin(u * 9.7 - q * 3. + s), sin(u * 10.3 - q * 2. + s * 4.3))
      + .20 * vec3(sin(u * 23.3 - q * 4. + s * 5.), sin(u * 27.1 - q * 3. + s * 2.9), sin(u * 21.7 - q * 5. + s));
  }
  // slide over the sun with a gap of air, never through it
  vec3 lift(vec3 p) { float r = length(p); return p * (max(r, 79.) / max(r, 1.)); }
  vec3 spine(float u, int i) {
    vec4 A = uA[i], B = uB[i];
    float th = A.x + A.y * u, R = mix(A.z, A.w + 8. * uHeat, pow(max(u, 0.), 1.6));
    return vec3(cos(th) * R, sin(th) * R, mix(B.x, B.y, u)) + eddy(u, uC[i].x) * B.w * (.25 + .9 * u);
  }
  // each wisp swells and dies on its own beat
  float life(int i) {
    float d = .5 + .5 * cos(TAU * (uPhase - uC[i].z));
    return uC[i].w * (.16 + .84 * d * d) * (.88 + .12 * sin(TAU * uPhase * 3. + uC[i].x));
  }
  // gas in front of the sun's face stays faint
  float veil(vec3 p) { return p.z > 0. ? mix(.3, 1., smoothstep(48., 84., length(p.xy))) : 1.; }
  vec3 fire(float h) {
    vec3 c = mix(vec3(.93, .31, .03), vec3(1., .52, .08), smoothstep(.0, .5, h));
    return mix(c, vec3(1., .86, .48), smoothstep(.5, 1., h));
  }
`;

const WISP_VS = FLOW + /* glsl */`
  attribute vec3 aWisp;
  varying vec3 vW; varying float vA; varying float vFold;
  void main() {
    int i = int(aWisp.z + .5);
    float u = aWisp.x, v = aWisp.y, s = uC[i].x, q = TAU * uPhase;
    vec3 c = spine(u, i), t = normalize(spine(u + .01, i) - spine(u - .01, i));
    vec3 a = normalize(cross(t, vec3(0., 0., 1.)) + 1e-4), b = cross(t, a);
    // the gas rolls about its own path; where it turns edge-on it gathers into a filament
    float roll = s + u * 3.7 + 1.1 * sin(q + s * 2. + u * 2.9) + .35 * sin(u * 13. - q * 2. + s);
    float w = uB[i].z * (.35 + 1.1 * u) * (1. + .38 * sin(u * 8.3 - q * 2. + s * 3.)) * (.85 + .35 * uHeat);
    float bend = roll + v * 1.1;
    vec3 p = lift(c + (a * cos(bend) + b * sin(bend)) * v * w);
    vW = vec3(u, v, s); vFold = 1. - abs(cos(roll));
    vA = life(i) * veil(p);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`;
const WISP_FS = FLOW + /* glsl */`
  varying vec3 vW; varying float vA; varying float vFold;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  // value noise that repeats after wrap cells along y, so the stream closes its loop
  float grain(vec2 p, float wrap) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    float y0 = mod(i.y, wrap), y1 = mod(i.y + 1., wrap);
    return mix(mix(hash(vec2(i.x, y0)), hash(vec2(i.x + 1., y0)), f.x), mix(hash(vec2(i.x, y1)), hash(vec2(i.x + 1., y1)), f.x), f.y);
  }
  void main() {
    float u = vW.x, v = vW.y, s = vW.z * 17., q = TAU * uPhase, run = u - uPhase;
    float warp = grain(vec2(v * 1.3 + s, run * 6.), 6.) - .5;
    float x = v + warp * .9 + .16 * sin(u * 17. - q * 2. + s);
    float smoke = grain(vec2(x * 2.2 + s + 9., run * 5. + warp), 5.) * .65 + grain(vec2(x * 5. + s, run * 13. + warp * 2.), 13.) * .35;
    float tear = smoothstep(.36, .72, smoke);
    float rim = 1. - smoothstep(.25, 1., abs(v) + (smoke - .5) * .5);
    float ends = smoothstep(0., .22, u) * (1. - smoothstep(.45, 1., u + (smoke - .5) * .35));
    rim *= 1. - smoothstep(.8, 1., abs(v)); ends *= 1. - smoothstep(.85, 1., u);
    // one hot thread, and a fainter one that parts from it; both break up as they travel
    float px = max(fwidth(x), .02);
    float d1 = (x - .12) / (.07 + px), d2 = (x + .38 - u * .5) / (.05 + px);
    float lit1 = smoothstep(.28, .62, grain(vec2(s + 3., run * 4.), 4.)), lit2 = smoothstep(.5, .8, grain(vec2(s + 7., run * 7.), 7.));
    float thread = exp(-d1 * d1) * lit1 + .6 * exp(-d2 * d2) * lit2;
    float a = ends * vA * rim * (tear * (.30 + .24 * vFold) + thread * (.72 + .3 * vFold));
    a = clamp(a, 0., 1.);
    if (a < .003) discard;
    gl_FragColor = vec4(fire(.2 + .42 * thread + .15 * uHeat - .3 * u) * a, a * .86);
  }
`;

const MOTE_VS = FLOW + /* glsl */`
  attribute vec4 aSeed; attribute vec3 aDrift; // place, wisp, lifetime, size | offset from the path
  uniform float uView;
  varying float vA; varying float vH;
  void main() {
    int i = int(aSeed.y + .5);
    float u = fract(aSeed.x + uPhase * uC[i].y), q = TAU * uPhase;
    vec3 stray = aDrift * (4. + 20. * u) + 3. * u * sin(q * vec3(1., 2., 1.) + aDrift.zxy * 9.);
    vec3 p = lift(spine(u, i) + stray);
    float span = .35 + .65 * aSeed.z; // some go out early
    float fade = smoothstep(0., .12, u) * (1. - smoothstep(span * .5, span, u));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    float px = projectionMatrix[1][1] * length(modelViewMatrix[1].xyz) * uView * .5;
    float size = mix(.9, 2.1, aSeed.w * aSeed.w * aSeed.w) * px;
    gl_PointSize = max(size, 1.5);
    vA = fade * life(i) * veil(p) * .75 * min(1., size * size / 2.25);
    vH = .25 + .6 * aSeed.w * (1. - u);
  }
`;
const MOTE_FS = FLOW + /* glsl */`
  varying float vA; varying float vH;
  void main() {
    float a = vA * (1. - smoothstep(.25, 1., length(gl_PointCoord - .5) * 2.));
    if (a < .004) discard;
    gl_FragColor = vec4(fire(vH) * a, a * .86);
  }
`;

export function createVeils(THREE) {
  const group = new THREE.Group();
  group.name = 'solar-veils';
  const pack = (k) => WISPS.map((w) => new THREE.Vector4(...w[k]));
  const uniforms = {
    uA: { value: pack(0) }, uB: { value: pack(1) }, uC: { value: pack(2) },
    uPhase: { value: 0 }, uHeat: { value: 0 }, uView: { value: 1024 },
  };
  const material = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({
    vertexShader, fragmentShader, uniforms, transparent: true, depthTest: true, depthWrite: false,
    side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false,
  });

  const grid = [], index = [];
  for (let s = 0; s < N; s++) {
    const base = grid.length / 3;
    for (let i = 0; i <= ALONG; i++) for (let j = 0; j <= ACROSS; j++) grid.push(i / ALONG, j / ACROSS * 2 - 1, s);
    for (let i = 0; i < ALONG; i++) for (let j = 0; j < ACROSS; j++) {
      const a = base + i * (ACROSS + 1) + j, b = a + ACROSS + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const wispGeo = new THREE.BufferGeometry();
  wispGeo.setAttribute('position', new THREE.Float32BufferAttribute(grid, 3)); // three wants one; unused
  wispGeo.setAttribute('aWisp', wispGeo.attributes.position);
  wispGeo.setIndex(index);

  let state = 90210;
  const random = () => { // fixed seed: the same motes on every visit
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const bell = () => (random() + random() + random()) / 1.5 - 1;
  const seeds = new Float32Array(MOTES * 4), drift = new Float32Array(MOTES * 3);
  // motes leave in uneven puffs, with empty stretches between them
  const puffs = Array.from({ length: 11 }, () => [random(), 0.015 + 0.07 * random(), random()]);
  for (let i = 0; i < MOTES; i++) {
    const [at, spread, which] = puffs[Math.floor(random() ** 1.5 * puffs.length)];
    const wisp = which < 0.5 ? 0 : which < 0.85 ? 1 : 2;
    seeds.set([(at + bell() * spread + 1) % 1, wisp, random(), random()], i * 4);
    drift.set([bell(), bell(), bell()], i * 3);
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3));
  moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  moteGeo.setAttribute('aDrift', new THREE.BufferAttribute(drift, 3));

  const wispMat = material(WISP_VS, WISP_FS), moteMat = material(MOTE_VS, MOTE_FS);
  const wisps = new THREE.Mesh(wispGeo, wispMat), motes = new THREE.Points(moteGeo, moteMat);
  wisps.renderOrder = 7; motes.renderOrder = 8;
  wisps.frustumCulled = motes.frustumCulled = false; // the shader places every vertex
  const view = new THREE.Vector2();
  motes.onBeforeRender = (renderer) => {
    const target = renderer.getRenderTarget();
    uniforms.uView.value = target ? target.height : renderer.getDrawingBufferSize(view).y;
    moteMat.uniformsNeedUpdate = true;
  };
  group.add(wisps, motes);

  function update(time) {
    const t = ((time % LOOP) + LOOP) % LOOP;
    uniforms.uPhase.value = t / LOOP;
    uniforms.uHeat.value = (0.5 - 0.5 * Math.cos(t / LOOP * Math.PI * 2)) ** 3; // in step with the sun's flare
  }
  update(0);

  return {
    group, update,
    dispose() {
      group.removeFromParent();
      wispGeo.dispose(); moteGeo.dispose(); wispMat.dispose(); moteMat.dispose();
    },
  };
}
