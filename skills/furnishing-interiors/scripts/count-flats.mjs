// From a trusted Rivetland game root. Read only. No terrain, server or browser.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const [, , city, ...rest] = process.argv
const json = name => JSON.parse(readFileSync(name, 'utf8'))
if (rest.length || !json('data/cities.json').some(row => row.id === city && row.placed))
  throw new Error('Supply one placed city ID from data/cities.json')

const load = name => import(pathToFileURL(resolve('src', name + '.ts')).href)
const { planFor } = await load('interiors/plan')
const { place } = await load('interiors/world')
const { objectsIn } = await load('objects/placing')
const { readCatalog } = await load('housing/catalog')
const { flats } = readCatalog(json('data/housing/flats.json'))
const catalogue = new Set([...flats.values()].filter(f => f.city === city).map(f => f.id))
const bedKinds = new Set(['bed', 'singlebed', 'mattress', 'bunk', 'fourposter', 'strawbed'])
const units = new Set(), beds = new Set(), registered = new Set(), buildings = new Set()
const purposes = {}
for (const item of json('data/placements.json').placements) {
  if (!item.id.startsWith(city + '.')) continue
  const plan = planFor(item)
  if (!plan?.homes?.length) continue
  // The absolute Y of the terrain is irrelevant to local room membership.
  const building = place(item, plan, item.y ?? 0)
  for (const home of plan.homes) {
    const owns = id => home.rooms.includes(id)
    const entrances = building.gates.filter(d => d.to === home.id && !owns(d.from))
    if (entrances.length !== 1) throw new Error('Review front doors at ' + item.id + ' room ' + home.id)
    const { id } = entrances[0]
    if (units.has(id)) throw new Error('Duplicate unit ' + id)
    units.add(id)
    purposes[home.purpose] = (purposes[home.purpose] ?? 0) + 1
    if (plan.rooms.some(r => owns(r.id) && r.props.some(p => bedKinds.has(p.kind)))) {
      beds.add(id)
      buildings.add(item.id)
    }
  }
  for (const obj of objectsIn(building)) {
    if (obj.flat && obj.places.some(p => p.pose === 'lie')) registered.add(obj.flat)
  }
}
const difference = (a, b) => [...a].filter(id => !b.has(id)).sort()
console.log(JSON.stringify({
  city, planned: units.size, listed: catalogue.size, purposes,
  withBed: beds.size, buildingsWithBed: buildings.size, withLiePose: registered.size,
  missingFromCatalogue: difference(units, catalogue),
  missingFromPlan: difference(catalogue, units),
  bedWithoutLiePose: difference(beds, registered),
  liePoseWithoutCountedBed: difference(registered, beds),
}, null, 2))
