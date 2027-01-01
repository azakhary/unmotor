// Offline only. Each point is one observation. Keep identical coordinates visible.
import { readFileSync } from 'node:fs'

const [file, campId, ...extra] = process.argv.slice(2)
const check = (ok, msg) => { if (!ok) throw Error(msg) }
check(file && !extra.length, 'node measure-pins.mjs sample.json OR node measure-pins.mjs catalog.json CAMP_ID')
const data = JSON.parse(readFileSync(file, 'utf8'))
const point = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}
function span(points, axis) {
  const v = points.map(p => p[axis])
  return Math.max(...v) - Math.min(...v)
}
function nearestGap(points) {
  return median(points.map((p, i) => Math.min(...points.map((q, j) => i === j ? Infinity : distance(p, q)))))
}
function campSample() {
  const camp = data.camps?.find(c => c.id === Number(campId))
  check(camp, 'Unknown camp')
  check(camp.homes?.length === camp.packs.reduce((n, p) => n + p.count, 0), 'Need one home per animal. Common circles need a spawn simulation.')
  return {
    label: camp.name + ' (all homes, no wandering or obstacles)',
    units: 'm', scale: [1, 1], speed: 6.5, origin: [camp.x, camp.z],
    pins: camp.homes
  }
}

const { label, units, scale, speed, origin, pins, bounds, group: requested } = campId === undefined ? data : campSample()
check(label && units && point(scale) && scale.every(n => n > 0) && point(origin), 'Need label, units, positive [east,south] scale and [x,y] origin')
check(Number.isFinite(speed) && speed > 0, 'Need positive speed in output units per second')
check(Array.isArray(pins) && pins.every(point), 'Expected pins as numeric pairs')
check(bounds === undefined || (Array.isArray(bounds) && bounds.length === 4 && bounds.every(Number.isFinite)
  && bounds[0] <= bounds[2] && bounds[1] <= bounds[3]), 'Expected bounds [minX,minY,maxX,maxY]')
const points = pins
  .filter(([x, y]) => !bounds || (bounds[0] <= x && bounds[1] <= y && x <= bounds[2] && y <= bounds[3]))
  .map(([x, y]) => [(x - origin[0]) * scale[0], (y - origin[1]) * scale[1]])
check(points.length, 'No pins in bounds')
const group = requested ?? (points.length > 1 ? Math.min(7, points.length) : null)
check(group === null || (Number.isInteger(group) && group >= 2 && group <= points.length), 'Need at least group pins in bounds, group >= 2')
const groups = group === null ? [] : points.map((p, i) => {
  const neighbors = points.flatMap((q, j) => i === j ? [] : [{ q, d: distance(p, q) }])
  neighbors.sort((a, b) => a.d - b.d)
  return [p, ...neighbors.slice(0, group - 1).map(row => row.q)]
})
const nearest = points.length > 1 ? nearestGap(points) : null
const radius = median(points.map(p => distance(p, [0, 0])))
console.log(JSON.stringify({
  label, units, speed, included: points.length, excluded: pins.length - points.length,
  coincidentExtras: points.length - new Set(points.map(p => p.join(','))).size,
  extent: [span(points, 0), span(points, 1)], medianFromOrigin: radius,
  secondsFromOrigin: radius / speed, medianNearest: nearest, secondsNearest: nearest === null ? null : nearest / speed,
  group, medianGroupExtent: group === null ? null : [0, 1].map(axis => median(groups.map(g => span(g, axis)))),
  medianGroupNearest: group === null ? null : median(groups.map(nearestGap))
}, (_, v) => typeof v === 'number' ? Number(v.toFixed(3)) : v, 2))
