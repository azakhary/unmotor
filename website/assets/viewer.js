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
  const diagram=box.querySelector('.diagram')
  const backend=diagram.querySelector('[data-point="backend"]')
  if(!backend)return
  const pins=new Map()
  const branches=[]
  function point(group){
    return {path:group.querySelector('path'),dot:group.querySelector('circle')}
  }
  const junction=point(backend)
  for(const label of diagram.querySelectorAll('[data-tool]')){
    const key=label.dataset.tool
    const group=diagram.querySelector('[data-point="'+key+'"]')
    const pin={key,label,...point(group)}
    for(const event of ['mouseenter','mouseleave','focus','blur']){
      label.addEventListener(event,()=>{
        group.classList.toggle('highlight',label.matches(':hover,:focus-visible'))
        if(!pin.dot)backend.classList.toggle('highlight',!!diagram.querySelector('.branches .highlight'))
      })
    }
    if(!pin.dot)branches.push(pin)
    pins.set(key,pin)
  }

  // Start above each title. Keep the same diagonal on both sides of the
  // shin, then turn horizontally in the clear space between the legs.
  let legSpan
  function connect(x,y){
    const joinY=78
    junction.path.setAttribute('d','M'+x+' '+y+' V'+joinY)
    for(const branch of branches){
      const {left,startX,startY,gap}=branch
      const bend=left?45:55
      const top=Math.min(startY,87)
      const span=legSpan?.(branch.key,startX,top,bend,joinY,gap)
      const at=u=>u+' '+(top+(joinY-top)*(u-startX)/(bend-startX))
      let route='M'+startX+' '+startY
      if(top<startY)route+=' V'+top
      if(span){
        const [outer,inner]=left?span:[span[1],span[0]]
        route+=' L'+at(outer)+' M'+at(inner)
      }
      branch.path.setAttribute('d',route+' L'+bend+' '+joinY+' H'+x)
    }
  }
  // The text can extend beyond the square on a phone. Only measure on resize.
  const place=()=>{
    const board=diagram.getBoundingClientRect()
    if(!board.width)return
    const scale=100/board.width
    for(const pin of pins.values()){
      const left=pin.label.classList.contains('left')
      if(!pin.dot){
        const title=pin.label.querySelector('strong').getBoundingClientRect()
        pin.left=left
        pin.startX=(title.left+title.width/2-board.left)*scale
        pin.startY=(title.top-5-board.top)*scale
        pin.gap=Math.max(.88,3.5*scale)
        continue
      }
      const rect=pin.label.getBoundingClientRect()
      const x=((left?rect.right:rect.left)-board.left)*scale
      const y=(rect.top+rect.height/2-board.top)*scale
      pin.stem='M'+x+' '+y+' H'+(x+(left?4:-4))
      pin.path.setAttribute('d',pin.stem+' L'+pin.dot.getAttribute('cx')+' '+pin.dot.getAttribute('cy'))
    }
    connect(junction.dot.getAttribute('cx'),junction.dot.getAttribute('cy'))
    diagram.classList.add('positioned')
  }
  place()
  new ResizeObserver(place).observe(diagram)
  document.fonts.ready.then(place)
  return (name,x,y,span)=>{
    const pin=name==='backend'?junction:pins.get(name)
    if(!pin)return
    const u=x.toFixed(2), v=y.toFixed(2)
    if(span)legSpan=span
    if(!span && pin.u===u && pin.v===v)return
    pin.u=u;pin.v=v
    if(pin===junction)connect(u,v)
    else pin.path.setAttribute('d',pin.stem+' L'+u+' '+v)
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
