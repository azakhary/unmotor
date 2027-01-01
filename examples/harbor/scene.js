import * as T from 'three'

export function createScene(){
  const scene=new T.Scene()
  scene.background=new T.Color(0x8edcf4)
  scene.add(new T.HemisphereLight(0xfff9ef,0xb2d4f8,2))
  const sun=new T.DirectionalLight(0xffedc1,2.25)
  sun.position.set(-5,9,4)
  scene.add(sun)
  const paints=new Map()
  const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,7)
  function piece(parent,x,y,z,w,h,d,color,shape=cube){
    if(!paints.has(color)) paints.set(color,new T.MeshStandardMaterial({color,flatShading:true}))
    const mesh=new T.Mesh(shape,paints.get(color))
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    parent.add(mesh)
    return mesh
  }
  piece(scene,0,-.25,0,120,.5,120,0x3abadd)
  const ripples=Array.from({length:140},(_,i)=>piece(scene,(i*7.47)%24-12,.009,(i*4.13)%16-8,.2+i%4*.15,.01,.048,i%3?0x65dcf0:0xc0f1f1))
  for(const sign of [-1,1]){
    const at=sign*5.3
    piece(scene,at,.04,0,3.35,.82,4.2,0xb68059)
    piece(scene,at,.5,0,3.38,.25,4.23,0x86bf48)
    for(let i=0;i<6;i++){
      piece(scene,sign*(3.5-i*.18),.46,0,.155,.15,1.3,i%2?0xae6736:0xc48249)
    }
    for(const z of [-.57,.57])piece(scene,sign*2.62,.38,z,.14,.85,.14,0x784124)
    for(const [x,z,h] of [[-.6,-1.45,1],[1.1,-1.4,1.3],[1.2,.95,.95],[.68,1.52,.65]]){
      piece(scene,at+sign*x,.88,z,.21,.68,.21,0x704025)
      for(let i=0;i<3;i++)piece(scene,at+sign*x,1.03+(i*.39+.3)*h,z,(.61-i*.11)*h,h,(.61-i*.11)*h,[0x117d56,0x239451,0x55ae46][i],cone)
    }
    const x=at-.24*sign
    piece(scene,x,1.2,0,1.36,1.25,1.42,0xffe3a4)
    for(const side of [-1,1])piece(scene,x+.42*side,2,0,1.13,.18,1.76,sign>0?0x3454ab:0xe64c30).rotation.z=-side*.61
    piece(scene,x,1.08,.72,.43,.89,.07,0x854320)
    piece(scene,x+.43,1.37,.72,.23,.29,.09,0x22486f)
    piece(scene,x+.4,2.18,-.3,.24,.61,.25,0x844230)
    for(let i=0;i<12;i++)piece(scene,at+sign*(i%6*.19-1.37),.68,1.4+Math.sin(i)*.46,.12,.13,.12,i%2?0xffed5e:0xffffff)
  }
  const carrier=new T.Group()
  scene.add(carrier)
  const boats=[0xeb411e,0x244282].map((color,i)=>{
    const g=new T.Group()
    carrier.add(g)
    piece(g,0,.15,0,1.8,.34,.88,color)
    piece(g,0,.36,0,1.87,.12,.91,0xffefc7)
    if(!i){
      piece(g,0,.68,0,1,.55,.71,0xffebcc)
      piece(g,0,1,0,1.18,.13,.9,color)
      for(const x of [-.31,0,.31])piece(g,x,.73,.36,.19,.24,.03,0x19416b)
      piece(g,.25,1.23,0,.19,.46,.23,0x213456)
    }else{
      piece(g,0,1,0,.07,1.5,.07,0x744830)
      const sail=new T.Shape()
      sail.moveTo(.05,.55);sail.lineTo(.05,1.7);sail.lineTo(.79,.55)
      const cloth=new T.Mesh(new T.ShapeGeometry(sail),new T.MeshBasicMaterial({color:0xfffbea,side:T.DoubleSide}))
      g.add(cloth)
      piece(g,-.2,1.65,0,.39,.2,.06,0xff8b13)
    }
    return g
  })
  return {scene,boats,update(t,x){
    carrier.position.set(1.49*x,.044*Math.sin(t*3),0)
    carrier.rotation.z=.025*Math.sin(t*2)
    ripples.forEach((r,i)=>r.scale.x=.16+.31*(1+Math.sin(i+t*1.4)))
  }}
}
