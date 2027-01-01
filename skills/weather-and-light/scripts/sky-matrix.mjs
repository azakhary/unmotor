// One point, repeated independent arrivals. Use in a trusted checkout, as a separate Node process.
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { mock } from "node:test"
import { pathToFileURL } from "node:url"
import { gunzipSync } from "node:zlib"

const usage = "node --experimental-strip-types SKILL/scripts/sky-matrix.mjs x z [kinds=clear,rain] [hours=12,16.8,20,21] [indoors=0] [feetAboveGround=0] [eyeAboveGround=feetAboveGround]"
const args = process.argv.slice(2)
if (args[0] === "--help") {
  console.log(usage + "\nUse auto in either list for the forecast or game hour at SKY_MS (Unix milliseconds).")
  process.exit(0)
}
if (args.length < 2 || args.length > 7 || args.some(s => !s.trim())) throw Error(usage)
const [sx, sz, names = "clear,rain", times = "12,16.8,20,21", room = "0", lift = "0", eyeLift = lift] = args
const [x, z, indoors, above, eye] = [sx, sz, room, lift, eyeLift].map(Number)
const modes = names.split(","), hours = times.split(",").map(s => s === "auto" ? undefined : Number(s))
const source = file => import(pathToFileURL(resolve("src", file + ".ts")))
const { validateIndex, decode, surface } = await source("world/WorldData")
const { Biomes, regions } = await source("world/Biomes")
const { kinds, createSpell, spellAt } = await source("climate/schedule")
const dir = process.env.WORLD_DIR || "public/world"
const index = validateIndex(JSON.parse(readFileSync(resolve(dir, "index.json"), "utf8")))
const { extent: [w, d], cellSize: size } = index
if (![x,z,indoors,above,eye].every(Number.isFinite) || x < 0 || x > w || z < 0 || z > d ||
    indoors < 0 || indoors > 1 || above < 0 || eye < 0 ||
    hours.some(h => h !== undefined && (!Number.isFinite(h) || h < 0 || h >= 24)) ||
    times.split(",").some(s => !s.trim()) || modes.some(k => k !== "auto" && !kinds.includes(k))) {
  throw Error(usage + "\nKinds: auto," + kinds.join(","))
}
function unpack(id) {
  return Uint8Array.from(gunzipSync(readFileSync(resolve(dir, id.slice(0, 2), id + ".bin"))))
}
const cols = Math.ceil(w / size), rows = Math.ceil(d / size)
const cell = Math.min(rows - 1, Math.floor(z / size)) * cols + Math.min(cols - 1, Math.floor(x / size))
const ground = surface(decode(index, unpack(index.cells[cell]).buffer, cell), x, z)
const grid = new Biomes(unpack(index.biomes), index.extent)
const { PerspectiveCamera } = await import(pathToFileURL(resolve("node_modules/three/build/three.module.js")))
const { createClimate } = await source("climate/index")
const { forceHour, day } = await source("climate/day")
const { forceWeather, rows: airRows, shares } = await source("climate/forecast")
const { weather } = await source("game/weather/state")
const { look } = await source("climate/look")
// Import before the first update. The reference lamp is calibrated at module load.
const { PeopleLight } = await source("player/people/light")
const light = new PeopleLight(), camera = new PerspectiveCamera()
const now = Number(process.env.SKY_MS ?? 1800000000000)
if (!Number.isSafeInteger(now) || now <= 0) throw Error("SKY_MS must be positive integer Unix milliseconds")
const round = n => {
  if (!Number.isFinite(n)) throw Error("Nonfinite climate or lighting value")
  return +n.toFixed(5)
}
const rgb = box => box.value.toArray().map(round)
const clock = mock.method(performance, "now", () => now - performance.timeOrigin)
try {
  console.error(JSON.stringify({revision: index.revision, x, z, plot: regions[grid.at(x, z)], ground, indoors, above, eye, now}))
  for (const mode of modes) for (const hour of hours) {
    forceWeather(mode === "auto" ? undefined : mode)
    forceHour(hour)
    createClimate(grid).update(x, ground + above, z, 0, ground, indoors, ground + eye)
    light.world(camera)
    const u = light.lamp.uniforms
    const weights = {}, rollWeights = {}, scheduled = {}
    for (const [i, row] of airRows.entries()) {
      if (shares[i] <= 0) continue
      weights[row.id] = shares[i]
      rollWeights[row.id] = Object.fromEntries(kinds.flatMap((kind, k) => row.weights[k] > 0 ? [[kind, row.weights[k]]] : []))
      const { from, to, mix, left } = spellAt(row.seed, row.weights, now, createSpell())
      scheduled[row.id] = { from: kinds[from], to: kinds[to], mix: round(mix), secondsLeft: Math.ceil(left / 1000) }
    }
    console.log(JSON.stringify({mode, hour: round(day.hour), clock: hour === undefined ? "auto" : "forced", weights, rollWeights, scheduled,
      cover: round(look.cover.value), lid: round(look.lid.value), disc: round(look.sunDisc.value),
      rays: round(look.rays.value), stars: round(look.stars.value), moonlit: round(look.moonlit.value),
      rain: round(weather.rain), snow: round(weather.snowfall), wet: round(look.wet.value),
      ash: round(weather.ash), dust: round(weather.dust), storm: round(weather.storm),
      wind: round(weather.wind), gust: round(weather.gust), chill: round(weather.chill),
      fog: [round(look.fogNear), round(look.fogFar)], hazeLinear: rgb(look.haze), lamps: round(look.lamps.value),
      sun: round(look.sunPower), sky: round(look.fillPower), night: round(u.night.value),
      personFill: rgb(u.hour), personKey: rgb(u.keyColour), personRim: rgb(u.rimColour)}))
  }
} finally {
  forceWeather()
  forceHour()
  clock.mock.restore()
}
