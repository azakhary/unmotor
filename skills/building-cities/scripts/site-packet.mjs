// Run from a trusted Rivetland checkout. No writes. Coordinates in metres.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const ids = process.argv.slice(2)
if (!ids.length || new Set(ids).size !== ids.length) {
  throw Error('Pass distinct raw GC/03 site IDs, e.g. plaza-s.0 air')
}
const path = resolve('src/kit/regions/goon/blocks/contract.ts')
const { frame, sites, headhouse } = await import(pathToFileURL(path).href)
const mm = n => Math.round(n * 1000) / 1000

function packet(id) {
  const matches = sites.filter(s => s.id === id)
  if (matches.length !== 1) throw Error(id + ' resolves to ' + matches.length + ' sites')
  const site = matches[0]
  const { asset, x, y, z, yaw, w, d, h, district, kind, use, floors } = site
  const f = frame(site)
  const c = Math.cos(yaw), s = Math.sin(yaw)
  function world(u, v, t) {
    return [mm(x + u*c + t*s), mm(y + v), mm(z - u*s + t*c)]
  }
  function doorway(o) {
    const at = t => world(o.x, o.y, o.z + t)
    return { local: o, worldSill: at(0), outside1m: at(1), inside1m: at(-1) }
  }
  return {
    id, asset, placement: 'goon.' + id, district, kind, use,
    xyz: [x, y, z], yawRadians: yaw, sizeWDH: [w, d, h],
    outsideNormalXZ: [s, c], wall: f.wall,
    perimeterXZ: [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a,b]) => {
      const [u,,v] = world(a*w/2, 0, b*d/2)
      return [u,v]
    }),
    streetDoors: f.doors.map(doorway),
    roofDoor: f.roof ? doorway(headhouse(f).door) : null,
    storeys: floors.map((floor, level) => ({
      level, floor: f.floors[level], ceiling: f.floors[level+1],
      use: floor.use, units: floor.units.map(({ n, type }) => ({ n, type })),
      localWindows: f.windows.filter(o => o.level === level)
    }))
  }
}
console.log(JSON.stringify(ids.map(packet), null, 2))
