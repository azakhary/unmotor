export function renderDirectory({markdown,selection,md,links,icon,buildGame}){
  const chosen = new Set(selection.trim().split(/\r?\n/))
  const columns = markdown.split('\n').filter(l=>l.startsWith('| ')).slice(2)
  const rows=[]
  for(const line of columns){
    const [tool,job,access,refs]=line.slice(1,-1).split('|').map(cell=>cell.trim())
    const [,name,href]=tool.match(/^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/)??[]
    if(!chosen.delete(name))continue
    const url=md.utils.escapeHtml(href)
    rows.push(`<li data-oss="${access.startsWith('OSS')}">
      <div class="tool-name"><h2>${md.utils.escapeHtml(name)}</h2><a href="${url}">${url}</a></div>
      <div class="tool-job">${md.renderInline(job)}</div>
      <div class="access">${md.utils.escapeHtml(access)}</div>
      <div class="tool-links">${refs==='—'?'':md.renderInline(links(refs))}</div>
    </li>`)
  }
  if(chosen.size)throw Error('Missing website picks: '+Array.from(chosen).join(', '))
  const pr=markdown.match(/\[Propose it in a pull request\]\((https:\/\/github\.com\/[^)]+)\)/)?.[1]
  if(!pr)throw Error('Missing contribution URL in docs/tools.md')
  return `<div class="wrap catalog">
  <section class="catalog-intro">
    <div><h1>The stack</h1><p>Build with open-source tools. Add a service when your game needs one.</p>
    <div class="actions">${buildGame}<a href="/#stack" class="text">How it fits together</a></div></div>
    <div class="submit-tool" id="contribute"><h2>What should we add?</h2>
    <p>Made a tool or found one we missed? Anyone can propose it with a repeatable test. Maintainers review each entry and choose what appears here.</p>
    <div class="contribute"><a href="${pr}">${icon('git-pull-request')}Create a PR on GitHub${icon('arrow-up-right')}</a><a href="/docs/contributing/">Review checklist</a></div>
  </div>
  </section>
  <div class="catalog-evidence"><a href="/docs/evidence/">135 checks across three games ${icon('arrow-right')}</a><a href="/benchmarks/">Recommended models and benchmarks ${icon('arrow-right')}</a></div>
  <div class="catalog-search"><label>${icon('search')}<input type="search" id="tools-search" aria-label="Search tools and tasks" placeholder="Search tools and tasks" autocomplete="off"></label>
  <label><input id="only-oss" type="checkbox">Open source only</label>
  <output id="tool-count" aria-live="polite">${rows.length} tools</output></div>
  <div class="tool-titles" aria-hidden="true"><span>Tool ${icon('arrow-down')}</span><span>Use it for</span><span>Access</span><span>Learn more</span></div>
  <ul class="tool-list" aria-label="Tools in alphabetical order">${rows.join('\n')}</ul>
  <p id="no-tools" hidden>No matches. <button type="button">Reset filters</button></p>
  <p class="access-note">OSS means open-source software. Labels such as “OSS runtime” apply to that component. Check model weights, asset rights and service costs separately.</p>
  <div class="actions">${buildGame}<a class="text" href="/docs/tools/">Read the full directory in the docs</a><a class="text" href="/docs/measurement/">How to test a tool</a></div>
  </div>`
}
