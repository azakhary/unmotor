import { ThreeVfxEffectInstance } from 'nixie-fx/three';
import light from './nixie/effects/coupler-bloom.json';
import eruptions from './nixie/effects/coupler-sparks.json';

// The sun in the elbow. NixieFX plays its light, boiling cells, limb plasma and streams of
// fire. Shaders draw the molten sphere, the flames on its limb and the arched prominences.
// Everything is a function of one five second phase: 0 simmers, 2.5 ignites, 5 meets 0.
const CYCLE = 5;
export const RADIUS = 71;
const RATE = 60; // NixieFX steps per second
const LEAD = (light.timeline.duration - CYCLE) / 2; // the light effect starts before phase 0

const NOISE = /* glsl */`
precision highp float; precision highp int;
uniform float uPhase, uFlare; // 0..1 around the cycle; ignition
const float TAU=6.2831853;
uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 rnd(ivec3 i,int s){ return vec3(pcg(uvec3(i+ivec3(s*157,s*311,s*73)+4096))>>16u)/65535.; }
float slice(vec3 p,int s){
  ivec3 i=ivec3(floor(p)); vec3 f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.);
  #define G(x,y,z) dot(rnd(i+ivec3(x,y,z),s)*2.-1.,f-vec3(x,y,z))
  return mix(mix(mix(G(0,0,0),G(1,0,0),u.x),mix(G(0,1,0),G(1,1,0),u.x),u.y),mix(mix(G(0,0,1),G(1,0,1),u.x),mix(G(0,1,1),G(1,1,1),u.x),u.y),u.z);
}
// 3D noise that evolves through n states and returns to the first
float boil(vec3 p,float w,float n){
  float k=floor(w), f=w-k; f=f*f*(3.-2.*f);
  return mix(slice(p,int(mod(k,n))),slice(p,int(mod(k+1.,n))),f)/sqrt(f*f+(1.-f)*(1.-f));
}
vec3 fire(float t){
  // The darkest part is still incandescent against ivory paint.
  vec3 c=mix(vec3(.77,.086,.018),vec3(.99,.325,.025),smoothstep(.15,.49,t));
  c=mix(c,vec3(1.,.695,.125),smoothstep(.43,.72,t));
  return mix(c,vec3(1.,.992,.89),smoothstep(.63,1.02,t));
}`;

