// Run in a trusted Rivetland checkout. Print lab queries for matching rooms.
// Restrict household, purpose and piece to a single dwelling when requested.
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { values: opts } = parseArgs({ options: Object.fromEntries(
  ['type','city','wealth','purpose','household','place','piece','start','count'].map(k => [k,{ type:'string' }])
)})
const load = file => import(pathToFileURL(resolve('interiors', file)).href)
const { defaults, write } = await load('state.ts')
const { cities, homeCity, households, purposes, ranks, sample, scopes, types } = await load('catalog.ts')
const { place, type, city, wealth, purpose, household, piece } = opts
if (place && Object.keys(opts).some(k => k !== 'place' && k !== 'piece')) {
  throw Error('A real placement supplies its own settings. Only --piece can accompany --place.')
}
for (const [key, valid] of Object.entries({
  type: types.flatMap(t => t.list.map(b => b.id)), city: cities, wealth: ranks, purpose: purposes, household: households
})) {
  if (key in opts && !valid.includes(opts[key])) throw Error('Unknown ' + key + ' ' + opts[key])
}
const start = Number(opts.start ?? 1), count = Number(opts.count ?? (place ? 1 : 9))
if (!Number.isSafeInteger(start) || !Number.isSafeInteger(start+count) || !Number.isInteger(count) || count<1 || count>100) {
  throw Error('Use an integer start seed and a count between 1 and 100')
}
const rows = []
for (let seed=start; seed<start+count; seed++) {
  const state = place ? { ...defaults, place } : {
    ...defaults, type:type ?? defaults.type, city:city ?? homeCity(type ?? defaults.type), wealth:wealth ?? defaults.wealth,
    household:household ?? '', purpose:purpose ?? '', seed
  }
  const { plan, caveat } = sample(state)
  // interiors/model.ts rejects this layout even when the plan has usable props.
  const lab = plan.layout !== 'forge'
  const note = lab ? '' : 'The building draws this layout. Inspect it in the game. Interior Lab cannot display it.'
  const result = { sample: place || seed, planKey: plan.key, lacks: plan.lacks ?? [], caveat: [caveat, note].filter(Boolean).join(' '), matches: [] }
  for (const floor of new Set(plan.rooms.map(r => r.level))) {
    const views = scopes(plan, floor)
    for (const [span, room] of views[0].rooms.entries()) {
      const home = plan.homes?.find(h => h.rooms.includes(room.id))
      if (household && home?.household !== household) continue
      if (purpose && (home ? home.purpose : plan.homes?.length ? undefined : plan.purpose) !== purpose) continue
      const kinds = room.props.map(p => p.kind)
      if (piece && !kinds.includes(piece)) continue
      const show = views.find(v => v.key.startsWith('flat-') && v.rooms.includes(room))?.key
        ?? views.find(v => v.key.startsWith('room-') && v.rooms.includes(room))?.key ?? ''
      result.matches.push({
        query: lab ? '?' + write({ ...state, floor, show }) : undefined, floor, span, dwelling: home?.id, room: room.id, kind: room.kind,
        style: home?.style ?? plan.style, purpose: home?.purpose ?? (plan.homes?.length ? undefined : plan.purpose),
        household: home?.household, layout: home?.type, pieces: kinds
      })
    }
  }
  rows.push(result)
}
console.log(JSON.stringify(rows,null,2))
if (!rows.some(r => r.matches.length)) process.exitCode = 2
