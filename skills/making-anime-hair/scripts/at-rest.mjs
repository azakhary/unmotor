// Run from a trusted game checkout. Read one plain lab bake and exercise its own solver in memory.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const file = process.argv[2]
if (file === '--help') {
  console.log('From the game checkout, pass one plain lab hero.glb to measure hair motion at rest at 30 and 60 Hz.')
  process.exit(0)
}
if (!file || process.argv.length !== 3) throw Error('Expected a path to a baked hero.glb')
const bytes = readFileSync(file)
if (bytes.toString('ascii', 0, 4) !== 'glTF' || bytes.toString('ascii', 16, 20) !== 'JSON') {
  throw Error('Use an uncompressed lab hero.glb before game packing')
}
const info = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)))
if (info.buffers?.some(b => b.uri != null) || info.images?.length) {
  throw Error('Expected a self-contained lab bake with packed maps')
}
const fromGame = createRequire(resolve('package.json'))
const { GLTFLoader } = await import(pathToFileURL(fromGame.resolve('three/examples/jsm/loaders/GLTFLoader.js')))
const { Chains } = await import(pathToFileURL(resolve('characters/game/chains.ts')))
const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
const mesh = name => {
  const part = scene.getObjectByName(name)
  if (!part?.isSkinnedMesh) throw Error(`Missing ${name} in complete player bake`)
  return part
}
const skeleton = mesh('Hair').skeleton
const solids = [mesh('Body').geometry, mesh('Face').geometry]
const head = skeleton.getBoneByName('head')
if (!head) throw Error('No head joint')
// Hold a slight tilt. A perfectly upright bind pose can leave the branches exactly on target.
head.rotateX(Math.PI / 18)
scene.updateMatrixWorld(true)

for (const hz of [30, 60]) {
  const solver = new Chains(skeleton, solids)
  solver.wind = 0
  const hair = solver.chains.filter(c => c.links[0].bone.name.startsWith('hair_'))
  const links = hair.flatMap(c => c.links)
  if (!links.length) throw Error('No simulated hair links in this bake')
  const previous = links.map(l => l.x.clone())
  let peak = 0, worst = 'none'
  for (let frame = 0; frame < hz * 5; frame++) {
    solver.step(1 / hz)
    for (const [i, link] of links.entries()) {
      const mm = previous[i].distanceTo(link.x) * 1000
      if (!Number.isFinite(mm)) throw Error(`Bad endpoint on ${link.bone.name}`)
      if (frame >= hz * 3 && mm > peak) {
        peak = mm
        worst = link.bone.name
      }
      previous[i].copy(link.x)
    }
  }
  const result = peak < .0001 ? 'below 0.0001 mm/frame' : `${peak.toFixed(4)} mm/frame on ${worst}`
  console.log(`${hz} Hz, ${links.length} links, ${hair.filter(c => c.stem).length} branches, peak ${result}`)
  solver.rest()
  scene.updateMatrixWorld(true)
}
