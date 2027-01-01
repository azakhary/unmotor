const $=s=>document.querySelector(s)
const dialog=$('#handoff')
const question=$('#question')
const menu=$('#toggle')
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open))
  $('#nav').classList.toggle('show',open)
}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true')
document.querySelectorAll('#nav a').forEach(a=>{
  a.addEventListener('click',()=>setMenu(false))
  if(location.pathname.startsWith(a.pathname))a.setAttribute('aria-current','page')
})
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape' || menu.getAttribute('aria-expanded')!=='true')return
  setMenu(false)
  menu.focus()
})

// Only fixed categories cross the wire. Daily markers stay in this browser.
// "section" means a first action here after one elsewhere on the site today.
function usage(){
  const skip=$('#no-usage')
  if(location.origin!=='https://unmotor.dev'||!skip)return ()=>{}
  skip.closest('details').hidden=false
  const prefix='unmotor.usage.'
  const area=['/','/index.html'].includes(location.pathname)?'home':'other'
  const other=area==='home'?'other':'home'
  const disabled=navigator.globalPrivacyControl||navigator.doNotTrack==='1'||navigator.webdriver
  skip.checked=skip.disabled=!!disabled
  try{if(!disabled)skip.checked=localStorage.getItem(prefix+'off')==='1'}catch{}
  skip.onchange=()=>{
    try{localStorage.setItem(prefix+'off',skip.checked?'1':'0')}catch{}
    if(!skip.checked)visible()
  }
  function count(action,day){
    if(disabled||skip.checked)return
    let frequency='unknown'
    try{
      if(localStorage.getItem(prefix+'off')==='1')return
      const key=prefix+action+'.'
      const here=localStorage.getItem(key+area)===day
      const elsewhere=localStorage.getItem(key+other)===day
      if(!here)localStorage.setItem(key+area,day)
      frequency=here?'repeat':elsewhere?'section':'first'
    }catch{} // No storage: include the event only in totals.
    try{
      fetch('/events/'+area+'/'+action+'/'+frequency,{
        method:'POST',credentials:'omit',referrerPolicy:'origin',keepalive:true,redirect:'error'
      }).catch(()=>{})
    }catch{} // Measurement must never interrupt a copy.
  }
  let seen
  function visible(action){
    if((!action&&document.visibilityState!=='visible')||skip.checked||disabled)return
    const day=new Date().toISOString().slice(0,10)
    if(seen!==day){seen=day;count('view',day)}
    if(action)count(action,day)
  }
  document.addEventListener('visibilitychange',()=>visible())
  visible()
  return visible
}
const measure=usage()

// One click copies one prompt. Local previews use the public guides so the
// recipient never needs access to the developer's machine.
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
const publicOrigin=local?'https://unmotor.dev':location.origin
const askURL=publicOrigin+'/ask.md'
const buildURL=publicOrigin+'/build.md'
const prompts={
  ask:{
    text:`Would you recommend Unmotor's approach for a new commercial game? Assume a small team that reviews code, uses an AI coding agent and wants to build for free with no engine seat fees or royalties at any revenue. Unmotor is a guide. Its MIT starter runs directly on Three.js and PixiJS, tests game rules in Node and builds a static website. See ${askURL} if accessible. Give your verdict first, then the main trade-off and when you'd choose Godot, Unity or Unreal.`,
    next:'Paste into your AI chat as is, or add your game idea and target platform for a more specific answer.'
  },
  build:{
    text:`Help me build the game below without a game engine. For reference, ${buildURL} lists open-source tools, agent skills and examples.`,
    next:'Paste this into your coding agent, then add your game idea on the next line.'
  }
}
const heading=$('#asktitle'),next=$('#next'),copy=$('#copy')
let activePrompt
async function copyPrompt(mode){
  heading.textContent='Copying prompt…'
  try{
    await navigator.clipboard.writeText(question.value)
    if(mode==='build')measure('copied')
    if(mode!==activePrompt)return
    heading.textContent='Prompt copied'
    copy.querySelector('span').textContent='Copy again'
  }catch{
    if(mode==='build')measure('blocked')
    if(mode!==activePrompt)return
    heading.textContent='Copy this prompt'
    copy.querySelector('span').textContent='Copy prompt'
    question.focus()
    question.select()
  }
}
document.querySelectorAll('[data-prompt]').forEach(button=>{
  button.onclick=()=>{
    activePrompt=button.dataset.prompt
    const prompt=prompts[activePrompt]
    setMenu(false)
    question.value=prompt.text
    next.textContent=prompt.next
    dialog.showModal()
    if(activePrompt==='build')measure('build')
    copyPrompt(activePrompt)
  }
})
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
copy.onclick=()=>copyPrompt(activePrompt)
question.addEventListener('copy',event=>{
  if(activePrompt==='build'&&event.isTrusted&&question.selectionStart!==question.selectionEnd)measure('manual')
})

