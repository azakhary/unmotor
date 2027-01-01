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
  for(const [,link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
    const file=decodeURIComponent(link.split(/[?#]/)[0])
    assert(existsSync(path.join(root,file,file.endsWith('/')?'index.html':'')),page+' links to '+file)
  }
}
for(const file of ['llms.txt','llms-full.txt',...globSync('ask/*.md',{cwd:root})]){
  assert(!read(file).includes('__ORIGIN__'),file+' has an unresolved URL')
}
const manifest=execFileSync('unzip',['-Z1',path.join(root,'unmotor.zip')],{encoding:'utf8'}).trim().split('\n')
for(const file of ['LICENSE','NOTICE.txt','website/build.mjs','website/assets/mech/mech.js','examples/harbor/route.json','docs/tools.md']){
  assert(manifest.includes(file),'Missing from download: '+file)
}
assert(!manifest.some(f=>/(^|\/)(node_modules|dist|\.env|\.git)(\/|$)/.test(f)))
console.log('Checked '+pages.length+' pages, agent handoffs and '+manifest.length+' source files.')
