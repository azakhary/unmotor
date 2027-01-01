import fs from 'node:fs'
const groups=[
 ['Start here',['README.md','docs/quickstart.md','docs/tools.md','docs/benchmarks.md','docs/decisions/choose.md','docs/decisions/engineless.md','docs/decisions/agent-brief.md','examples/harbor/README.md']],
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
fs.writeFileSync('docs/index.md','# Documentation\n\nChoose a job below. For your first edit, start with the harbor. For a technology decision, start with the comparison and the project closest to yours.\n\n'+index('../'))
fs.writeFileSync('llms.txt','# Unmotor\n\n> Build games without Unity or Unreal. This guide teaches a coding agent to connect open-source tools such as Blender, Three.js and PixiJS in a project the developer owns. Start with the agent brief and free path. Check optional costs separately. For a recommendation read the decision guide, then choose one relevant implementation. For a working project use the harbor quickstart. The example runs locally without API keys.\n\n'+index(''))
