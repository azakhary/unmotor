// Read both score tables and their task descriptions from the public guide.
export function renderBenchmarks({markdown,md,icon,buildGame}){
  const briefs=new Map([...markdown.matchAll(/^### (.+)\n\n([^]*?)(?=^##)/gm)].map(([,name,body])=>[name,md.render(body)]))
  const icons=['box','person-standing','scan-face','mountain','clapperboard','sparkles','image','paintbrush','shirt']
  let number=0
  function matrix(section,id,heading){
    const text=markdown.split(`## ${section}\n`)[1].split('\n## ')[0]
    const [titles,divider,...tasks]=text.split('\n').filter(l=>l.startsWith('|')).map(l=>l.slice(1,-1).split('|').map(cell=>cell.trim()))
    if(!divider || !tasks.length)throw Error(`Empty table for ${section}`)
    const rows=tasks.map(([task,...scores])=>{
      if(!briefs.has(task)||scores.length!==titles.length-1||scores.some(s=>!s))throw Error(`Check benchmark row: ${task}`)
      const panel='task-'+ ++number
      return `<tr class="score-line"><th scope="row"><button aria-expanded="false" aria-controls="${panel}">${icon(icons[number-1]||'box')}<span>${md.utils.escapeHtml(task)}</span></button></th>
        ${scores.map(s=>`<td${s==='N/A'?' class="pending"':''}>${md.renderInline(s)}</td>`).join('')}</tr>
        <tr class="score-detail" id="${panel}" hidden><td colspan="${titles.length}">${briefs.get(task)}</td></tr>`
    }).join('')
    return `<section id="${id}" aria-labelledby="${id}-title">
      <${heading} id="${id}-title">${section}</${heading}>
      <p>${md.renderInline(text.slice(0,text.indexOf('|')).trim())}</p>
      <table aria-labelledby="${id}-title" aria-describedby="score-key">
        <thead><tr>${titles.map(t=>`<th scope="col">${md.utils.escapeHtml(t)}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </section>`
  }
  return `<div class="wrap ratings">
    <div class="score-key" id="score-key"><strong>N/A · Testing pending</strong><span>Select a benchmark to see the task and review criteria.</span></div>
    ${matrix('Recommended LLMs','llms','h1')}
    ${matrix('Recommended image models','image-models','h2')}
    <section class="review-plan"><h2>How we’ll rate each model</h2>
      ${md.render(markdown.split('## How to record a result\n')[1])}
      <div class="actions">${buildGame}<a class="text" href="/source/docs/benchmarks.md">View as Markdown</a></div>
    </section>
  </div>`
}
