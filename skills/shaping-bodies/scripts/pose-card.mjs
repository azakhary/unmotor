// Run from the game root. Read preset values directly from this checkout.
// Emits lab.set input to stdout. Always loads a known person before applying overrides.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

async function main() {
  const shape = name => import(pathToFileURL(resolve('characters/shape', name)))
  const {bodyPresets} = await shape('presets.ts')
  const {bodySliders, oneWay, hersAlone, hisAlone} = await shape('recipe.ts')
  const [id, ...options] = process.argv.slice(2)
  if (!Object.hasOwn(bodyPresets, id)) {
    throw Error('Choose a preset followed by optional slider=value pairs. Available presets: ' + Object.keys(bodyPresets).join(', '))
  }
  // lab.set merges the body with the loaded person's sliders. Clear the whole map
  // first so that the picture and the offline rest check use the same preset.
  const zero = Object.fromEntries(Object.keys(bodySliders).map(key => [key, 0]))
  const body = {...zero, ...bodyPresets[id].shape}
  const male = body.masculine === 1
  const assigned = new Set()
  for (const option of options) {
    const [key, raw, extra] = option.split('=')
    if (!Object.hasOwn(bodySliders, key) || !raw?.trim() || extra !== undefined) throw Error('Expected slider=value, got ' + option)
    if (assigned.has(key)) throw Error('Repeated slider ' + key)
    assigned.add(key)
    if (key === 'masculine') throw Error('Select the corresponding preset family to keep face and clothing coherent')
    if ((male ? hersAlone : hisAlone).has(key)) throw Error(key + ' is inactive on this preset family')
    const value = Number(raw)
    const min = oneWay.has(key) ? 0 : -1
    if (!Number.isFinite(value) || value < min || value > 1) throw Error(key + ' must be in [' + min + ',1]')
    body[key] = value
  }
  console.log(JSON.stringify({person: male ? 'man' : 'main', body, pose: 'standing', view: 'body', compare: 'off', surface: 'shape'}))
}

main().catch(error => {console.error(error.message); process.exitCode = 1})
