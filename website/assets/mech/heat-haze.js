// Read only the small square of finished color surrounding the reactor.
// The refraction moves opaque enamel, ink and transparent edges together.
export function createHeatHaze(T) {
  const origin = new T.Vector2();
  const rect = new T.Vector4();
  const field = new T.Vector4();
  let texture;
  const material = new T.RawShaderMaterial({
    glslVersion: T.GLSL3, depthTest: false, depthWrite: false, blending: T.NoBlending,
    uniforms: { plate: { value: null }, rect: { value: rect }, field: { value: field } },
    vertexShader: `
      precision highp float;
      uniform vec4 rect;
      in vec3 position;
      in vec2 uv;
      out vec2 vUv;
      void main(){
        vUv=uv;
        gl_Position=vec4((rect.xy+uv*rect.z)*2./rect.w-1.,0.,1.);
      }`,
    fragmentShader: `
      precision highp float;
      uniform sampler2D plate;
      uniform vec4 rect, field;
      in vec2 vUv;
      out vec4 frag;
      void main(){
        vec2 p=(vUv*rect.z-field.xy)/field.z;
        float r=length(p);
        // Preserve the center. Dissipate in the air without tracing a circle.
        if(r>2.45||r<.8) discard;
        float t=field.w;
        float pulse=pow(.5-.5*cos(t),3.);
        vec2 q=p+vec2(0.,-.28);
        float envelope=smoothstep(.80,1.18,r)*(1.-smoothstep(.8,2.45,r));
        vec2 curl=vec2(0.);
        // Sample three rising layers of hot air along the line of sight.
        for(int i=0;i<3;i++){
          float z=float(i)-1.;
          vec2 w=sin(q*vec2(3.,4.7)+vec2(2.,-5.)*t+vec2(z,-z));
          vec2 f=sin(q.yx*vec2(7.,4.)+vec2(-7.,2.)*t+1.3*w+z*.7);
          curl+=mix(w.yx,f,.72)*exp(-.36*dot(q,q));
        }
        vec2 delta=curl*(.028+.048*pulse)*envelope*field.z/rect.z;
        frag=texture(plate,vUv+delta);
      }`
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2,2), material);
  quad.frustumCulled = false;
  const camera = new T.Camera();
  const scene = new T.Scene();
  scene.add(quad);

  function draw(renderer, center, size, radius, phase) {
    if (radius < 5) return;
    // Fixed allocation across assembly zooms. Never copy outside the canvas.
    const side = Math.ceil(.23 * size);
    if (!texture || texture.image.width !== side) {
      texture?.dispose();
      texture = new T.FramebufferTexture(side, side);
      texture.minFilter = texture.magFilter = T.LinearFilter;
      material.uniforms.plate.value = texture;
    }
    const x = (.5 + center.x*.5)*size, y = (.5 + center.y*.5)*size;
    origin.set(Math.round(x-side/2),Math.round(y-side/2)).clampScalar(0,size-side);
    rect.set(origin.x, origin.y, side, size);
    field.set(x-origin.x, y-origin.y, radius, phase * Math.PI * .4);
    renderer.copyFramebufferToTexture(texture, origin);
    const clear = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(scene, camera);
    renderer.autoClear = clear;
  }
  return { draw, dispose() { texture?.dispose(); material.dispose(); quad.geometry.dispose(); } };
}
