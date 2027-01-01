import { CanvasRenderer, Container, Graphics } from 'pixi.js'
import 'pixi.js/graphics'

// A small 2D overlay. Reuse the mech's clock and leave the WebGL context to Three.
export async function mountHealth(meter){
  const renderer=new CanvasRenderer()
  await renderer.init({width:124,height:12,resolution:2,backgroundAlpha:0,skipExtensionImports:true})
  const stage=new Container()
  const ticks=Array.from({length:10},(_,i)=>{
    const tick=new Graphics().poly([3,0,13,0,10,12,0,12]).fill(0xffffff)
    tick.x=i*12
    stage.addChild(tick)
    return tick
  })
  const value=meter.lastElementChild
  let last
  return hp=>{
    if(last===hp)return
    ticks.forEach((tick,i)=>{tick.tint=i<Math.round(hp/10)?0xff583e:0x61615d})
    renderer.render({container:stage})
    if(last===undefined)meter.querySelector('i').replaceWith(renderer.canvas)
    value.textContent=hp
    last=hp
  }
}
