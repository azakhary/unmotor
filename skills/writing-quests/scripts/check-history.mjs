// Read a catalog plus editorial questions. No knowledge inference from natural language.
import { readFileSync } from 'node:fs'
const read = name => JSON.parse(readFileSync(name, 'utf8'))
const requireThat = (ok, issue) => { if (!ok) throw Error(issue) }
const [source, questionFile, ...rest] = process.argv.slice(2)
requireThat(source && questionFile && !rest.length, 'node check-history.mjs catalog.json questions.json')
const { quests } = read(source)
const questions = read(questionFile)
const byId = new Map()
const idOk = id => Number.isSafeInteger(id) && id > 0
requireThat(Array.isArray(quests), 'Expected quests array in catalog')
for (const q of quests) {
  requireThat(idOk(q.id) && !byId.has(q.id), 'Invalid or duplicate quest ID ' + q.id)
  requireThat(q.requires === undefined || q.requires === 0 || idOk(q.requires), 'Invalid requires for ' + q.id)
  requireThat(q.after === undefined || (Array.isArray(q.after) && q.after.every(idOk)), 'Invalid after for ' + q.id)
  byId.set(q.id, q)
}
const memo = new Map()
function prior(id, chain = []) {
  requireThat(byId.has(id), 'Missing quest ' + [...chain, id].join(' -> '))
  requireThat(!chain.includes(id), 'Cycle ' + [...chain, id].join(' -> '))
  if (memo.has(id)) return memo.get(id)
  const quest = byId.get(id)
  const ids = new Set()
  for (const dep of [...(quest.requires ? [quest.requires] : []), ...(quest.after ?? [])]) {
    for (const transitive of prior(dep, [...chain, id])) ids.add(transitive)
    ids.add(dep)
  }
  memo.set(id, ids)
  return ids
}

requireThat(Array.isArray(questions) && questions.length, 'Expected at least one question')
console.log('Catalog gates only. Check custom eligibility, previous saves, decisions, witness and delivery separately.')
for (const { at, earlier, required, note } of questions) {
  requireThat(idOk(at) && idOk(earlier) && at !== earlier && byId.has(earlier), 'Use distinct existing quest IDs for at and earlier')
  requireThat(typeof required === 'boolean' && typeof note === 'string' && note.trim(), 'Expected required boolean and editorial note')
  const ids = prior(at)
  const actual = ids.has(earlier)
  const q = byId.get(at)
  console.log((actual === required ? 'OK' : 'REVIEW') + ' #' + at + ' ' + q.name + '  giver ' + q.giver + ' -> end ' + q.end)
  console.log('  Earlier #' + earlier + (actual ? ' required' : ' absent from gates') + '. Closure [' + [...ids].join(', ') + ']')
  console.log('  ' + note)
  if (actual !== required) process.exitCode = 1
}
