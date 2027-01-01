import {renderBenchmarks} from './benchmarks.mjs'
import {renderDirectory} from './directory.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import MarkdownIt from 'markdown-it'
import {topics,shelves,cases} from './topics.mjs'
import {fresh,step} from '../examples/harbor/trip.js'
const root='..',dist='dist-next'
const origin=process.env.SITE_ORIGIN?.replace(/\/$/,'') || ''
if(origin && (!/^https?:\/\//.test(origin)||new URL(origin).origin!==origin)){
  throw Error('SITE_ORIGIN must be an HTTP(S) origin without a path')
}
const read=f=>fs.readFileSync(f,'utf8')
const save=(f,data)=>{const target=path.join(dist,f); fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data)}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const md=new MarkdownIt()
const icon=n=>read('node_modules/lucide-static/icons/'+n+'.svg').replace('<svg','<svg aria-hidden="true"')
const arrow=icon('arrow-right')
const slug=f=>({'README.md':'overview','docs/index.md':'index','examples/harbor/README.md':'harbor','evidence/README.md':'evidence'}[f]||path.basename(f,'.md').toLowerCase())
const url=id=>id==='index'?'/docs/':'/docs/'+id+'/'
// Select public source explicitly. Never walk a parent workspace or include generated output.
const docs={}, meta={}
const files=fs.globSync([
  'README.md','CONTRIBUTING.md','AGENTS.md','LICENSE','NOTICE.txt','llms.txt','.gitignore',
  'Dockerfile','Caddyfile','.dockerignore','railway.json',
  '.github/pull_request_template.md','.github/workflows/*.yml','package.json','package-lock.json',
  'docs/**/*.md','evidence/*.{txt,md}','examples/harbor/*.{md,js,json,html}','tools/*.{mjs,js}',
  'website/{.gitignore,README.md,package.json,package-lock.json,selected-tools.txt}',
  'website/*.mjs','website/assets/**/*.{js,css,svg,webp,md}'
],{cwd:root}).filter(f=>fs.lstatSync(path.join(root,f)).isFile()).sort()
fs.rmSync(dist,{recursive:true,force:true})
fs.cpSync('assets',dist+'/assets',{recursive:true})
for(const [name,src] of Object.entries({body:'-variable/plus-jakarta-sans',display:'/anton'})){
  const base='node_modules/@fontsource'+src
  const font=fs.readdirSync(base+'/files').find(v=>/-latin-(wght|400)-normal.woff2$/.test(v))
  fs.copyFileSync(base+'/files/'+font,dist+'/assets/'+name+'.woff2')
  for(const lic of ['LICENSE','OFL.txt'])if(fs.existsSync(base+'/'+lic))fs.copyFileSync(base+'/'+lic,dist+'/assets/'+name+'-license.txt')
}
for(const file of ['three.core.js','three.module.js'])fs.copyFileSync(root+'/node_modules/three/build/'+file,dist+'/assets/'+file)
fs.copyFileSync(root+'/node_modules/three/LICENSE',dist+'/assets/three-license.txt')
fs.copyFileSync('node_modules/lucide-static/LICENSE',dist+'/assets/lucide-license.txt')
for(const f of files.filter(f=>f.endsWith('.md')&&!f.startsWith('.github/')&&!f.startsWith('website/'))){
  const id=slug(f)
  if(docs[id])throw Error('Duplicate slug '+id)
  docs[id]=read(root+'/'+f)
  meta[id]={f,title:docs[id].split('\n')[0].slice(2)}
}
for(const file of ['LICENSE','NOTICE.txt'])fs.copyFileSync(root+'/'+file,dist+'/'+file)
fs.copyFileSync(root+'/node_modules/pixi.js/LICENSE',dist+'/assets/pixi-license.txt')
execFileSync('zip',['-q',path.resolve(dist,'unmotor.zip'),...files],{cwd:root})
for(const f of files)if(!f.startsWith('website/'))save('source/'+f,fs.readFileSync(root+'/'+f))
const clean=(text,f,html=false)=>text.replace(/\]\((?!http|#)([^)]+)\)/g,(_,ref)=>{
  const file=path.normalize(path.join(path.dirname(f),ref))
  return ']('+(html?'':origin)+(file.endsWith('.md')?html?url(slug(file)):'/source/'+file:'/source/'+file)+')'
})
const download='[Download the source ZIP]('+origin+'/unmotor.zip) · [Play the harbor]('+origin+'/play/)'
const rawDoc=id=>clean(docs[id],meta[id].f).replace('Download the source and extract it.', '[Download the source ZIP]('+origin+'/unmotor.zip) and extract it.')
const primary=['overview','choose','first-game','evidence','agent-trial']
const pack=ids=>[...new Set(ids)].map(rawDoc).join('\n\n---\n\n')
save('llms-full.txt',pack([...primary,...Object.keys(docs)]))
save('llms.txt',clean(read(root+'/llms.txt'),'llms.txt')+'\n[Full guide]('+origin+'/llms-full.txt)\n')
const groups=read(root+'/llms.txt').split('\n## ').slice(1).map(s=>[s.split('\n')[0],[...s.matchAll(/\]\(([^)]+)\)/g)].map(m=>slug(m[1]))])

