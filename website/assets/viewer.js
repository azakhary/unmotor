// The page supplies the controls. Only the model module owns time and geometry.
const box=document.querySelector('#model')
const canvas=box.querySelector('canvas')
const control=box.querySelector('.control')
const range=box.querySelector('#assembly')
const motion=box.querySelector('#motion')
const dialog=document.querySelector('#handoff')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let drawHealth
let mode=reduced.matches?'paused':'auto', visible=true, api
function show(n){
  const percent=Math.round(n*100)
  drawHealth?.(percent)
  range.style.setProperty('--progress',n*100+'%')
  range.setAttribute('aria-valuetext',percent+'% assembled')
  box.classList.toggle('separating',mode==='manual' && n<.63)
}
function sync(){
  box.dataset.mode=mode
  const playing=mode==='auto'
  motion.classList.toggle('paused',!playing)
  motion.title=playing?'Pause animation':'Resume automatic assembly'
  motion.setAttribute('aria-label',motion.title)
  api.setPaused(!visible||document.hidden||mode==='paused'||dialog?.open)
}
function scrub(){
  mode='manual'
  const n=range.valueAsNumber/1000
  api.setAssembly(n)
  sync()
  show(n)
}
function fallback(){
  box.classList.remove('ready','separating')
  control.hidden=true
  canvas.hidden=true
}
// The standalone download has no site links or leaders.
function trackLabels(){
  const pins=new Map()
  for(const label of box.querySelectorAll('[data-tool]')){
    const key=label.dataset.tool
    const group=box.querySelector('[data-point="'+key+'"]')
    const path=group.querySelector('path'), dot=group.querySelector('circle')
    for(const event of ['mouseenter','mouseleave','focus','blur']){
      label.addEventListener(event,()=>group.classList.toggle('highlight',label.matches(':hover,:focus-visible')))
    }
    pins.set(key,{label,path,dot})
  }
  if(!pins.size)return
  // The text can extend beyond the square on a phone. Only measure on resize.
  const svg=box.querySelector('.annotations')
  const place=()=>{
    const board=svg.getBoundingClientRect()
    if(!board.width)return
    const scale=100/board.width
    for(const pin of pins.values()){
      const left=pin.label.classList.contains('left')
      const rect=pin.label.getBoundingClientRect()
      const x=((left?rect.right:rect.left)-board.left)*scale
      const y=(rect.top+rect.height/2-board.top)*scale
      pin.stem='M'+x+' '+y+' H'+(x+(left?4:-4))
      pin.path.setAttribute('d',pin.stem+' L'+pin.dot.getAttribute('cx')+' '+pin.dot.getAttribute('cy'))
    }
    svg.classList.add('positioned')
  }
  place()
  new ResizeObserver(place).observe(svg.parentElement)
  return (name,x,y)=>{
    const pin=pins.get(name)
    if(!pin)return
    const u=x.toFixed(2), v=y.toFixed(2)
    if(pin.u===u && pin.v===v)return
    pin.u=u;pin.v=v
    pin.path.setAttribute('d',pin.stem+' L'+u+' '+v)
    pin.dot.setAttribute('cx',u)
    pin.dot.setAttribute('cy',v)
  }
}
async function start(){
  const onTarget=trackLabels()
  const {mountMech}=await import('./mech/mech.js')
  const reveal=()=>{canvas.hidden=false;box.classList.add('ready');control.hidden=false}
  canvas.addEventListener('assembly',reveal,{once:true})
  api=await mountMech(canvas, onTarget)
  const health=box.querySelector('.health')
  if(health) import('./health.js')
    .then(({mountHealth})=>mountHealth(health))
    .then(draw=>{
      drawHealth=draw
      drawHealth(Math.round(range.valueAsNumber/10))
    })
    .catch(error=>console.warn('Using the static health bar.',error))
  canvas.addEventListener('assembly',e=>{
    if(mode==='manual')return
    range.valueAsNumber=Math.round(1000*e.detail)
    show(e.detail)
  })
  canvas.addEventListener('webglcontextlost',fallback)
  canvas.addEventListener('webglcontextrestored',reveal)
  range.addEventListener('input',scrub)
  range.addEventListener('pointerdown',scrub)
  motion.onclick=()=>{
    if(mode==='auto')mode='paused'
    else{
      const resumeFromSlider=mode==='manual'
      mode='auto'
      if(resumeFromSlider)api.setAssembly(null)
      box.classList.remove('separating')
    }
    sync()
  }
  reduced.onchange=()=>{if(reduced.matches&&mode==='auto'){mode='paused';sync()}}
  document.addEventListener('visibilitychange',sync)
  if(dialog)new MutationObserver(sync).observe(dialog,{attributeFilter:['open']})
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(box)
  sync()
}
start().catch(e=>{console.warn('Could not initialize the interactive model.',e);fallback()})
