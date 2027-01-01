import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
const excluded = /(^|\/)(node_modules|dist|\.git)\//
const pages = readdirSync('.', { recursive:true }).filter(f=>!excluded.test(f) && (f.endsWith('.md') || f==='llms.txt'))
let count=0
const sources = new Set()
for (const page of pages) {
  const md = readFileSync(page,'utf8').replace(/```[^]*?```/g,'')
  for (const [,ref] of md.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^https?:/.test(ref)) { sources.add(ref); continue }
    if (!existsSync(resolve(dirname(page),ref.split('#')[0]))) {
      console.error(page,ref)
      process.exitCode=1
    }
    count++
  }
}
console.log(pages.length+' documents including llms.txt, '+count+' local references, '+sources.size+' distinct web URLs (external availability not tested)')

const tools = new Set()
for (const line of readFileSync('docs/tools.md','utf8').split('\n').filter(l=>l.startsWith('| ')).slice(2)) {
  const cells=line.slice(1,-1).split('|').map(s=>s.trim())
  const name=cells[0].match(/^\[([^\]]+)\]\(https:\/\/[^\s)]+\)$/)?.[1]?.toLowerCase()
  if(!line.endsWith('|') || cells.length!==4 || !name || cells.some(c=>!c) || tools.has(name)){
    console.error('Invalid or duplicate directory entry',line)
    process.exitCode=1
  }
  tools.add(name)
}
if(!tools.size)throw Error('The tool directory is empty')
console.log(tools.size+' directory entries')