const logo='<a class="brand" href="/" aria-label="Unmotor home">Unmotor</a>'
const buildGame='<a class="btn primary" href="/docs/quickstart/">Build your next game with the stack '+arrow+'</a>'
const ask='<button type="button" class="btn ask" data-ask>Ask your LLM</button>'
function page(route,title,body,ids,question){
  const brief='/ask/'+(route.slice(1,-1).replaceAll('/','-')||'start')+'.md'
  const tabTitle=route==='/'?'Unmotor · The game dev stack for the engineless era':title+' · Unmotor'
  save(brief,'# '+title+'\n\n'+download+(route==='/'||route==='/mech/'||route==='/stack/runtime/'?' · [Study the homepage mech]('+origin+'/assets/mech/README.md) · [Download the standalone mech]('+origin+'/mech.zip)':'')+'\n\n[Browse the complete guide]('+origin+'/llms.txt) · [All chapters in one file]('+origin+'/llms-full.txt)\n\n'+pack([...ids,...primary]))
  save(route+'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(tabTitle)}</title><link rel="icon" href="/assets/logo.svg"><meta name="theme-color" content="#f6f5f0"><link rel="preload" as="font" href="/assets/body.woff2" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/style.css"><link rel="alternate" type="text/markdown" href="${brief}">${route==='/'?'<script type="importmap">{"imports":{"three":"/assets/three.module.js"}}</script><script type="module" src="/assets/viewer.js"></script>':''}<script defer src="/assets/site.js"></script></head>
<body data-brief="${brief}"><a class="skip" href="#main">Skip to content</a><header><div class="wrap bar">${logo}<nav id="nav" aria-label="Main"><a href="/stack/">The stack</a><a href="/benchmarks/">Models</a><a href="/games/">Games</a><a href="/compare/">Why engineless?</a><a href="/docs/">Docs</a></nav>${ask}<button type="button" aria-label="Menu" id="toggle" aria-controls="nav" aria-expanded="false">${icon('menu')}</button></div></header>
<main id="main" tabindex="-1">${body}</main>
<footer><div class="wrap"><div class="bottom">${logo}<a href="https://github.com/azakhary/unmotor">GitHub</a><a href="/stack/">All tools</a><a href="/docs/">Documentation</a><a href="/play/">Play the harbor</a><a href="/llms.txt">llms.txt</a><a href="/unmotor.zip" download>Download the source</a></div><p><a href="/source/LICENSE">MIT license</a> · <a href="/NOTICE.txt">Notices</a> · The mech uses original AI-assisted artwork. Rivetland and Everybody Through images are development captures.</p></div></footer>
<dialog id="handoff" aria-labelledby="asktitle"><section><button type="button" id="close" aria-label="Close">${icon('x')}</button><h2 id="asktitle">Ask your LLM</h2>
<label for="question">Edit the prompt if you like, then copy it into your chat.</label>
<textarea rows="7" id="question" aria-label="Prompt with guide link" spellcheck="false">${esc(question)}</textarea>
<label id="local" hidden><input type="checkbox" id="include" checked>Include the guide text for chats that can’t open local links</label>
<button type="button" id="copy" class="btn">${icon('copy')}Copy prompt</button>
<p id="notice" role="status"></p><textarea hidden readonly id="manual" aria-label="Prompt to copy"></textarea>
</section></dialog>
</body></html>`)
}
function linkList(ids){
  return '<div class="links">'+ids.map(id=>'<a href="'+url(id)+'">'+esc(meta[id].title)+arrow+'</a>').join('')+'</div>'
}

// Front page
// Keep the trial's baseline reproducible when the reader edits the downloaded route.
const route={...JSON.parse(read(root+'/examples/harbor/route.json')),fare:3}
// The first paint shows the default fare. site.js replays it in the browser with the same trip.js.
function tickets(){
  let s=fresh(),html=''
  for(let n=1;n<=4;n++){
    const from=s.pier,paid=step(s,'buy',route)
    if(paid===s)throw Error('The default fare should allow four trips')
    s=step(step(paid,'depart',route),'arrive',route)
    html+=`<li class="ticket"><span class="number" aria-hidden="true">${n}</span><strong>${esc(route.piers[from])} to ${esc(route.piers[s.pier])}</strong><span class="coins" aria-hidden="true">${'<i></i>'.repeat(route.fare)}</span><small>Paid ${route.fare}, ${s.coins} left</small></li>`
  }
  return html
}
const byId=Object.fromEntries(topics.map(t=>[t[0],t]))
if(shelves.flatMap(s=>s[1]).sort().join()!==Object.keys(byId).sort().join())throw Error('Every topic needs one shelf')
const folder=shelves.map(([name,ids])=>`<div class="shelf"><h3>${name}</h3><ul>${ids.map(id=>`<li><a href="/stack/${id}/"><b>${esc(byId[id][2])}</b><span>${esc(byId[id][3])}</span></a></li>`).join('')}</ul></div>`).join('')
const otherGames=cases.slice(1).map(([id,name,type,text])=>`<a class="game" href="/docs/${id}/"><h3>${name}</h3><p>${type}. ${text}</p>${arrow}</a>`).join('')
const baseQuestion='I want to make a game with a coding agent. Should I use Unmotor over Unity or Unreal? Explain the tradeoffs and give me a first playable step.'
const demoQuestion='Download the source archive into a new working directory and run the harbor tests unchanged. In examples/harbor/route.json, change fare from 3 to 4 and crossingMs from 3600 to 2000. Starting with 12 coins, show me three successful crossings and a refused fourth purchase. Run the tests again. Report your environment and anything you could not check. Then ask me about my own game and suggest the first rule we should make testable.'
const homeQuestion='How can I build my game without Unity or Unreal? Ask about my game and target devices first. Then show how to connect free, open-source tools, flag any costs and propose a first playable test.'
const artboard=`<figure class="model" id="model" aria-label="Interactive mech assembly">
<div class="diagram">
<img id="poster" src="/assets/mech/poster.webp" alt="An ivory and red mech with a wireframe forearm and leg" width="1300" height="1300">
<canvas id="mech" aria-label="Animated 3D mech. Use the Assemble slider to separate and reconnect its parts."></canvas>
<svg class="leaders" viewBox="0 0 100 100" aria-hidden="true">
  <g class="blender"><path d="M34 10 H38 L44 17"/><circle cx="44" cy="17" r=".37"/></g>
  <g class="three"><path d="M90 29 H86 L79 36"/><circle cx="79" cy="36" r=".37"/></g>
  <g class="fx"><path d="M22 76 H26 L32 69"/><circle cx="32" cy="69" r=".37"/></g>
</svg>
<a class="pin blender" href="/stack/worlds/" aria-label="Blender, world and model guide">Blender</a>
<a class="pin three" href="/stack/runtime/" aria-label="Three.js, game runtime guide">Three.js</a>
<a class="pin fx" href="/stack/effects/" aria-label="NixieFX, visual effects guide">NixieFX</a>
</div>
<figcaption class="control" hidden><button type="button" id="motion" aria-label="Pause animation" title="Pause animation">${icon('pause')}${icon('play')}</button>
<label for="assembly">Assemble</label>
<input type="range" id="assembly" min="0" max="1000" step="1" value="700" aria-valuetext="70% assembled">
</figcaption></figure>`
// Bundle the same rig, slider and materials for a local, dependency-free handoff.
const standalone=artboard.replace(/<svg class="leaders"[\s\S]*?<\/a>\n<\/div>/,'</div>').replace('src="/assets/', 'src="./assets/')
save('index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Assemble the mech</title>
<link rel="stylesheet" href="./assets/style.css">
<style>.model{min-height:100svh;padding:0 0 56px}.diagram{margin:0;width:min(100vw,calc(100svh - 60px))}.control{right:auto;bottom:12px}</style>
<script type="importmap">{"imports":{"three":"./assets/three.module.js"}}</script>
<script type="module" src="./assets/viewer.js"></script></head><body>${standalone}</body></html>`)
execFileSync('zip',['-qr','mech.zip','index.html','LICENSE','NOTICE.txt',...['mech','viewer.js','style.css','three.module.js','three.core.js','three-license.txt','lucide-license.txt','body.woff2','body-license.txt','display.woff2','display-license.txt'].map(f=>'assets/'+f)],{cwd:dist})
const mechNotes=read('assets/mech/README.md').replace(/\]\(([^)]+)\)/g,(_,link)=>']('+path.posix.resolve('/assets/mech',link)+')')
page('/mech/','How the homepage mech works',`<div class="wrap reading"><aside><a class="back" href="/">Home</a><h2>Mech assembly</h2><a href="/stack/runtime/">Three.js</a><a href="/stack/worlds/">Worlds and models</a></aside>
<article><div class="meta"><a class="back" href="/">See it in motion</a><a href="/assets/mech/README.md">View as Markdown</a></div>
${md.render(mechNotes)}<div class="actions"><a class="btn" href="/mech.zip" download>Download the mech ${arrow}</a>${ask}</div></article></div>`,['client','geometry'],'Download mech.zip from the guide, extract it into a fresh folder and serve it locally. Show me where to change the forearm timing. Keep the manual slider reversible and check the result from both directions.')
page('/','Unmotor',`<section class="hero"><div class="pitch">
<h1>The engineless<br>era.</h1>
<p class="claim">Build games without Unity or Unreal.</p>
<p>Give your AI agent this guide. It shows how to connect free, open-source tools into a game you own, with no engine fees or royalties.</p>
<div class="actions">${buildGame}<a class="text" href="/stack/">Browse all tools</a></div>
</div>${artboard}</section>
<section class="wrap directory" id="stack"><div class="section-head"><h2>The stack</h2><a class="text" href="/stack/">Browse all tools ${arrow}</a></div>
<p>Start with Three.js for the world and PixiJS for the interface. Add a tool when your game needs it. <a href="/stack/#contribute">Suggest a tool</a>.</p>
<div class="sheet">${folder}</div><div class="budget"><a class="text" href="/docs/free-path/">Build without paid services</a><span>AI subscriptions, hosting and some optional tools can cost extra.</span></div></section>
<section class="agent-intro"><div class="wrap"><h2>Teach your agent<br>how the parts fit.</h2><div><p>Try asking your agent to change when the mech’s forearm locks into place. It can trace the slider from the page to the Three.js rig, edit the timing and check that every joint still lines up.</p>
<div class="actions">${ask}<a class="text" href="/benchmarks/">Recommended models</a><a class="text" href="/docs/agent-brief/">Read the agent brief</a><a class="text" href="/mech/">Study the mech code</a></div></div></div></section>
<section class="wrap work"><div class="section-head"><h2>Built with the stack</h2><a href="/games/" class="text">Game studies ${arrow}</a></div>
<a class="featured" href="/docs/rivetland/"><img loading="lazy" src="/assets/rivetland-canal.webp" alt="Rivetland development capture of Goon City at night" width="1600" height="900"><div><h3>Rivetland</h3><p>A browser MMORPG with a Three.js world, a PixiJS interface and a SpacetimeDB server. See how the client and server agree on what happens when a player disconnects.</p><span class="text">Read the study ${arrow}</span></div></a>
<div class="others">${otherGames}</div></section>
<section class="wrap verdict"><h2>Leaving Unity or Unreal?</h2><div><p>Find the tools that replace your current workflow. Try one level in the browser before moving the rest of your game.</p>
<div class="actions"><a class="btn" href="/docs/migrate/">Migration guide ${arrow}</a><a class="text" href="/compare/">Compare approaches</a></div></div></section>`,['overview','agent-brief','benchmarks','free-path','client','geometry','interface','skill-map','first-game'],homeQuestion)
// Crop a detail from one of the site pictures into a 4:3 frame.
function detail([file,zoom,x,y,caption]){
  const ratio=file.startsWith('mech/') ? 1 : file==='everybody' ? 1080/2340 : file.startsWith('rivetland') ? 16/9 : 4/3
  const tall=zoom*(4/3)/ratio
  const at=(f,z)=>(100*Math.min(1,Math.max(0,(f*z-.5)/(z-1)))).toFixed(1)+'%'
  return `<figure class="detail"><div role="img" aria-label="${esc(caption)}" style="background-image:url(/assets/${file}.webp);background-size:${Math.round(zoom*100)}% auto;background-position:${at(x,zoom)} ${at(y,tall)}"></div><figcaption aria-hidden="true">${esc(caption)}</figcaption></figure>`
}
page('/benchmarks/',meta.benchmarks.title,
  renderBenchmarks({markdown:clean(docs.benchmarks,meta.benchmarks.f,true),md,icon,buildGame}),
  ['benchmarks','measurement'],
  'Which LLMs and image models does the stack recommend for my game? Explain which benchmark would help me choose. Treat N/A as untested and avoid inferring a winner from the order.')