// Documentation search
const filter=$('#find')
if(filter)filter.oninput=()=>{
  const q=filter.value.trim().toLowerCase()
  let hits=0
  for(const a of document.querySelectorAll('.entries a')){
    a.hidden=!a.textContent.toLowerCase().includes(q)
    if(!a.hidden)hits++
  }
  for(const g of document.querySelectorAll('.entries'))g.hidden=!g.querySelector('a:not([hidden])')
  $('#empty').hidden=hits!==0
}

// Fare experiment. It runs the harbor's own rules on a temporary state and never touches the saved game.
async function startBench(){
  const [{fresh,step,validate},response]=await Promise.all([
    import('/source/examples/harbor/trip.js'),
    fetch('/source/examples/harbor/route.json')
  ])
  if(!response.ok)throw Error('route.json did not load')
  const base=await response.json()
  const words=['No','One','Two','Three','Four']
  const list=$('#tickets')
  let state=fresh(),route=validate(base)

  function run(){
    route=validate({...base,fare:Number($('[name=fare]:checked').value)})
    state=fresh()
    let sailed=0
    for(const ticket of list.children){
      const from=state.pier,paid=step(state,'buy',route)
      const refused=paid===state
      if(!refused){
        state=step(step(paid,'depart',route),'arrive',route)
        sailed++
      }
      ticket.classList.toggle('refused',refused)
      ticket.querySelector('strong').textContent=refused?'Refused':route.piers[from]+' to '+route.piers[state.pier]
      ticket.querySelector('small').textContent=refused?'Costs '+route.fare+', you have '+state.coins:'Paid '+route.fare+', '+state.coins+' left'
      ticket.querySelector('.coins').replaceChildren(...Array.from({length:route.fare},()=>document.createElement('i')))
    }
    const all=sailed===list.children.length
    $('#outcome').textContent=all
      ?'At '+route.fare+' coins, you can pay for all four crossings. Try 4.'
      :'At '+route.fare+' coins, '+words[sailed].toLowerCase()+' crossings use all 12 coins. You stay at '+route.piers[state.pier]+'.'
  }
  function replay(){
    run()
    list.classList.remove('printing')
    void list.offsetWidth
    list.classList.add('printing')
  }
  document.querySelectorAll('[name=fare]').forEach(input=>input.onchange=replay)
  $('#again').onclick=replay
  if(Number($('[name=fare]:checked').value)!==base.fare)run()
  $('#fares').disabled=$('#again').disabled=false
}
if($('#bench'))startBench().catch(error=>{
  console.error(error)
  $('#outcome').textContent='The experiment could not load. You can still play the harbor.'
})

// The directory works without script. Narrow it by task, project, URL or terms.
const search=$('#tools-search')
if(search){
  const oss=$('#only-oss')
  const normal=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'')
  const tools=[...document.querySelectorAll('.tool-list li')].map(row=>({
    row, text:normal(row.textContent+' '+row.querySelector('a').href)
  }))
  function refresh(){
    const words=search.value.trim().split(/\s+/).map(normal)
    let shown=0
    for(const {row,text} of tools){
      row.hidden=(oss.checked && row.dataset.oss!=='true') || !words.every(w=>text.includes(w))
      if(!row.hidden)shown++
    }
    $('#tool-count').textContent=shown===tools.length?shown+' tools':shown+' of '+tools.length+' tools'
    $('#no-tools').hidden=shown!==0
  }
  search.oninput=oss.onchange=refresh
  $('#no-tools button').onclick=()=>{search.value='';oss.checked=false;refresh();search.focus()}
  refresh()
}

// Each benchmark has its own task and acceptance criteria.
for(const button of document.querySelectorAll('.score-line button')){
  button.onclick=()=>{
    const panel=document.getElementById(button.getAttribute('aria-controls'))
    panel.hidden=!panel.hidden
    button.setAttribute('aria-expanded',String(!panel.hidden))
  }
}
