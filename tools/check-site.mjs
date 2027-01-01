import assert from 'node:assert/strict'
import {existsSync, globSync, readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import path from 'node:path'

const root='website/dist'
const read=file=>readFileSync(path.join(root,file),'utf8')
const pages=globSync('**/index.html',{cwd:root}).filter(f=>!f.startsWith('sample/')&&!f.startsWith('source/'))
assert(pages.includes('index.html') && pages.includes('stack/index.html'))
for(const page of pages){
  const html=read(page)
  const brief=html.match(/data-brief="([^"]+)"/)?.[1]
  assert(brief && read(brief).includes('/llms-full.txt'),page+' needs an agent guide')
  for(const action of ['ask','build']){
    assert.match(html,new RegExp('<button\\b[^>]*\\sdata-prompt="'+action+'"'),page+' needs a '+action+' prompt button')
  }
  // The harbor tutorial can remain in documentation lists, never as the build action.
  for(const [tag] of html.matchAll(/<a\b[^>]*\shref="\/docs\/quickstart\/?"[^>]*>/g)){
    assert.doesNotMatch(tag,/class="[^"]*\bbtn\b|data-prompt="build"/,page+' still routes a prompt to the harbor tutorial')
  }
  for(const [,link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
    const file=decodeURIComponent(link.split(/[?#]/)[0])
    assert(existsSync(path.join(root,file,file.endsWith('/')?'index.html':'')),page+' links to '+file)
  }
}
// Each mech label, including the health bar, opens its own project in a new tab.
const callouts=read('index.html').match(/<a\b[^>]*class="callout\b[^>]*>/g) ?? []
assert.equal(callouts.length,13,'Expected all homepage mech links')
const destinations=new Set()
for(const tag of callouts){
  const href=new URL(tag.match(/href="([^"]+)"/)?.[1])
  assert.equal(href.protocol,'https:',tag)
  assert.notEqual(href.hostname,'unmotor.dev',tag)
  assert.match(tag,/target="_blank"/)
  assert.match(tag,/rel="[^"]*\bnoopener\b/)
  assert(!destinations.has(href.href),'Duplicate mech destination: '+href.href)
  destinations.add(href.href)
}
// README readers and visitors should ask the same question, even without link access.
const question=read('source/README.md').match(/\*\*Ask your LLM\*\*\n+> (.+)/)?.[1]
assert(question?.includes('https://unmotor.dev/ask.md'),'README needs the public Ask prompt')
const siteQuestion=read('assets/site.js').match(/ask:\s*\{\s*text:`([^`]+)`/)?.[1]
assert.equal(siteQuestion?.replace('${askURL}','https://unmotor.dev/ask.md'),question,'Ask prompt differs from README')
for(const file of ['ask.md','build.md']){
  const links=Array.from(read(file).matchAll(/\]\(([^)]+)\)/g),m=>new URL(m[1],'https://example.org').pathname)
  assert(links.includes('/llms.txt'),file+' needs a link to the guide index')
  if(file==='ask.md'){
    for(const target of ['/source/LICENSE','/source/examples/harbor/trip.test.js','/source/evidence/agent-trial.md']){
      assert(links.includes(target) && existsSync(path.join(root,target)),'Missing Ask evidence: '+target)
    }
  }
  if(file==='build.md'){
    assert(links.includes('/source/docs/guides/skill-map.md'),'build.md needs a link to the skill map')
  }
}
for(const file of ['ask.md','build.md','llms.txt','llms-full.txt',...globSync('ask/*.md',{cwd:root})]){
  assert(!read(file).includes('__ORIGIN__'),file+' has an unresolved URL')
}
const manifest=execFileSync('unzip',['-Z1',path.join(root,'unmotor.zip')],{encoding:'utf8'}).trim().split('\n')
const skills=globSync('skills/*/SKILL.md')
assert(skills.length>0,'No skills found')
assert(read('llms.txt').includes('/source/skills/README.md'),'Agent index needs the skills README')
const map=read('docs/skill-map/index.html')
const brief=read('ask/stack-agents.md')
for(const file of skills){
  assert(map.includes('href="https://github.com/azakhary/unmotor/blob/main/'+file+'"'),'Missing from skill map: '+file)
  assert(brief.includes('/source/'+file+')'),'Missing from agent guide: '+file)
}
for(const file of ['skills/README.md','skills/COMMON-MISTAKES.md',...skills]){
  assert(manifest.includes(file),'Missing from download: '+file)
  assert.equal(read('source/'+file),readFileSync(file,'utf8'),'Skill source differs: '+file)
}
for(const file of ['LICENSE','NOTICE.txt','website/build.mjs','website/assets/mech/mech.js','examples/harbor/route.json','docs/tools.md']){
  assert(manifest.includes(file),'Missing from download: '+file)
}
assert(!manifest.some(f=>/(^|\/)(node_modules|dist|\.env|\.git)(\/|$)/.test(f)))
const standalone=execFileSync('unzip',['-Z1',path.join(root,'mech.zip')],{encoding:'utf8'}).trim().split('\n')
for(const file of ['pilot.js','canopy.webp','showcase.css','sparks.js','veils.js','heat-haze.js','nixie/vfx-editor.prj','nixie/effects/coupler-sparks.json','nixie/effects/coupler-bloom.json']){
  assert(manifest.includes('website/assets/mech/'+file),'Source ZIP missing '+file)
  assert(standalone.includes('assets/mech/'+file),'Mech ZIP missing '+file)
}
assert(standalone.includes('assets/mech/nixie-fx-license.txt'))
console.log('Checked '+pages.length+' pages, agent handoffs and '+manifest.length+' source files.')