const directory=renderDirectory({
  markdown:docs.tools,selection:read('selected-tools.txt'),md,icon,buildGame,
  links:refs=>clean(refs,'docs/tools.md',true)
})
page('/stack/','The stack directory',directory,['tools','benchmarks','free-path','contributing','measurement'],
  'Ask about the game I want to build. Pick the smallest set of open-source tools from this directory that will work for it. Link each project and explain what connects them. Separate tested examples from ideas to try, and flag any additional costs.')
topics.forEach(([id,picture,name,sub,q,answer,example,ids],n)=>{
  const before=topics[(n+topics.length-1)%topics.length],after=topics[(n+1)%topics.length]
  page('/stack/'+id+'/',name,`<section class="topic"><div><a class="back" href="/stack/">The stack</a><h1>${q}</h1><p>${answer}</p><p class="tools"><span>We use</span> ${esc(sub)}</p></div>${detail(picture)}</section><section class="wrap reader"><div><h2>In practice</h2><p>${example}</p><div class="actions">${buildGame}${ask}</div></div><div><h2>Go deeper</h2>${linkList(ids)}</div></section><nav class="wrap turn" aria-label="Other topics"><a href="/stack/${before[0]}/"><small>Previous</small>${esc(before[2])}</a><a href="/stack/${after[0]}/"><small>Next</small>${esc(after[2])}</a></nav>`,ids,q+' I’m making a game with an agent. Explain the recommended tools, how they fit together and a small test I can try.')
})
const [rivetland]=cases
page('/games/','Game studies',`<section class="wrap listpage"><h1>Games built this way</h1><p class="lead">One shared world and two mobile games. Open a study to see what runs where, and which checks we ran.</p></section>
<section class="harder day"><figure><img src="/assets/rivetland-day.webp" width="1600" height="900" alt="The same Goon City canal by day, with brick warehouses, a harbor crane and a moored passenger boat."><figcaption>Goon City in Rivetland. Development capture.</figcaption></figure><div><h2>${rivetland[1]}</h2><p>${rivetland[2]}. ${rivetland[3]}</p><a class="text" href="/docs/rivetland/">Read the study</a><a class="text" href="${rivetland[4]}">Open Rivetland</a></div></section>
<section class="wrap others" aria-label="Mobile games">${otherGames}</section>
<section class="wrap elsewhere"><p>Play them: ${cases.slice(1).map(c=>`<a href="${c[4]}">${c[1]} on Google Play</a>`).join(' and ')}.</p><p><a href="/docs/evidence/">Review the test results</a></p><div class="actions">${buildGame}</div></section>`,cases.map(c=>c[0]),'Which of these three games is closest to the one I want to build, and which parts of its stack should I borrow?')
page('/compare/','Why engineless?',`<section class="wrap listpage"><h1>Why engineless?</h1><p class="lead">For a new browser game with an AI coding agent, we’d choose this stack. Your rules run in a test, your scene runs in the browser, and both live in your repo.</p></section>
<section class="sides"><div><h2>Start engineless</h2><ul><li>You are starting a new browser or mobile game.</li><li>A coding agent will make many of the edits.</li><li>Someone on the team can review code.</li><li>You want to share a playable build by link.</li></ul></div><div><h2>Keep the engine</h2><ul><li>You have a console delivery to make.</li><li>The game depends on a specific high-end rendering pipeline.</li><li>The project is close to release.</li><li>Your team and content already live in its editor.</li></ul></div></section>
<section class="wrap reader"><div><h2>What changes?</h2><p>Give two agents different copies of a project. One can tune the movement rules while the other builds a level. Both can run tests and share a playable build without sharing an editor session. The core libraries have no engine seat fees or game royalties.</p><p>You still own integration and upgrades. Hosting, art, AI and some optional tools have their own costs.</p><div class="actions">${buildGame}<a class="text" href="/play/">Play the harbor</a></div></div><div><h2>Check the case</h2>${linkList(['choose','engineless','agent-trial','economics','adoption','measurement','migrate','evidence'])}</div></section>`,['choose','economics','measurement'],baseQuestion)
page('/play/','Harbor lab',`<section class="lab"><div class="wrap"><div class="labtitle"><h1>Harbor lab</h1><p>Buy a ticket and depart. Switch boats halfway across, or try Beat the tide.</p></div><iframe src="/sample/index.html" title="Playable harbor, buy a ticket and depart"></iframe><p class="labnote">This is the real sample, drawn by Three.js and PixiJS. It keeps its own save. <a download href="/unmotor.zip">Download the project</a> to change the rules, or <a href="/docs/harbor/">read the code guide</a>.</p></div></section><section class="wrap bench" id="bench"><div class="ask-fare"><h2>You have 12 coins. Can you sail four times?</h2>
<fieldset id="fares" disabled><legend>Change the fare in <a href="/source/examples/harbor/route.json">route.json</a></legend><code aria-hidden="true">"fare":</code>${[3,4].map(n=>`<label><input type="radio" name="fare" value="${n}" autocomplete="off"${n===route.fare?' checked':''}><span>${n}<span class="sr"> coins</span></span></label>`).join('')}</fieldset></div>
<div class="run"><ol class="tickets" id="tickets">${tickets()}</ol><div class="result"><p id="outcome" role="status">At ${route.fare} coins, you can pay for all four crossings. Try 4.</p><button type="button" class="text" id="again" disabled>Run it again</button></div></div>
<p class="footnote">Each run starts with 12 coins and uses the sample’s own <a href="/source/examples/harbor/trip.js">trip.js</a>. This exercise leaves your saved game above untouched.</p></section>
<section class="handoff"><div class="wrap"><div><h2>Give your agent the same change.</h2><p>Ask your agent to raise the fare in <code>route.json</code> and check that <code>trip.js</code> refuses a fourth ticket. The test runs without opening a browser.</p><p>In one recorded session, a fresh agent started from a single link and changed the fare and the crossing time. Three trips left 8, 4 and 0 coins. The fourth purchase was refused, and all ten sample tests passed again.</p>
<div class="actions"><button type="button" class="btn" data-ask>Get this task for your agent</button><a class="text" href="/docs/agent-trial/">Read the recorded run</a></div></div>
<figure class="diff"><figcaption>examples/harbor/route.json</figcaption><pre tabindex="0" aria-label="The recorded edit to route.json"><code> {
<del>-  "fare": 3,</del>
<del>-  "crossingMs": 3600,</del>
<ins>+  "fare": 4,</ins>
<ins>+  "crossingMs": 2000,</ins>
   "piers": ["Pine Bay", "Sunset Quay"]
 }</code></pre></figure></div></section>
`,['harbor','first-game','quickstart','agent-trial'],demoQuestion)
page('/docs/','Documentation',`<section class="wrap listpage"><h1>Documentation</h1><p class="lead">Find a guide or take the whole project, including the playable harbor.</p><div class="actions"><input type="search" id="find" placeholder="Find a guide" aria-label="Find a guide"><a class="btn" href="/unmotor.zip" download>${icon('download')}Download the source</a></div><div class="library">${groups.map(([name,ids])=>'<div class="entries"><h2>'+name+'</h2>'+linkList(ids)+'</div>').join('')}</div><p id="empty" role="status" hidden>No matching titles. Try “game” or “mobile”.</p></section>`,primary,baseQuestion)
for(const [name,ids] of groups)for(const id of ids){
  const {f,title}=meta[id]
  const text=md.render(clean(docs[id],f,true).replace('Download the source and extract it.', '[Download the source ZIP](/unmotor.zip) and extract it.')).replaceAll('<table>','<div class="table" tabindex="0"><table>').replaceAll('</table>','</table></div>')
  const capture=id==='rivetland'?'<figure class="capture"><img src="/assets/rivetland-day.webp" width="1600" height="900" alt="Goon City canal by day, with brick warehouses and a harbor crane."><figcaption>Goon City in a development build. The picture shows the location only.</figcaption></figure>':''
  const extra=id==='rivetland'?'<a class="text" href="https://rivetland.com/">Visit Rivetland</a>':['quickstart','first-game','harbor'].includes(id)?'<a class="text" href="/play/">Play the harbor</a>':''
  page(url(id),title,`<div class="wrap reading"><aside><a class="back" href="/docs/">All docs</a><h2>${name}</h2>${ids.map(key=>'<a '+(key===id?'aria-current="page"':'')+' href="'+url(key)+'">'+esc(meta[key].title)+'</a>').join('')}</aside><article><div class="meta"><a class="back" href="/docs/">${name}</a><a href="/source/${f}">View as Markdown</a></div>${capture}${text}<div class="actions">${ask}${extra}${['overview','choose','engineless','tools','evidence','agent-brief','free-path'].includes(id)?buildGame:''}</div></article></div>`,[id],id==='choose'?baseQuestion:'Explain “'+title+'” in the context of my game. What should I implement first, and how can I verify the result?')
}
fs.cpSync(root+'/examples/harbor/dist',dist+'/sample',{recursive:true})
if(fs.existsSync('dist'))fs.renameSync('dist','dist-old')
fs.renameSync(dist,'dist')
fs.rmSync('dist-old',{recursive:true,force:true})
console.log(Object.keys(docs).length+' documents, '+topics.length+' topic pages')
