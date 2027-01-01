import fs from 'node:fs'
const groups=[
 ['Unmotor',['docs/build.md','skills/README.md','docs/decisions/choose.md','docs/tools.md','docs/benchmarks.md','docs/decisions/engineless.md','docs/decisions/agent-brief.md','README.md']],
 ['Harbor example',['examples/harbor/README.md','docs/quickstart.md']],
 ['Real games',['docs/games/rivetland.md','docs/games/everybody-through.md','docs/games/repopulation.md','evidence/README.md','evidence/agent-trial.md']],
 ['Guides',fs.readdirSync('docs/guides').filter(f=>f.endsWith('.md')).map(f=>'docs/guides/'+f)],
 ['Recipes',fs.readdirSync('docs/recipes').filter(f=>f.endsWith('.md')).map(f=>'docs/recipes/'+f)],
 ['Comparisons and evidence',['docs/decisions/economics.md','docs/decisions/adoption.md','docs/decisions/measurement.md','CONTRIBUTING.md','AGENTS.md']]
]
function index(prefix){
  return groups.map(([name,files])=>'## '+name+'\n\n'+files.map(file=>{
    const title=fs.readFileSync(file,'utf8').split('\n')[0].slice(2)
    return '- ['+title+']('+prefix+file+')'
  }).join('\n')).join('\n\n')+'\n'
}
fs.writeFileSync('docs/index.md','# Documentation\n\nChoose a guide for your game or explore a working example.\n\n'+index('../'))
fs.writeFileSync('llms.txt','# Unmotor\n\n> Unmotor is a catalog of open-source tools, agent skills and examples for building games without Unity or Unreal. The guides cover individual tasks, tool comparisons and case studies. Some entries describe optional services.\n\n'+index(''))
