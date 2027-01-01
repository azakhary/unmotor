import fs from 'node:fs'
const groups=[
 ['Unmotor',['docs/build.md','docs/decisions/choose.md','docs/tools.md','docs/benchmarks.md','docs/decisions/engineless.md','docs/decisions/agent-brief.md','README.md']],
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
fs.writeFileSync('llms.txt','# Unmotor\n\n> Build games without Unity or Unreal. This guide teaches a coding agent to connect open-source tools such as Blender, Three.js and PixiJS in a project the developer owns. For a build request, start with the player’s game and follow the build guide. For a recommendation, use the comparison and the closest game study. The harbor is an optional example.\n\n'+index(''))
