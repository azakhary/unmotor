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

// Each page has its own Markdown brief, with links into the complete guide.
const guideURL=new URL(document.body.dataset.brief,location.href).href
const intro='Use this Unmotor guide to answer my question.\n'+guideURL
question.value=intro+'\n\n'+question.value
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
const include=$('#include'), notice=$('#notice'), manual=$('#manual'), copy=$('#copy')
$('#local').hidden=!local
let guide
function loadGuide(){
  return guide??=fetch(guideURL).then(r=>{
    if(!r.ok)throw Error()
    return r.text()
  }).catch(()=>{guide=undefined;return ''})
}
function resetCopy(){
  notice.textContent=''
  manual.hidden=true
}
question.oninput=include.onchange=resetCopy
document.querySelectorAll('[data-ask]').forEach(btn=>btn.onclick=()=>{
  setMenu(false)
  resetCopy()
  if(local && include.checked)loadGuide()
  dialog.showModal()
})
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
copy.onclick=async()=>{
  resetCopy()
  const text=question.value.trim()
  let prompt=text.includes(guideURL)?text:intro+'\n\n'+text
  if(local && include.checked){
    const content=await loadGuide()
    if(!content){
      notice.textContent='Couldn’t load the guide text. Try again or uncheck the box to copy just the prompt and link.'
      return
    }
    prompt+='\n\nThe guide is included below so you can read it without opening the local link.\n\n'+content
  }
  try{
    await navigator.clipboard.writeText(prompt)
    notice.textContent='Prompt copied. Paste it into your chat.'
  }catch{
    manual.value=prompt
    manual.hidden=false
    manual.focus()
    manual.select()
    notice.textContent='Clipboard access is blocked. Copy the selected prompt below.'
  }
}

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
