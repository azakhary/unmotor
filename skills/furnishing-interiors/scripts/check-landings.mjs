// From a trusted Rivetland root. Compare planned lift stops with actual lining cuts.
// No game, account, world bake, images or output files. Coordinates are local metres.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const ids = [...new Set(process.argv.slice(2))]
if (!ids.length) throw Error('Supply one or more placement IDs, e.g. highgate.exchange goon.air')
const load = path => import(pathToFileURL(resolve('src/interiors', path + '.ts')).href)
const { planFor } = await load('plan')
const { facesOf, local } = await load('runs')
const { HOLE, WALL } = await load('towers/liftShaft')
const { placements } = JSON.parse(readFileSync('data/placements.json', 'utf8'))
const report = []
for (const id of ids) {
  const item = placements.find(p => p.id === id)
  const plan = item && planFor(item)
  if (!plan?.lifts?.length) throw Error('Expected a placed building with lifts at ' + id)
  const faces = facesOf(plan)
  const row = { id, checked: 0, roofStops: [], problems: [] }
  for (const lift of plan.lifts) {
    const [u, v] = local(lift.face, lift.x, lift.z)
    const front = v + lift.d / 2 + WALL.front
    for (const level of lift.stops) {
      const stop = lift.id + '/' + level
      // The last elevation is the roof boundary. Its headhouse is a separate mesh.
      if (level === plan.floors.length - 1) {
        row.roofStops.push(stop)
        continue
      }
      const floor = plan.floors[level]
      const walls = faces.filter(f => f.level === level && f.face === lift.face && f.l < u && u < f.r)
      const cuts = walls.filter(f => Math.abs(f.z - front) < .03 && f.holes?.some(h =>
        h.x - h.w / 2 <= u - HOLE.w / 2 + .001 && h.x + h.w / 2 >= u + HOLE.w / 2 - .001 &&
        h.y <= floor + .001 && h.y + h.h >= floor + HOLE.h - .001))
      row.checked++
      if (cuts.length !== 1) row.problems.push({ stop, front, cuts: cuts.length, wallPlanes: walls.map(f => f.z) })
    }
  }
  report.push(row)
}
console.log(JSON.stringify(report, null, 2))
if (report.some(row => !row.checked || row.problems.length)) process.exitCode = 2
