// mountMech(canvas, onTarget?) -> { setAssembly(v|null), setPaused(bool), dispose() }
import * as THREE from 'three';
import { createVeils } from './veils.js';
import { createHeatHaze } from './heat-haze.js';
import { createSparks, RADIUS as SUN_RADIUS } from './sparks.js';
import { Builder, S, PLATE, MAT, toWorld } from './mech-geometry.js';
import { BONES, DIGITS, buildMech } from './mech-parts.js';

const LOOP = 24; // seconds
const TAU = Math.PI * 2;
const GROUPS = ['faL', 'shR', 'legL', 'chest', 'faR', 'shL', 'legR', 'core'];
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x) => { x = clamp01(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;

// ── idle: a relay. Each assembly wires, floats off, slides home and is repainted,
// handing over to one on another side of the body, so about two are always open.
// Starts in loop seconds; frame 0 shows the left forearm home and fully wired.
const RELAY = { faL: 17.8, legR: 21.2, shL: 0.7, faR: 4.1, legL: 7.5, shR: 10.9, chest: 14.4 };
// on the chest's turn only the canopy and back pods open; the painted face stays
const CHEST_RELAY = new Set(['hood', 'glass', 'podL', 'podR', 'pack']);
const WIRE = [0, 1.6, 6.2, 7.8], FLOAT = [1.0, 2.7, 4.4, 6.1];
const pulse = (t, [a, b, c, d]) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

// ── manual: when each part leaves its place in the spread, on the slider's 0..1.
// Frame first, then limbs outward, armour over them, hands and fingertips last.
const BUILD = [
  // the third number holds a bare frame in wire until its armour has closed over it
  [0.00, 'root pelvis', 0.32], [0.02, 'torso', 0.68], [0.05, 'thL thR', 0.42], [0.08, 'snL snR', 0.50], [0.11, 'ftL ftR', 0.52],
  [0.13, 'shL shR', 0.66], [0.16, 'uaL uaR', 0.68], [0.19, 'faL faR', 0.72], [0.20, 'skirtL skirtR'],
  [0.23, 'thLs thRs'], [0.26, 'thLp thRp capR'], [0.29, 'knL knR'], [0.30, 'seat'], [0.32, 'snLs snRs'], [0.34, 'snLp snRp'], [0.37, 'ftLs ftRs'],
  [0.36, 'pack jet'], [0.39, 'cheekL flankR'], [0.42, 'cowlL cowlR'], [0.45, 'nose'], [0.47, 'chin'], [0.49, 'hood'], [0.52, 'glass'],
  [0.46, 'uaLs uaRs'], [0.49, 'pauL pauR'], [0.52, 'wingL2 wingR2'], [0.54, 'wingL1 wingR1'], [0.55, 'podL podR'],
  [0.52, 'faLs faRs'], [0.55, 'faLb faRb'], [0.56, 'haL haR'],
  [0.575, 'tL tR'], [0.585, 'a1 b1'], [0.595, 'a2 b2'], [0.605, 'a3 b3'], [0.615, 'a4 b4'],
  [0.60, 'tLd tRd'], [0.61, 'a1d b1d'], [0.62, 'a2d b2d'], [0.63, 'a3d b3d'], [0.64, 'a4d b4d'],
];
const TRAVEL = 0.21; // slider length of one part's flight
const PAINT = [0.20, 0.145]; // after leaving: paint starts, paint lasts. 0.64 + both < 1
const START_TURN = [0.085, -0.30]; // pitch, yaw of the spread; both reach 0 at 1

const HEAD = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
`;
const SKIN = /* glsl */`
uniform sampler2D uBones; uniform mat4 projectionMatrix;
mat4 boneM(int b){ return mat4(texelFetch(uBones,ivec2(0,b),0),texelFetch(uBones,ivec2(1,b),0),texelFetch(uBones,ivec2(2,b),0),texelFetch(uBones,ivec2(3,b),0)); }
vec4 boneP(int b){ return texelFetch(uBones,ivec2(4,b),0); }
float wired(float w,float s){ return smoothstep(s,s+.07,w*1.07); }
`;

const BODY_VS = HEAD + SKIN + /* glsl */`
in vec3 position; in vec3 normal; in vec3 smoothN; in vec4 info;
uniform float uShell; uniform float uMode;
out vec3 vScene; out vec3 vRest; out vec3 vN0; out vec3 vN; flat out vec2 vId; out float vSweep; flat out vec2 vState;
void main(){
  int b=int(info.x+.5); mat4 M=boneM(b); vec4 p=boneP(b);
  float w=wired(p.x,info.w);
  // the crew is always modelled in the round, so its contour never switches off
  vec3 q=position+smoothN*uShell*max(max(p.y,w),step(9.5,info.z)*.7);
  vScene=(M*vec4(position,1.)).xyz; vRest=position; vN0=normal; vN=mat3(M)*normal; vId=info.yz; vSweep=info.w; vState=p.xy;
  gl_Position=projectionMatrix*(M*vec4(q,1.));
}`;

const BODY_FS = HEAD + /* glsl */`
in vec3 vScene; in vec3 vRest; in vec3 vN0; in vec3 vN; flat in vec2 vId; in float vSweep; flat in vec2 vState;
uniform vec4 uCore; uniform float uHeat; uniform sampler2D uPaint; uniform sampler2D uIds; uniform sampler2D uField; uniform sampler2D uCrew; uniform float uCrewOn; uniform float uShell; uniform float uMode;
layout(location=0) out vec4 o;
const vec3 L=vec3(-.42,.70,.58);
bool mine(vec2 uv){ return abs(dot(texture(uIds,uv).rg,vec2(255.,65280.))-vId.x)<.5; }
vec3 enamel(float m,vec3 n){
  float l=dot(normalize(n),L);
  float a=smoothstep(.02,.07,l), b=smoothstep(.52,.57,l);
  if(m>9.5){ // crew and cockpit, in the shade of the canopy
    m-=10.;
    if(m>6.5) return mix(mix(vec3(.10,.095,.09),vec3(.17,.16,.15),a),vec3(.27,.25,.23),b);
    if(m>5.5) return mix(mix(vec3(.27,.25,.21),vec3(.46,.43,.36),a),vec3(.60,.56,.47),b);
    if(m>4.5) return mix(mix(vec3(.15,.12,.105),vec3(.265,.205,.17),a),vec3(.36,.285,.235),b);
    if(m>3.5){
      n=normalize(n);
      float sky=smoothstep(.30,.34,n.y)*(1.-smoothstep(.50,.54,n.y));
      float amber=smoothstep(-.42,-.36,n.y)*(1.-smoothstep(-.14,-.08,n.y))*smoothstep(-.16,-.06,n.x)*(1.-smoothstep(.30,.40,n.x));
      return mix(mix(vec3(.055,.055,.065),vec3(.25,.29,.33),sky*.7),vec3(.82,.47,.17),amber*.75);
    }
    if(m>.5&&m<1.5) return mix(mix(vec3(.095,.10,.115),vec3(.165,.17,.19),a),vec3(.29,.30,.325),b);
  }
  if(m>5.5)m=1.;
  if(m<.5) return mix(mix(vec3(.60,.575,.545),vec3(.775,.755,.72),a),vec3(.885,.87,.835),b);
  if(m<1.5) return mix(mix(vec3(.15,.15,.16),vec3(.25,.25,.265),a),vec3(.39,.39,.41),b);
  if(m<2.5) return mix(mix(vec3(.47,.12,.10),vec3(.72,.19,.15),a),vec3(.84,.27,.21),b);
  if(m<3.5) return mix(mix(vec3(.35,.23,.14),vec3(.58,.41,.25),a),vec3(.78,.59,.39),b);
  if(m<4.5) return mix(mix(vec3(.27,.30,.33),vec3(.40,.44,.48),a),vec3(.60,.65,.69),b);
  return mix(mix(vec3(.28,.18,.12),vec3(.47,.31,.21),a),vec3(.61,.42,.29),b);
}
void main(){
  vec2 uv=vec2(vRest.x,-vRest.y)/1000.+.5;
  vec4 paint=texture(uPaint,uv);
  // part ids take two bytes; the pane is clear, so the painting sees through it
  if(uMode>.5){ if(paint.a<.5||vId.y==4.) discard; o=vec4(mod(vId.x,256.)/255.,floor(vId.x/256.)/255.,0.,1.); return; }
  // The cockpit gets a separate, translucent pass so the real pilot remains visible.
  if(vId.y==4.){
    if(uMode<0.) {
      if(!gl_FrontFacing)discard;
      // hard-edged studio reflections that slide over the facets as they turn
      vec3 g=normalize(vN);
      float s=uv.y+.9*uv.x-.632+.10*(g.x-normalize(vN0).x), aa=fwidth(s);
      float band=.55*smoothstep(-aa,aa,.0085-abs(s))+.45*smoothstep(-aa,aa,.0016-abs(s-.0125));
      float h=uv.y-.2552+.10*(g.y-normalize(vN0).y), ha=fwidth(h);
      band+=.8*smoothstep(-ha,ha,.0011-abs(h))*smoothstep(.395,.412,uv.x)*(1.-smoothstep(.424,.447,uv.x));
      float rim=pow(1.-abs(g.z),3.);
      float alpha=(.035+.55*band+.25*rim)*(1.-.75*smoothstep(vSweep,vSweep+.07,vState.x*1.07));
      o=vec4(mix(vec3(.30,.38,.45),vec3(.80,.86,.90),clamp(band+rim,0.,1.))*alpha,alpha);
      return;
    }
    discard;
  }
  float w=smoothstep(vSweep,vSweep+.07,vState.x*1.07);
  float open=max(vState.y,w);
  vec3 ink=vec3(.115,.105,.105);
  // trim overshoot to the painted contour; true side walls appear once turned
  // the rim grows out of the contour along a distance field, so edges stay crisp
  float dist=texture(uField,uv).r*32., grow=open*44.-dist;
  float edge=clamp((paint.a-.5)/max(fwidth(paint.a),.001)+.5,0.,1.);
  float cut=max(edge,step(.0005,open)*clamp(grow/max(fwidth(uv.x)*2048.,.5)+.5,0.,1.));
  if(vId.y>17.5) cut=1.;
  if(cut<.04) discard;
  if(uShell>0.){ o=vec4(mix(ink,vec3(.2),w),cut); return; }
  if(!gl_FrontFacing){ o=vec4(mix(ink,vec3(.80,.80,.785),w),cut); return; }
  vec3 n0=normalize(vN0), n=normalize(vN);
  // projection reaches only what the painting actually saw
  vec2 iv=vec2(uv.x,1.-uv.y); float e=.0013;
  bool seen=mine(iv)||mine(iv+vec2(e,0.))||mine(iv-vec2(e,0.))||mine(iv+vec2(0.,e))||mine(iv-vec2(0.,e));
  float lit=seen?smoothstep(.0,.16,n0.z-.06*vState.y+(1.-vState.y)):0.;
  float relight=1.+.34*(dot(n,L)-dot(n0,L));
  vec3 base=enamel(vId.y,n), albedo=paint.rgb;
  if(vId.y>17.5){
    float d=dot(n,L);
    vec3 metal=vId.y<18.5?vec3(.63,.46,.335):(vId.y<19.5?vec3(.28,.25,.24):vec3(.95,.93,.88));
    float spec=pow(max(0.,dot(n,normalize(L+vec3(0.,0.,1.)))),16.);
    base=metal*(.4+.37*smoothstep(-.26,-.2,d)+.25*smoothstep(.48,.51,d))+.30*spec;
    // Two soft studio reflections follow the facets of the metal socket.
    vec3 reflected=reflect(vec3(0.,0.,-1.),n);
    float strip=dot(reflected,normalize(vec3(-.35,.74,.56)));
    float windowLight=smoothstep(.82,.98,strip)+.7*smoothstep(.93,.99,-strip);
    float edge=pow(1.-abs(n.z),3.);
    base+=vec3(1.,.94,.86)*(.34*windowLight+.17*edge);
    lit=0.;
  }else if(vId.y>9.5){
    vec2 cv=(uv*2048.-vec2(700.,345.))/400.;
    albedo=texture(uCrew,cv).rgb;
    lit*=uCrewOn*step(0.,min(cv.x,cv.y))*step(max(cv.x,cv.y),1.);
    // paint that disagrees with the surface under it is glass glare or a
    // neighbour's edge: leave it off the mesh so nothing ghosts when parts move
    vec3 dif=abs(albedo-enamel(vId.y,n0));
    float off=smoothstep(.24,.42,max(dif.r,max(dif.g,dif.b)));
    if(vId.y==14.) off*=1.-smoothstep(.10,.22,albedo.r-albedo.b); // the amber glint is the visor's own
    lit*=1.-off;
  }
  vec3 col=mix(base,albedo*relight,lit);
  col=mix(mix(ink,col,step(n0.z,.02)),col,paint.a); // overshoot becomes contour ink
  if(vId.y>5.5&&vId.y<9.5){
    float glow=uHeat*(.25+.75*smoothstep(.0,.68,n.z));
    col+=vec3(1.,.35,.08)*glow;
  }
  // View-space emitter follows the real joint, including during the arm relay.
  vec3 delta=uCore.xyz-vScene;
  float proximity=1.-smoothstep(28.,115.,length(delta));
  float facing=max(0.,dot(n,normalize(delta)));
  float bounce=proximity*uCore.w*(.12+.75*facing+.19*pow(1.-abs(n.z),2.));
  col+=bounce*vec3(1.,.41,.07)*(1.-.45*col);
  vec3 paper=vec3(.985,.982,.968)*(.885+.115*smoothstep(-.1,.75,dot(n,L)));
  if(vId.y>.5&&vId.y<1.5) paper*=.95;
  col=mix(col,paper,w);
  // fine vermilion scan edge while a part changes state
  float scan=smoothstep(.55,1.,w*(1.-w)*4.)*step(.001,vState.x)*step(vState.x,.999);
  col=mix(col,vec3(.83,.22,.15),scan*.6);
  o=vec4(clamp(col,0.,1.),cut);
}`;

const LINE_VS = HEAD + SKIN + /* glsl */`
in vec2 corner; in vec3 aA; in vec3 aB; in vec4 info; // bone, kind, sweepA, sweepB
uniform float uPx; uniform float uWidth;
out float vSide; out float vA; out float vHalf;
void main(){
  int b=int(info.x+.5); mat4 M=boneM(b); vec4 p=boneP(b);
  vec4 A=projectionMatrix*(M*vec4(aA,1.)), B=projectionMatrix*(M*vec4(aB,1.));
  vec2 d=(B.xy-A.xy)*uPx*.5; float l=length(d); d=l>1e-4?d/l:vec2(1.,0.);
  float w=wired(p.x,mix(info.z,info.w,corner.x));
  float h=uWidth*mix(.8,1.1,info.y)*.5; vHalf=h;
  vec4 P=mix(A,B,corner.x);
  P.xy+=(vec2(-d.y,d.x)*corner.y+d*(corner.x*2.-1.)*.35)*(h+1.)*2./uPx;
  P.z-=.0042;
  vSide=corner.y*(h+1.);
  vA=max(w*mix(.74,.95,info.y),p.y*info.y*.42*(1.-w));
  // cull whole segments only, never a single end
  if(max(wired(p.x,info.z),wired(p.x,info.w))<.01&&p.y*info.y<.02) P=vec4(2.,2.,2.,1.);
  gl_Position=P;
}`;
const LINE_FS = HEAD + /* glsl */`
in float vSide; in float vA; in float vHalf; out vec4 o;
void main(){ float a=vA*clamp(vHalf+.5-abs(vSide),0.,1.); o=vec4(vec3(.12,.115,.115)*a,a); }`;

const DOT_VS = HEAD + SKIN + /* glsl */`
in vec2 corner; in vec3 aA; in vec2 info;
uniform float uPx; uniform float uWidth;
out vec2 vC; out float vA; out float vR;
void main(){
  int b=int(info.x+.5); vec4 p=boneP(b);
  vec4 P=projectionMatrix*(boneM(b)*vec4(aA,1.));
  vR=uWidth*1.45; vC=corner*(vR+1.); vA=wired(p.x,info.y);
  P.xy+=vC*2./uPx; P.z-=.0046;
  if(vA<.01) P=vec4(2.,2.,2.,1.);
  gl_Position=P;
}`;
const DOT_FS = HEAD + /* glsl */`
in vec2 vC; in float vA; in float vR; out vec4 o;
void main(){ float a=vA*clamp(vR+.5-length(vC),0.,1.); o=vec4(vec3(.1)*a,a); }`;

const SHADOW_VS = HEAD + /* glsl */`
in vec2 corner; out vec2 vP;
void main(){ vP=vec2(corner.x*.5+.5,.5-corner.y*.5)*1000.; gl_Position=vec4(corner,.9999,1.); }`;
const SHADOW_FS = HEAD + /* glsl */`
in vec2 vP; out vec4 o; uniform vec4 uSh; // yaw shift, lift, zoom, strength
float blob(vec2 c,vec2 r,float a){ vec2 d=(vP-500.)/uSh.z+500.-c; float s=sin(a),k=cos(a); d=vec2(k*d.x+s*d.y,-s*d.x+k*d.y)/r; return exp(-dot(d,d)); }
void main(){
  float y=uSh.x, g=1.+uSh.y;
  float a=0.;
  a+=.34*blob(vec2(292.+y,914.),vec2(66.,10.)*g,-.16);   // planted foot
  a+=.24*blob(vec2(392.+y*.6,872.),vec2(44.,8.)*g,-.30);
  a+=.26*blob(vec2(752.-y*.6,872.),vec2(50.,9.)*g,-.05); // trailing foot
  a+=.17*blob(vec2(415.+y,915.),vec2(150.,20.)*g,-.20);   // cast leg
  a+=.15*blob(vec2(650.,876.),vec2(190.,28.)*g,-.08);     // hull
  a+=.10*blob(vec2(800.,884.),vec2(120.,24.)*g,.06);
  a*=uSh.w*smoothstep(0.,60.,vP.x)*smoothstep(1000.,930.,vP.x)*smoothstep(1000.,960.,vP.y);
  a+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.*step(.004,a);
  o=vec4(vec3(.20,.185,.17)*a,a);
}`;

// Lift the painting off its white card: flood from outside, then recover edge coverage.
function keyPainting(img) {
  const n = 2048, c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(img, 0, 0, n, n);
  const d = x.getImageData(0, 0, n, n).data, out = new Uint8Array(d.buffer.slice(0));
  const bg = new Uint8Array(n * n), stack = new Int32Array(n * n);
  let top = 0;
  const visit = (i) => {
    if (bg[i]) return;
    const k = i * 4;
    if (Math.min(d[k], d[k + 1], d[k + 2]) < 236) return;
    bg[i] = 1; stack[top++] = i;
  };
  for (let i = 0; i < n; i++) { visit(i); visit(i * n); visit((n - 1) * n + i); visit(i * n + n - 1); }
  // openings fully enclosed by ink: the two calf handles
  for (const [sx, sy] of [[1330, 1210], [1324, 1216], [793, 1300], [790, 1296]]) visit(Math.round(sy * n / PLATE) * n + Math.round(sx * n / PLATE));
  while (top) {
    const i = stack[--top], px = i % n;
    if (px > 0) visit(i - 1);
    if (px < n - 1) visit(i + 1);
    if (i >= n) visit(i - n);
    if (i < n * n - n) visit(i + n);
  }
  for (let y = 0; y < n; y++) for (let px = 0; px < n; px++) {
    const i = y * n + px, k = i * 4;
    if (bg[i]) { out[k] = 30; out[k + 1] = 27; out[k + 2] = 27; out[k + 3] = 0; continue; }
    let near = false;
    for (let v = -2; v <= 2 && !near; v++) for (let u = -2; u <= 2; u++) {
      const X = px + u, Y = y + v;
      if (X >= 0 && Y >= 0 && X < n && Y < n && bg[Y * n + X]) { near = true; break; }
    }
    out[k + 3] = 255;
    if (near) {
      const lum = (d[k] + d[k + 1] + d[k + 2]) / 3, a = clamp01((252 - lum) / 190);
      out[k + 3] = Math.round(a * 255);
      for (let j = 0; j < 3; j++) out[k + j] = a > 0.02 ? Math.max(0, Math.min(255, (d[k + j] - 255 * (1 - a)) / a)) : 28;
    }
  }
  // outward distance to the contour (two-pass chamfer, half resolution, 0..32 source px)
  const h = n / 2, f = new Float32Array(h * h);
  for (let y = 0; y < h; y++) for (let px = 0; px < h; px++) f[y * h + px] = bg[y * 2 * n + px * 2] ? 99 : 0;
  const relax = (i, j, w) => { if (f[j] + w < f[i]) f[i] = f[j] + w; };
  for (let y = 1; y < h; y++) for (let px = 1; px < h - 1; px++) {
    const i = y * h + px;
    relax(i, i - 1, 2); relax(i, i - h, 2); relax(i, i - h - 1, 2.83); relax(i, i - h + 1, 2.83);
  }
  for (let y = h - 2; y >= 0; y--) for (let px = h - 2; px > 0; px--) {
    const i = y * h + px;
    relax(i, i + 1, 2); relax(i, i + h, 2); relax(i, i + h + 1, 2.83); relax(i, i + h - 1, 2.83);
  }
  const field = new Uint8Array(h * h);
  for (let i = 0; i < f.length; i++) field[i] = Math.min(255, f[i] * 255 / 32);
  return [new THREE.DataTexture(out, n, n, THREE.RGBAFormat), new THREE.DataTexture(field, h, h, THREE.RedFormat)];
}

export function mountMech(canvas, onTarget) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.sortObjects = false;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-500, 500, 500, -500, 1, 2001);
  camera.position.z = 1000;
  camera.updateMatrixWorld();

  // ── rig: real transform hierarchy, skinned through one small float texture
  const names = Object.keys(BONES), index = Object.fromEntries(names.map((n, i) => [n, i]));
  const rig = names.map((name) => {
    const [parent, pivot, group, off] = BONES[name];
    const p = new THREE.Vector3(...toWorld(pivot));
    const node = new THREE.Object3D();
    node.rotation.order = 'YXZ';
    const rest = p.clone();
    if (parent) { rest.sub(rig0(parent)); }
    // Open the elbow without shifting the reference UVs of the forearm or hand.
    if (name === 'faR') { rest.x += 32 * S; rest.y -= 38 * S; }
    return {
      name, node, pivot: p, rest, parent: parent ? index[parent] : -1, g: GROUPS.indexOf(group),
      off: off ? [off[0] * S, -off[1] * S, off[2] * S] : null, inv: new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z),
    };
  });
  function rig0(n) { return new THREE.Vector3(...toWorld(BONES[n][1])); }
  for (const r of rig) if (r.parent >= 0) rig[r.parent].node.add(r.node);
  const R = Object.fromEntries(rig.map((r) => [r.name, r.node]));
  const digits = Object.keys(DIGITS);
  const boneData = new Float32Array(rig.length * 20);
  const boneTex = new THREE.DataTexture(boneData, 5, rig.length, THREE.RGBAFormat, THREE.FloatType);
  boneTex.needsUpdate = true;

  // ── geometry
  const B = new Builder(index);
  buildMech(B);
  // scan coordinate: runs along each assembly, away from the torso
  const axis = { faL: [-0.8, -0.6], faR: [0.3, -1], shL: [-1, -0.2], shR: [1, -0.2], legL: [-0.2, -1], legR: [0.2, -1], chest: [0, -1], core: [0, -1] };
  const lo = {}, hi = {};
  const along = (bone, x, y) => { const g = GROUPS[rig[bone].g]; return [g, x * axis[g][0] + y * axis[g][1]]; };
  for (let i = 0; i < B.pos.length / 3; i++) {
    const [g, s] = along(B.info[i * 4], B.pos[i * 3], B.pos[i * 3 + 1]);
    lo[g] = Math.min(lo[g] ?? 1e9, s); hi[g] = Math.max(hi[g] ?? -1e9, s);
  }
  const sweep = (bone, x, y) => { const [g, s] = along(bone, x, y); return clamp01((s - lo[g]) / (hi[g] - lo[g])) * 0.93; };
  for (let i = 0; i < B.pos.length / 3; i++) B.info[i * 4 + 3] = sweep(B.info[i * 4], B.pos[i * 3], B.pos[i * 3 + 1]);
  for (let i = 0; i < B.la.length / 3; i++) {
    B.li[i * 4 + 2] = sweep(B.li[i * 4], B.la[i * 3], B.la[i * 3 + 1]);
    B.li[i * 4 + 3] = sweep(B.li[i * 4], B.lb[i * 3], B.lb[i * 3 + 1]);
  }
  for (let i = 0; i < B.dots.length / 3; i++) B.di[i * 2 + 1] = sweep(B.di[i * 2], B.dots[i * 3], B.dots[i * 3 + 1]);

  // ── manual layout, solved once from the real silhouettes so it follows the geometry
  for (const [at, list, paint = at + PAINT[0]] of BUILD) for (const n of list.split(' ')) Object.assign(rig[index[n]], { at, paint });
  const SPAN = 64, span = new Float64Array(SPAN + 1); // half-extent of the view along the slider
  planSpread();

  function planSpread() {
    const AX = Array.from({ length: 12 }, (_, k) => [Math.cos(k * Math.PI / 12), Math.sin(k * Math.PI / 12)]);
    const turn = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(START_TURN[0], START_TURN[1], 0, 'YXZ'));
    const back = turn.clone().transpose(), c0 = rig[0].pivot, q = new THREE.Vector3();
    for (const r of rig) {
      r.min = AX.map(() => 1e9); r.max = AX.map(() => -1e9); // silhouette in the turned view
      r.flat = [1e9, -1e9, 1e9, -1e9]; // x and y bounds seen straight on
      r.sLo = 1; r.sHi = 0; r.far = new THREE.Vector3(); r.d = [0, 0];
    }
    for (let i = 0; i < B.pos.length / 3; i++) {
      const r = rig[B.info[i * 4]], s = B.info[i * 4 + 3];
      r.sLo = Math.min(r.sLo, s); r.sHi = Math.max(r.sHi, s);
      q.fromArray(B.pos, i * 3);
      const f = r.flat;
      f[0] = Math.min(f[0], q.x); f[1] = Math.max(f[1], q.x); f[2] = Math.min(f[2], q.y); f[3] = Math.max(f[3], q.y);
      q.sub(c0).applyMatrix4(turn).add(c0);
      AX.forEach((a, k) => { const v = q.x * a[0] + q.y * a[1]; if (v < r.min[k]) r.min[k] = v; if (v > r.max[k]) r.max[k] = v; });
    }
    const P = rig.filter((r) => r.max[0] > -1e9);
    for (const r of P) {
      r.c = [(r.min[0] + r.max[0]) / 2, (r.min[6] + r.max[6]) / 2];
      r.mass = (r.max[0] - r.min[0]) * (r.max[6] - r.min[6]) + 400;
      r.home = [r.c[0] * 0.5 + (r.off ? r.off[0] * 2 : 0), r.c[1] * 0.42 + (r.off ? r.off[1] * 2 : 0)];
      r.d = r.home.slice();
    }
    // push silhouettes apart until every pair has air between them
    for (let n = 0; n < 420; n++) {
      if (n < 300) for (const r of P) { r.d[0] += (r.home[0] - r.d[0]) * 0.012; r.d[1] += (r.home[1] - r.d[1]) * 0.012; }
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j], gap = a.mass < 2600 && b.mass < 2600 ? 9 : 17;
        let pen = 1e9, ax = null, sign = 1;
        for (let k = 0; k < 12; k++) {
          const shift = (b.d[0] - a.d[0]) * AX[k][0] + (b.d[1] - a.d[1]) * AX[k][1];
          const up = a.max[k] - b.min[k] - shift + gap, down = b.max[k] - a.min[k] + shift + gap;
          const o = Math.min(up, down);
          if (o <= 0) { ax = null; break; }
          if (o < pen) { pen = o; ax = AX[k]; sign = up < down ? 1 : -1; }
        }
        if (!ax) continue;
        const ka = b.mass / (a.mass + b.mass) * pen * 0.5 * sign, kb = a.mass / (a.mass + b.mass) * pen * 0.5 * sign;
        a.d[0] -= ax[0] * ka; a.d[1] -= ax[1] * ka; b.d[0] += ax[0] * kb; b.d[1] += ax[1] * kb;
      }
    }
    const edge = (k, s) => (s > 0 ? Math.max(...P.map((r) => r.max[k] + r.d[k / 6])) : Math.min(...P.map((r) => r.min[k] + r.d[k / 6])));
    const mx = (edge(0, 1) + edge(0, -1)) / 2, my = (edge(6, 1) + edge(6, -1)) / 2;
    for (const r of P) { r.d[0] -= mx; r.d[1] -= my; r.far.set(r.d[0], r.d[1], 0).applyMatrix4(back); }

    // camera: smallest smooth framing that holds every part at every slider position
    const need = Array.from({ length: SPAN + 1 }, (_, i) => {
      const v = i / SPAN, t = 1 - smooth(v);
      let m = 0;
      for (const r of P) {
        const [far, near] = flight(r, v), o = r.off || [0, 0];
        const x = r.d[0] * far + o[0] * near, y = r.d[1] * far + o[1] * near;
        m = Math.max(m, -mix(r.flat[0], r.min[0], t) - x, mix(r.flat[1], r.max[0], t) + x, -mix(r.flat[2], r.min[6], t) - y, mix(r.flat[3], r.max[6], t) + y);
      }
      return Math.max(1, m / 474);
    });
    const win = (a, i, f) => { const w = Math.min(7, i, SPAN - i); return f(a.slice(i - w, i + w + 1)); };
    const held = need.map((_, i) => win(need, i, (s) => Math.max(...s)));
    held.forEach((_, i) => { span[i] = win(held, i, (s) => s.reduce((a, b) => a + b, 0) / s.length); });
  }
  // a part crosses to a short standoff over its seat, then presses in: [spread, standoff]
  // while waiting, the whole spread gathers slightly so every slider step is alive
  function flight(r, v) {
    const u = (v - r.at) / TRAVEL, far = 1 - smooth(u / 0.78);
    return [far * (1 - 0.16 * Math.sin(Math.min(1, v / 0.6) * Math.PI / 2)), (1 - far) * (1 - smooth((u - 0.52) / 0.48))];
  }

  const f32 = (a, n) => new THREE.Float32BufferAttribute(a, n);
  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', f32(B.pos, 3));
  bodyGeo.setAttribute('normal', f32(B.nor, 3));
  bodyGeo.setAttribute('smoothN', f32(B.smo, 3));
  bodyGeo.setAttribute('info', f32(B.info, 4));
  const inst = (corners, attrs, count) => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('corner', f32(corners, 2)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (const [k, a, n] of attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n));
    g.instanceCount = count;
    return g;
  };
  const lineGeo = inst([0, -1, 1, -1, 0, 1, 1, 1], [['aA', B.la, 3], ['aB', B.lb, 3], ['info', B.li, 4]], B.la.length / 3);
  const dotGeo = inst([-1, -1, 1, -1, -1, 1, 1, 1], [['aA', B.dots, 3], ['info', B.di, 2]], B.dots.length / 3);
  const shadowGeo = new THREE.BufferGeometry();
  shadowGeo.setAttribute('corner', f32([-1, -1, 1, -1, -1, 1, 1, 1], 2)); shadowGeo.setIndex([0, 1, 2, 2, 1, 3]);

  // ── materials
  const ids = new THREE.WebGLRenderTarget(1024, 1024, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const blank = new THREE.DataTexture(new Uint8Array([200, 195, 185, 255]), 1, 1);
  blank.needsUpdate = true;
  const shared = { uCore: { value: new THREE.Vector4() }, uHeat: { value: 0 }, uBones: { value: boneTex }, uPaint: { value: blank }, uField: { value: blank }, uCrew: { value: blank }, uCrewOn: { value: 0 }, uIds: { value: ids.texture }, uPx: { value: 1000 }, uWidth: { value: 1 } };
  const raw = (vs, fs, uniforms, extra) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { ...shared, ...uniforms }, blending: THREE.NoBlending, ...extra });
  const over = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide };
  const fillMat = raw(BODY_VS, BODY_FS, { uShell: { value: 0 }, uMode: { value: 0 } }, { side: THREE.DoubleSide, alphaToCoverage: true });
  const idMat = raw(BODY_VS, BODY_FS, { uShell: { value: 0 }, uMode: { value: 1 }, uIds: { value: null } }, { side: THREE.DoubleSide });
  const shellMat = raw(BODY_VS, BODY_FS, { uShell: { value: 0.95 }, uMode: { value: 0 } }, { side: THREE.BackSide, alphaToCoverage: true });
  const lineMat = raw(LINE_VS, LINE_FS, {}, over);
  const dotMat = raw(DOT_VS, DOT_FS, {}, over);
  const shadowMat = raw(SHADOW_VS, SHADOW_FS, { uSh: { value: new THREE.Vector4(0, 0, 1, 1) } }, over);
  const body = new THREE.Mesh(bodyGeo, fillMat);
  const meshes = [body, new THREE.Mesh(bodyGeo, shellMat), new THREE.Mesh(shadowGeo, shadowMat), new THREE.Mesh(lineGeo, lineMat), new THREE.Mesh(dotGeo, dotMat)];
  for (const m of meshes) { m.frustumCulled = false; scene.add(m); }

  const localPoint = (name, plate) => new THREE.Vector3(...toWorld(plate)).sub(rig[index[name]].pivot);
  scene.add(R.root); // carries the discharge; everything else is skinned

  // Only the glass triangles need a second pass, in front of the pilot.
  const pane = new THREE.BufferGeometry(), paneIndices = [];
  for (const [name, value] of Object.entries(bodyGeo.attributes)) pane.setAttribute(name, value);
  for (let i = 0; i < B.info.length; i += 4) if (B.info[i+2] === MAT.glass) paneIndices.push(i / 4);
  pane.setIndex(paneIndices);
  const paneMat = raw(BODY_VS, BODY_FS, { uShell: { value: 0 }, uMode: { value: -1 } }, { ...over, side: THREE.FrontSide });
  const windowPane = new THREE.Mesh(pane, paneMat);
  windowPane.frustumCulled = false;
  meshes.push(windowPane);
  scene.add(windowPane);

  const sparks = createSparks(THREE, camera);
  const veils = createVeils(THREE);
  const heatHaze = createHeatHaze(THREE);
  const reactor = new THREE.Group();
  reactor.position.copy(localPoint('uaR', [1444, 695, 125]));
  reactor.add(sparks.group, veils.group);
  R.uaR.add(reactor);
  const center = new THREE.Vector3();

  const targets = {
    pilot: [R.seat, localPoint('seat', [826, 458, 100])], // just left of the helmet
    intake: [R.podR, localPoint('podR', [1184, 344, -35])],
    armor: [R.pauL, localPoint('pauL', [564, 492, 90])],
    sparks: [R.uaR, localPoint('uaR', [1504, 651, 125])],
    shoulder: [R.pauR, localPoint('pauR', [1380, 490, 160])],
    arm: [R.faL, localPoint('faL', [515, 748, 90])],
    wrist: [R.haL, localPoint('haL', [282, 946, 50])],
    forearm: [R.faRs, localPoint('faRs', [1570, 910, 148])],
    leg: [R.snR, localPoint('snR', [1355, 1380, 112])],
    backend: [R.pelvis, localPoint('pelvis', [943, 1154, 145])],
    joint: [R.thL, localPoint('thL', [709, 1240, 148])],
  };
  const pins = Object.entries(targets), target = new THREE.Vector3();

  // Clip the two backend leaders against the moving lower-leg outlines.
  // Reuse the wireframe edges and the skin matrices, without reading GPU pixels.
  const shins = { node: [], spacetime: [] };
  if (onTarget) for (let i = 0; i < B.li.length / 4; i++) {
    const name = names[B.li[i * 4]];
    if (/^(sn|ft|kn)/.test(name)) shins[name[2] === 'L' ? 'node' : 'spacetime'].push(i);
  }
  const edgeMatrix = new THREE.Matrix4(), edgeA = new THREE.Vector3(), edgeB = new THREE.Vector3();
  function legSpan(key, x, y, endX, endY, gap) {
    const slope = (endY - y) / (endX - x);
    const scale = 100 * camera.zoom / (camera.right - camera.left);
    let lo = Infinity, hi = -Infinity, lastBone = -1;
    // Intersect a narrow band around the leader so a near-tangent corner
    // also gets breathing room. The orthographic camera looks down -Z.
    const band = gap * .65;
    for (const i of shins[key]) {
      const bone = B.li[i * 4];
      if (bone !== lastBone) {
        edgeMatrix.fromArray(boneData, bone * 20);
        lastBone = bone;
      }
      edgeA.fromArray(B.la, i * 3).applyMatrix4(edgeMatrix);
      edgeB.fromArray(B.lb, i * 3).applyMatrix4(edgeMatrix);
      const ax = 50 + scale * edgeA.x, ay = 50 - scale * edgeA.y;
      const bx = 50 + scale * edgeB.x, by = 50 - scale * edgeB.y;
      const a = ay - y - slope * (ax - x), b = by - y - slope * (bx - x);
      if (Math.min(a,b) > band || Math.max(a,b) < -band) continue;
      const t0 = a === b ? 0 : clamp01((-band-a)/(b-a));
      const t1 = a === b ? 1 : clamp01((band-a)/(b-a));
      const u = mix(ax,bx,t0), v = mix(ax,bx,t1);
      lo = Math.min(lo, u, v);
      hi = Math.max(hi, u, v);
    }
    return lo < hi ? [lo-gap, hi+gap] : null;
  }

  // ── state
  const E = new Float32Array(GROUPS.length), W = new Float32Array(GROUPS.length);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let time = 0, manual = null, paused = false, visible = true, ready = false, dead = false;
  let raf = 0, last = 0, blend = 1, lastSent = -1, size = 0;
  let shown = 1; // slider position on screen; follows `manual`
  // A pose is everything visible: per bone position, rotation, wire, open; then
  // view half-extent, shadow lift, shadow strength, assembly value.
  const ROW = 8, G0 = rig.length * ROW;
  const now = new Float64Array(G0 + 4), goal = new Float64Array(G0 + 4), from = new Float64Array(G0 + 4);

  // the automatic loop, a function of `time` only
  function idlePose() {
    let busy = 0;
    GROUPS.forEach((g, i) => {
      const t = g in RELAY ? (time - RELAY[g] + LOOP) % LOOP : LOOP;
      E[i] = pulse(t, FLOAT); W[i] = pulse(t, WIRE);
      busy += (W[i] * 0.95 + E[i] * 0.7) / GROUPS.length;
    });
    const p = time / LOOP * TAU, s1 = Math.sin(p), s2 = Math.sin(p * 2), s3 = Math.sin(p * 3);
    const breath = Math.sin(p * 4), breath2 = Math.sin(p * 4 - 0.7) + Math.sin(0.7);
    for (const r of rig) {
      r.idles = GROUPS[r.g] !== 'chest' || CHEST_RELAY.has(r.name);
      const k = r.off && r.idles ? E[r.g] : 0;
      r.node.position.copy(r.rest);
      if (k) { r.node.position.x += r.off[0] * k; r.node.position.y += r.off[1] * k; r.node.position.z += r.off[2] * k; }
      r.node.rotation.set(0, 0, 0);
    }
    // every term is zero at t = 0, so the opening frame registers with the painting
    const yaw = 0.17 * s1 + 0.035 * s2, pitch = 0.022 * s2;
    R.root.rotation.set(pitch, yaw, 0);
    R.pelvis.position.x += 2.2 * s1; R.pelvis.position.y += 1.5 * breath;
    R.pelvis.rotation.z = -0.008 * s1;
    R.torso.rotation.set(0.006 * breath, 0.022 * s2, 0.007 * s1);
    R.torso.position.y += 0.7 * breath2;
    R.shL.rotation.z = 0.012 * breath2; R.shR.rotation.z = -0.012 * breath2;
    R.uaL.rotation.set(0.02 * s2, 0, 0.016 * s2); R.uaR.rotation.set(-0.02 * s2, 0, -0.014 * s2);
    R.faL.rotation.set(0, 0.05 * s2, 0.026 * s3); R.faR.rotation.set(0, -0.04 * s2, -0.022 * s3);
    R.haL.rotation.z = 0.05 * s3; R.haR.rotation.z = -0.04 * s3;
    // hips follow the weight, soles stay planted
    for (const [th, sn, ft, a] of [['thL', 'snL', 'ftL', 1], ['thR', 'snR', 'ftR', 0.9]]) {
      const dx = 2.2 * s1 * a, dy = 1.5 * breath * a;
      R[th].position.x += dx * 0.9; R[th].position.y += dy * 0.9;
      R[sn].position.x -= dx * 0.5; R[sn].position.y -= dy * 0.5;
      R[ft].position.x -= dx * 0.4; R[ft].position.y -= dy * 0.4;
    }
    digits.forEach((d, i) => {
      const f = Math.sin(p * 3 - i * 0.45) + Math.sin(i * 0.45), side = i < 5 ? 1 : -1;
      R[d].rotation.set(0.05 * f, 0, 0.032 * f * side);
      R[d + 'd'].rotation.set(0.08 * f, 0, 0.06 * f * side);
    });
    rig.forEach((r, i) => keep(r, i, r.idles ? W[r.g] : 0, r.idles ? clamp01(E[r.g] * 12) : 0));
    goal.set([1, breath * 0.03, 1, clamp01(1 - busy)], G0);
  }

  // the build, a function of the slider only: no clock reaches this pose
  function manualPose(v) {
    const turn = 1 - smooth(v);
    rig.forEach((r, i) => {
      const [far, near] = flight(r, v), o = r.off;
      r.at3 ??= new THREE.Vector3();
      r.at3.copy(r.far).multiplyScalar(far);
      if (o) { r.at3.x += o[0] * near; r.at3.y += o[1] * near; r.at3.z += o[2] * near; }
      // parts travel independently, so remove whatever the parent is doing
      r.node.position.copy(r.rest).add(r.at3);
      if (r.parent >= 0) r.node.position.sub(rig[r.parent].at3);
      r.node.rotation.set(0, 0, 0);
      // paint crosses only this part's stretch of the assembly's scan
      const u = clamp01((v - r.paint) / PAINT[1]), hi = Math.min(1, (r.sHi + 0.07) / 1.07), lo = r.sLo / 1.07;
      const wire = u < 0.05 ? mix(1, hi, u / 0.05) : u < 0.95 ? mix(hi, lo, (u - 0.05) / 0.9) : mix(lo, 0, (u - 0.95) / 0.05);
      keep(r, i, wire, clamp01((1 - smooth((v - r.at) / TRAVEL)) * 12));
    });
    goal[ROW * index.root + 3] = START_TURN[0] * turn;
    goal[ROW * index.root + 4] = START_TURN[1] * turn;
    const s = v * SPAN, k = Math.min(SPAN - 1, Math.floor(s));
    goal.set([mix(span[k], span[k + 1], s - k), 0, smooth((v - 0.15) / 0.7), v], G0);
  }

  function keep(r, i, wire, open) {
    const p = r.node.position, a = r.node.rotation, k = i * ROW;
    goal[k] = p.x; goal[k + 1] = p.y; goal[k + 2] = p.z; goal[k + 3] = a.x; goal[k + 4] = a.y; goal[k + 5] = a.z;
    goal[k + 6] = wire; goal[k + 7] = open;
  }

  // show the goal, or a point between it and the pose on screen at the last handover
  const skin = new THREE.Matrix4();
  function pose() {
    if (manual === null) idlePose(); else manualPose(shown);
    if (blend >= 1) now.set(goal);
    else { const b = ease(blend); for (let i = 0; i < now.length; i++) now[i] = mix(from[i], goal[i], b); }

    rig.forEach((r, i) => {
      const k = i * ROW;
      r.node.position.set(now[k], now[k + 1], now[k + 2]); r.node.rotation.set(now[k + 3], now[k + 4], now[k + 5]);
    });
    R.root.updateMatrixWorld(true);
    const zoom = 1 / now[G0], tilt = now[ROW * index.root + 3], yaw = now[ROW * index.root + 4];
    if (camera.zoom !== zoom) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
    const turned = ease((Math.abs(yaw) + Math.abs(tilt) - 0.004) / 0.05);
    rig.forEach((r, i) => {
      skin.multiplyMatrices(r.node.matrixWorld, r.inv);
      skin.elements[14] -= 1000; // view space
      skin.toArray(boneData, i * 20);
      boneData[i * 20 + 16] = now[i * ROW + 6];
      boneData[i * 20 + 17] = Math.max(turned, now[i * ROW + 7]);
    });
    boneTex.needsUpdate = true;
    shadowMat.uniforms.uSh.value.set(yaw * 70, now[G0 + 1], zoom, now[G0 + 2]);
  }

  // one number for the slider while the loop owns the model, continuous through a handover
  function report() {
    if (manual !== null) return;
    const v = Math.round(now[G0 + 3] * 1000) / 1000;
    if (v !== lastSent) { lastSent = v; canvas.dispatchEvent(new CustomEvent('assembly', { detail: v })); }
  }

  // Preserve the visible fire when switching clocks, just like the joints.
  let phase = 0, power = 0, phaseOffset = 0, startPower = 0;
  function fireTime(mode) {
    // Ease the final four seconds so five cycles fit the 24 second idle loop.
    return mode === null ? (time + 2.1 + smooth((time-20)/4)) % 5
      : 5 * smooth((shown - .42) / .58);
  }

  function draw() {
    if (dead || !ready) return;

    shared.uHeat.value = manual === null ? .28 + .16 * Math.cos(time * TAU / 3) : .4 * smooth((shown-.88)/.12);
    pose(); report();
    const progress = ease(blend);
    phase = (fireTime(manual) + phaseOffset * (1 - progress) + 5) % 5;
    power = mix(startPower, manual === null ? 1 : smooth((shown-.38)/.14), progress);
    reactor.visible = power > .001;
    reactor.scale.setScalar(S * power);
    reactor.updateMatrixWorld(true);
    if (reactor.visible) {
      sparks.update(phase);
      veils.update(phase);
    }
    center.setFromMatrixPosition(reactor.matrixWorld);
    const flare = (.5-.5*Math.cos(phase*TAU/5))**3;
    shared.uCore.value.set(center.x, center.y, center.z-1000, power*(.45+flare*.69));
    if (onTarget) for (const [name, [object, point]] of pins) {
      target.copy(point).applyMatrix4(object.matrixWorld).project(camera);
      onTarget(name, (1 + target.x) * 50, (1 - target.y) * 50, name === 'backend' ? legSpan : undefined);
    }
    renderer.render(scene, camera);
    if (reactor.visible) heatHaze.draw(renderer, center.project(camera), size, SUN_RADIUS * camera.zoom * power * size / PLATE, phase);
  }

  // what the painting saw from the registered viewpoint, as part ids
  function bakeIds() {
    for (let i = 0; i < rig.length; i++) { boneData.fill(0, i * 20, i * 20 + 20); boneData[i * 20] = boneData[i * 20 + 5] = boneData[i * 20 + 10] = boneData[i * 20 + 15] = 1; boneData[i * 20 + 14] = -1000; }
    boneTex.needsUpdate = true;
    camera.zoom = 1; camera.updateProjectionMatrix();
    meshes.forEach((m, i) => { m.visible = i === 0; });
    R.root.visible = false;
    body.material = idMat;
    renderer.setRenderTarget(ids); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
    body.material = fillMat;
    R.root.visible = true;
    meshes.forEach((m) => { m.visible = true; });
  }

  // a settled slider needs no frames at all
  const moving = () => blend < 1 || (manual === null ? !paused : shown !== manual);
  const running = () => !dead && ready && visible && !document.hidden && moving();
  function tick(stamp) {
    raf = 0;
    if (!running()) return;
    const dt = Math.min(Math.max(0, stamp - last) / 1000, 0.05);
    last = stamp;
    if (manual === null) { if (!paused) time = (time + dt) % LOOP; }
    else {
      shown += (manual - shown) * (1 - Math.exp(-dt * 16));
      if (Math.abs(manual - shown) < 0.0004) shown = manual;
    }
    if (blend < 1) blend = Math.min(1, blend + dt / (manual === null ? 1.3 : 0.8));
    draw();
    wake();
  }
  function wake() {
    if (raf || !running()) return;
    raf = requestAnimationFrame(tick);
  }
  const resume = () => { if (!raf) last = performance.now(); wake(); };

  function resize() {
    const css = Math.max(1, Math.round(Math.min(canvas.clientWidth, canvas.clientHeight || canvas.clientWidth)) || 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2), px = Math.round(css * dpr);
    if (px === size) return;
    size = px;
    renderer.setPixelRatio(1); renderer.setSize(px, px, false);
    shared.uPx.value = px;
    shared.uWidth.value = Math.max(0.8, px / 1000 * 1.25);
    draw();
  }

  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; resume(); }, { rootMargin: '80px' });
  io.observe(canvas);
  const onVis = () => resume();
  const onLost = (e) => e.preventDefault();
  const onBack = () => { if (ready) { bakeIds(); draw(); resume(); } };
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('resize', resize); // catches DPR changes
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onBack);

  const img = new Image(), crew = new Image();
  let waiting = 2;
  const start = () => {
    if (dead || --waiting) return;
    if (crew.naturalWidth) {
      const t = new THREE.Texture(crew);
      t.flipY = false; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      t.needsUpdate = true;
      shared.uCrew.value = t; shared.uCrewOn.value = 1;
    }
    if (img.naturalWidth) {
      const [t, field] = keyPainting(img);
      field.minFilter = field.magFilter = THREE.LinearFilter;
      field.needsUpdate = true;
      shared.uField.value = field;
      t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      t.needsUpdate = true;
      shared.uPaint.value = t;
      // each material spreads `shared`, so the uniform objects are the same instances
    }
    resize(); bakeIds(); ready = true; draw(); resume();
  };
  img.onload = start;
  img.onerror = () => { console.warn('mech.webp failed to load, using procedural enamel'); start(); };
  crew.onload = start;
  crew.onerror = () => { console.warn('canopy.webp failed to load, using procedural enamel'); start(); };
  img.src = new URL('./mech.webp', import.meta.url).href;
  crew.src = new URL('./canopy.webp', import.meta.url).href;

  return {
    setAssembly(v) {
      const next = v === null || v === undefined || Number.isNaN(+v) ? null : clamp01(+v);
      if (next === manual) return;
      const snap = !ready || still.matches;
      // changing hands starts from the pose on screen, even halfway through a blend
      if ((next === null) !== (manual === null)) {
        from.set(now); blend = snap ? 1 : 0;
        if (next !== null) shown = next;
        const delta = phase - fireTime(next);
        phaseOffset = delta - 5 * Math.round(delta / 5);
        startPower = power;
      }
      manual = next; lastSent = -1;
      if (snap && next !== null) shown = next;
      draw(); resume();
    },
    setPaused(p) { paused = !!p; resume(); }, // stops the loop; a handover still lands
    dispose() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onBack);
      img.onload = img.onerror = crew.onload = crew.onerror = null;
      for (const g of [bodyGeo, lineGeo, dotGeo, shadowGeo]) g.dispose();
      for (const m of [fillMat, idMat, shellMat, lineMat, dotMat, shadowMat]) m.dispose();
      if (shared.uPaint.value !== blank) { shared.uPaint.value.dispose(); shared.uField.value.dispose(); }
      if (shared.uCrew.value !== blank) shared.uCrew.value.dispose();
      blank.dispose(); boneTex.dispose(); ids.dispose();
      sparks.dispose(); veils.dispose(); heatHaze.dispose();
      pane.dispose(); paneMat.dispose();
      renderer.dispose();
    },
  };
}
