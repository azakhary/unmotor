import {challenge,outcome} from './challenge.js'
import * as T from 'three'
import { Application, Text } from 'pixi.js'
import data from './route.json'
import {validate,fresh,step,restore} from './trip.js'
import {createScene} from './scene.js'

const $=id=>document.getElementById(id)
async function launch(){
  const route=validate(data)
  const key='harbor-lab-v1'
  let state=fresh(), started=0, persistent=true
  try{
    const saved=localStorage.getItem(key)
    if(saved) state=restore(saved,route)
  }catch{ persistent=false }
  let run=null, lab=null, previousSecond=-1
  const renderer=new T.WebGLRenderer({antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  const world=createScene()
  const camera=new T.OrthographicCamera(-8,8,5,-5,.1,100)
  camera.position.set(3,12,19)
  camera.lookAt(0,.35,0)
  const hud=new Application()
  await hud.init({backgroundAlpha:0,autoStart:false,preference:'webgl',resolution:Math.min(devicePixelRatio,2)})
  document.body.prepend(renderer.domElement,hud.canvas)
  const label=new Text({text:'',style:{fontFamily:'system-ui',fontWeight:'bold',fontSize:16,fill:0x09294e}})
  label.anchor.set(.5)
  hud.stage.addChild(label)
  function size(){
    const w=innerWidth,h=innerHeight
    const scale=Math.max(15/w,9/h)
    Object.assign(camera,{left:-scale*w/2,right:scale*w/2,top:scale*h/2,bottom:-scale*h/2})
    camera.updateProjectionMatrix()
    renderer.setSize(w,h)
    hud.renderer.resize(w,h)
    Object.assign(hud.canvas.style,{width:w+'px',height:h+'px'})
    label.position.set(w/2,Math.min(70,h*.17))
    hud.render()
  }
  size()
  addEventListener('resize',size)
  function sync(){
    if(!run && persistent) try {localStorage.setItem(key,JSON.stringify(state))} catch {persistent=false}
    label.text=state.coins+' coins    •    '+(state.ticket?'1 ticket':'0 tickets')
    hud.render()
    const empty=!state.ticket && state.coins<route.fare
    $('action').textContent=state.sailing?'Sailing…':state.ticket?'Depart':'Buy ticket · '+route.fare
    $('action').disabled=state.sailing || empty
    $('status').textContent=(state.sailing?'Sailing to '+route.piers[1-state.pier]:route.piers[state.pier]+(empty?' · Reset to play again':''))+(persistent?'':' · Save unavailable')
    $('exit').hidden=!run
    $('reset').hidden=!!run
    $('challenge').disabled=!run && state.sailing
    $('challenge').textContent=run?'Restart':'Beat the tide'
    if(run){
      const result=outcome(run,performance.now())
      if(result==='playing'){
        $('status').textContent=run.delivered+' / '+run.goal+' trips · '+Math.ceil((run.end-performance.now())/1000)+'s left'
      }else{
        $('action').disabled=true
        $('status').textContent=result==='won'?'You beat the tide!':'Time’s up. Try again!'
      }
    }
    world.boats.forEach((boat,i)=>boat.visible=i===state.boat)
  }
  function act(type){
    state=step(state,type,route)
    if(type==='depart') started=performance.now()
    sync()
  }
  $('action').onclick=()=>act(state.ticket?'depart':'buy')
  $('swap').onclick=()=>act('swap')
  $('challenge').onclick=()=>{
    if(!run)lab=state
    run=challenge(route,performance.now())
    state=fresh()
    previousSecond=-1
    sync()
  }
  $('exit').onclick=()=>{ state=lab;run=null;sync() }
  $('reset').onclick=()=>{state=fresh();persistent=true;sync()}
  sync()
  renderer.setAnimationLoop(now=>{
    if(state.sailing && now-started>=route.crossingMs && (!run || started+route.crossingMs<=run.end)) {
      if(run)run.delivered++
      act('arrive')
    }
    if(run){
      const left=Math.max(0,Math.ceil((run.end-now)/1000))
      if(left!==previousSecond){previousSecond=left;sync()}
    }
    const t=state.sailing?Math.max(0,(now-started)/route.crossingMs):0
    world.update(now/1000,(state.pier===0?-1:1)*Math.cos(t*Math.PI))
    renderer.render(world.scene,camera)
  })
}
launch().catch(error=>{ $('status').textContent='Harbor could not start. '+error.message;console.error(error) })
