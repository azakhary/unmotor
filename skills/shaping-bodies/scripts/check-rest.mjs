// Read-only. Run from a trusted Rivetland checkout with a matching pack and anatomy.
// Check the skin and Full solver's fitted resting cage without opening the editor.
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const here = path => pathToFileURL(resolve('characters', path))
const [card, pack = 'output/body-lab/pack-base', anatomy = 'output/character-lab/anatomy'] = process.argv.slice(2)
if (!card) throw Error('Pass the JSON from pose-card.mjs, then optionally a pack directory and anatomy directory')
const {body: shape} = JSON.parse(card)
const {Body} = await import(here('body.ts'))
const {Shaper, bodySliders, oneWay} = await import(here('shape/shape.ts'))
const {Tissue} = await import(here('soft/index.ts'))
if (!shape || typeof shape !== 'object' || Array.isArray(shape)) throw Error('Expected a card with a body map')
for (const [key, value] of Object.entries(shape)) {
  if (!Object.hasOwn(bodySliders, key) || !Number.isFinite(value) || value < (oneWay.has(key) ? 0 : -1) || value > 1)
    throw Error('Invalid body slider ' + key)
}

// Use the real loaders. Route their known asset requests exclusively to local files.
const original = globalThis.fetch
globalThis.fetch = async url => {
  if (url === here('soft/solver.wasm').href) return new Response(await readFile(here('soft/solver.wasm')))
  const match = /^\/(made\/anatomy\/)?([\w-]+\.(?:json|bin))$/.exec(url)
  if (!match) throw Error('Unexpected asset request: ' + url)
  const file = resolve(match[1] ? anatomy : pack, match[2])
  try {
    return new Response(await readFile(file), {headers: {'Content-Type': file.endsWith('.json') ? 'application/json' : 'application/octet-stream'}})
  } catch (error) {
    if (url === '/head-seat.json' && error.code === 'ENOENT') return new Response(null, {status: 404})
    throw error
  }
}
let body, shaper, tissue
try {
  body = await Body.load(() => {})
  shaper = await Shaper.load()
  tissue = await Tissue.load()
} finally {
  globalThis.fetch = original
}

const {tets, rest, skinNode} = tissue.cage
const skin = body.geometry.attributes.position.array
if (!tets.length || tets.length % 4 || skinNode.length * 3 !== skin.length * 4) throw Error('Mismatched body and tissue pack')
const source = rest.slice()
function signed(p, t) {
  const a = 3 * tets[t], b = 3 * tets[t + 1], c = 3 * tets[t + 2], d = 3 * tets[t + 3]
  const x = p[b] - p[a], y = p[b+1] - p[a+1], z = p[b+2] - p[a+2]
  const u = p[c] - p[a], v = p[c+1] - p[a+1], w = p[c+2] - p[a+2]
  return (y*w-z*v)*(p[d]-p[a]) + (z*u-x*w)*(p[d+1]-p[a+1]) + (x*v-y*u)*(p[d+2]-p[a+2])
}
function difference(a, b) {
  let most = 0
  for (let i = 0; i < a.length; i++) most = Math.max(most, Math.abs(a[i] - b[i]))
  if (!Number.isFinite(most)) throw Error('Non-finite coordinates')
  return most * 1000
}
function apply(values) {
  body.reshape(shaper, values)
  tissue.follow(skin)
}
apply({})
const neutral = skin.slice(), cage = rest.slice()
apply(shape)
let minimumRatio = Infinity, inverted = 0
for (let t = 0; t < tets.length; t += 4) {
  const before = signed(source, t)
  if (!(before > 0)) throw Error('Invalid source tetrahedron ' + t / 4)
  const ratio = signed(rest, t) / before
  if (!Number.isFinite(ratio)) throw Error('Invalid fitted tetrahedron ' + t / 4)
  if (ratio <= 0) inverted++
  minimumRatio = Math.min(minimumRatio, ratio)
}
const skinMm = difference(skin, neutral), cageMm = difference(rest, cage)
const atUnfittedRest = difference(rest, source) === 0
apply({})
const skinResetMm = difference(skin, neutral), cageResetMm = difference(rest, cage)
console.log(JSON.stringify({cells: tets.length / 4, inverted, minimumRatio, atUnfittedRest,
  maxAxisChangeMm: {skinMm, cageMm}, maxAxisResetErrorMm: {skinResetMm, cageResetMm}}, null, 2))
if (minimumRatio < 0.15 - 1e-6 || skinResetMm || cageResetMm || (skinMm && atUnfittedRest)) process.exitCode = 1