const SUN_VS = /* glsl */`
varying vec3 vP; varying vec3 vN;
void main(){ vP=normalize(position); vN=normalize(mat3(modelViewMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const SUN_FS = NOISE + /* glsl */`
varying vec3 vP; varying vec3 vN;
void main(){
  vec3 p=normalize(vP);
  float mu=clamp(normalize(vN).z,0.,1.), w=uPhase;
  // A few broad currents should still be legible at a diameter of 20px.
  vec3 q=p+.30*vec3(boil(p*1.6+11.,w*3.,3.),boil(p*1.6+37.,w*3.,3.),boil(p*1.6+71.,w*3.,3.));
  float drift=boil(q*1.65+3.,w*3.,3.);
  float swirl=boil(q*3.4+17.,w*4.,4.);
  float detail=boil(q*6.5+6.,w*6.,6.);
  float mass=drift+.64*swirl+.30*detail;
  float seam=1.-smoothstep(.0,.115,abs(swirl+.17*detail+.22*drift));
  float light=smoothstep(-.21,.34,mass);
  float hot=exp(-3.4*dot(p-vec3(.11,-.18,.96),p-vec3(.11,-.18,.96)));
  float heat=.21+.50*light+.09*mu+.18*detail+seam*(.15+.17*light);
  heat+=uFlare*(.095+.18*hot)+.135*hot;
  float edge=1.-smoothstep(0.,.48,mu);
  // Vary optical thickness with the current. Let glow show through the rim.
  float opacity=mix(.82,.96,light)-edge*(.44-.22*swirl);
  gl_FragColor=vec4(fire(heat),opacity);
}`;

const CORONA_VS = /* glsl */`
varying vec2 vC; void main(){ vC=position.xy/${RADIUS}.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const CORONA_FS = NOISE + /* glsl */`
varying vec2 vC;
void main(){
  float r=length(vC), h=r-.97; if(h<0.||h>.66) discard;
  vec2 d=vC/r; float w=uPhase;
  // tongues lean as they rise, and the pattern climbs because its clock lags with height
  float lean=.9*boil(vec3(d*1.3,2.),w*4.,4.); d=mat2(cos(h*lean*2.),sin(h*lean*2.),-sin(h*lean*2.),cos(h*lean*2.))*d;
  float reach=.10+.07*uFlare+.34*max(0.,boil(vec3(d*1.9,5.),w*5.,5.))*(.6+.9*uFlare);
  float a=boil(vec3(d*3.6,h*2.),w*6.-h*5.,6.);
  float b=boil(vec3(d*8.,h*4.),w*9.-h*9.,9.);
  float body=1.-h/reach+a*.85+b*.33;
  float fade=1.-smoothstep(.22,.52,h);
  float alpha=smoothstep(.12,1.1,body)*fade*(.44+.18*uFlare);
  float t=.40+.42*clamp(body-.25,0.,1.)+.12*uFlare-h*.5;
  gl_FragColor=vec4(fire(t),alpha);
}`;

// Prominences. [foot, foot, height, half width, resting strength, ignition strength, beat, lean]
// Feet are angles on the limb in degrees, then how far each foot sits toward the camera.
const ARCHES = [
  [[86, -.22], [31, .40], 34, 8, .48, .89, 1.3, 9],
  [[201, .48], [242, -.40], 25, 7, .08, .72, 3.4, 7],
];
const STEPS = 40;
const ARCH_VS = /* glsl */`
attribute vec2 uv2d; attribute vec3 footA; attribute vec3 footB; attribute vec4 shape; attribute vec4 act;
uniform float uPhase, uFlare; varying vec2 vU; varying vec3 vA;
const float TAU=6.2831853;
vec3 path(float u,float power){
  vec3 base=normalize(mix(footA,footB,u)), side=normalize(footB-footA);
  float s=sin(3.14159265*u), breathe=1.+.11*sin(TAU*(uPhase*2.+act.z*.2))+.07*sin(TAU*(uPhase*5.+act.z*.37));
  float wander=TAU*(uPhase*3.+act.z)-u*8.;
  float lift=shape.x*s*(.42+.58*power)*breathe;
  lift+=s*(4.1*sin(wander+1.3*sin(2.*wander+u*5.))+2.*sin(u*22.+TAU*uPhase*5.));
  base+=normalize(cross(base,side))*(.19*s*sin(wander*.5+TAU*uPhase*.5));
  return base*(${RADIUS}.*.965+lift)+side*act.w*s*s;
}
void main(){
  float power=clamp(act.x+(act.y-act.x)*smoothstep(.08,.75,uFlare)+act.x*.10*sin(TAU*(uPhase*3.+act.z)),0.,1.15);
  vec3 a=path(max(0.,uv2d.x-.01),power), b=path(min(1.,uv2d.x+.01),power), c=path(uv2d.x,power);
  vec2 t=normalize(b.xy-a.xy+1e-5);
  c.xy+=vec2(-t.y,t.x)*uv2d.y*shape.y*(1.15-.35*sin(3.14159265*uv2d.x))*(.75+.35*power);
  vU=uv2d; vA=vec3(act.z,power,shape.x);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(c,1.);
}`;
const ARCH_FS = NOISE + /* glsl */`
varying vec2 vU; varying vec3 vA;
void main(){
  float u=vU.x, v=vU.y, id=vA.x*7.3, w=uPhase, core=0., haze=exp(-v*v*3.2)*(1.-v*v);
  // magnetic strands cross and part along the arch while fire runs through them
  for(int k=0;k<2;k++){
    float f=float(k), s=.50*sin(u*(4.5+f*1.7)+f*1.9+id+TAU*w*(k%2==0?1.:-1.)*(1.+floor(f*.5)))*sin(3.1416*clamp(u,.04,.96));
    s+=.22*boil(vec3(u*7.,f*3.1+id,1.),w*10.,10.);
    float flow=.48+1.0*boil(vec3(u*9.,f*5.+id,4.),w*22.-u*8.,22.);
    core+=clamp(flow,0.,1.2)*exp(-pow(abs(v-s)/(k<1?.17:.105),2.));
  }
  float foot=smoothstep(0.,.05,u)*(1.-smoothstep(.95,1.,u));
  float smoke=haze*(.34+.4*boil(vec3(u*6.,v*1.4+id,8.),w*14.-u*5.,14.));
  float alpha=clamp(core*.67+smoke*.72,0.,1.)*foot*smoothstep(.02,.35,vA.y);
  gl_FragColor=vec4(fire(.44+.46*core+.10*uFlare-.10*(1.-haze)),alpha);
}`;

function archGeometry(THREE) {
  const limb = ([deg, z]) => { const a = deg * Math.PI / 180, r = Math.sqrt(1 - z * z); return [Math.cos(a) * r, Math.sin(a) * r, z]; };
  const data = { position: [], uv2d: [], footA: [], footB: [], shape: [], act: [] }, index = [];
  for (const [a, b, height, width, rest, peak, beat, lean] of ARCHES) {
    for (let i = 0; i <= STEPS; i++) for (const side of [-1, 1]) {
      const n = data.uv2d.length / 2;
      data.position.push(0, 0, 0); data.uv2d.push(i / STEPS, side);
      data.footA.push(...limb(a)); data.footB.push(...limb(b));
      data.shape.push(height, width, 0, 0); data.act.push(rest, peak, beat, lean);
      if (i && side > 0) index.push(n - 3, n - 2, n - 1, n - 1, n - 2, n);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list] of Object.entries(data)) g.setAttribute(name, new THREE.Float32BufferAttribute(list, { uv2d: 2, shape: 4, act: 4 }[name] ?? 3));
  g.setIndex(index);
  return g;
}

export function createSparks(THREE, camera) {
  const group = new THREE.Group();
  group.name = 'NixieFX · Elbow Sun';
  const uniforms = { uPhase: { value: 0 }, uFlare: { value: 0 } };
  const mesh = (name, geometry, vertexShader, fragmentShader, order, extra) => {
    const m = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...extra }));
    m.name = name; m.renderOrder = order; m.frustumCulled = false;
    return m;
  };
  const plasma = { transparent: true, depthWrite: false, side: THREE.DoubleSide };
  const sun = mesh('Molten Sun', new THREE.SphereGeometry(RADIUS, 96, 64), SUN_VS, SUN_FS, 0, { transparent: true, depthWrite: false });
  const corona = mesh('Limb Flames', new THREE.PlaneGeometry(RADIUS * 3.3, RADIUS * 3.3), CORONA_VS, CORONA_FS, 2, plasma);
  const arches = mesh('Prominences', archGeometry(THREE), ARCH_VS, ARCH_FS, 3, plasma);

  const play = effect => new ThreeVfxEffectInstance({ effect, camera, seed: 1932, autoStart: false, captureDebugTransforms: false });
  // These emitters are all instanced billboards. Keep a single cycle of live
  // Nixie transforms and colors in memory so rewinding never re-simulates
  // hundreds of particle steps per input event. No images or video are cached.
  function layer(effect, offset = 0) {
    const fx = play(effect);
    const frames = [];
    const meshes = [];
    fx.seek(offset);
    fx.root.traverse(mesh => {
      if (!mesh.isInstancedMesh) return;
      const attrs = [mesh.instanceMatrix, ...Object.values(mesh.geometry.attributes)
        .filter(a => a.isInstancedBufferAttribute)];
      meshes.push({ mesh, attrs });
    });
    function record() {
      return meshes.map(({mesh, attrs}) => ({
        visible: mesh.visible, count: mesh.count,
        values: attrs.map(a => a.array.slice(0, a.itemSize * mesh.count))
      }));
    }
    frames.push(record());
    function show(seconds) {
      fx.root.visible = seconds + offset < effect.timeline.duration;
      if (!fx.root.visible) return;
      const frame = Math.round(seconds * RATE);
      if (frames[frame]) {
        meshes.forEach(({mesh, attrs}, i) => {
          const state = frames[frame][i];
          mesh.visible = state.visible;
          mesh.count = state.count;
          attrs.forEach((a, j) => { a.array.set(state.values[j]); a.needsUpdate = true; });
        });
      } else {
        while (frames.length <= frame) {
          fx.advanceTo(offset + frames.length / RATE);
          frames.push(record());
        }
      }
    }
    return {fx, show};
  }
  const glow = layer(light), fresh = layer(eruptions), old = layer(eruptions, CYCLE);
  group.add(glow.fx.root, sun, corona, arches, old.fx.root, fresh.fx.root);
  glow.fx.root.renderOrder = 1; old.fx.root.renderOrder = fresh.fx.root.renderOrder = 4;

  let last = -1;
  function update(time) {
    const t = ((time % CYCLE) + CYCLE) % CYCLE;
    if (t === last) return;
    last = t;
    uniforms.uPhase.value = t / CYCLE;
    uniforms.uFlare.value = (.5 - .5 * Math.cos(t / CYCLE * Math.PI * 2)) ** 3;
    glow.show(t + LEAD);
    fresh.show(t);
    old.show(t);
  }
  return {
    group, update,
    dispose() {
      for (const part of [glow, fresh, old]) part.fx.destroy();
      for (const m of [sun, corona, arches]) { m.geometry.dispose(); m.material.dispose(); }
    },
  };
}
