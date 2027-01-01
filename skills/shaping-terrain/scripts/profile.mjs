// Run from a trusted game checkout with an existing world bake. No network or writes.
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { gunzipSync } from "node:zlib"
import { serverHeight, serverWater } from "./server-height.mjs"

const usage = "node --experimental-strip-types SKILL/scripts/profile.mjs x z [endX endZ [spacingMetres]]\nOptional paths: WORLD_DIR, WATER_GRID, SERVER_DIR"
const args = process.argv.slice(2)
if (args[0] === "--help") {
  console.log(usage)
  process.exit(0)
}
if (![2, 4, 5].includes(args.length) || args.some(v => !v.trim() || !Number.isFinite(Number(v)))) throw Error(usage)
const [ax, az, bx = ax, bz = az, spacing = 1] = args.map(Number)
const source = file => import(pathToFileURL(resolve("src/world", file)))
const { validateIndex, decode, surface } = await source("WorldData.ts")
const { Biomes, regions, species, plot } = await source("Biomes.ts")
const dir = process.env.WORLD_DIR || "public/world"
const index = validateIndex(JSON.parse(readFileSync(resolve(dir, "index.json"), "utf8")))
const { extent: [w, d], cellSize: size, horizonStep: step } = index
const cols = Math.ceil(w / size), rows = Math.ceil(d / size)
const length = Math.hypot(bx - ax, bz - az)
const count = Math.ceil(length / spacing)
if (spacing <= 0 || count > 20000 || [ax, bx].some(x => x < 0 || x > w) || [az, bz].some(z => z < 0 || z > d)) {
  throw Error("Choose in-bounds endpoints and positive spacing, at most 20000 intervals")
}
function unpack(id) {
  const raw = readFileSync(resolve(dir, id.slice(0, 2), id + ".bin"))
  return Uint8Array.from(gunzipSync(raw))
}
const horizon = decode(index, unpack(index.horizon).buffer)
const grid = new Biomes(unpack(index.biomes), index.extent)
const serverDir = process.env.SERVER_DIR
const server = serverDir && serverHeight(serverDir, index)
let water
if (process.env.WATER_GRID) {
  const { waterGrid } = await source("Water.ts")
  const raw = gunzipSync(readFileSync(process.env.WATER_GRID))
  const data = new Uint32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4)
  if (data[0] !== Math.ceil((w + 1) / 16)) throw Error("Unexpected physics grid stride")
  water = waterGrid(data)
}
const wetServer = water && server && serverWater(serverDir, index)
function load(cell) {
  return decode(index, unpack(index.cells[cell]).buffer, cell)
}
function post(tile, x, z) {
  return (x - tile.x + (z - tile.z) * tile.stride) / tile.step
}
let checked = 0, seams = 0, mismatches = 0, heightMismatches = 0, rgbMismatches = 0
const seen = new Set()
function compare(a, b, x, z, label) {
  const i = post(a, x, z), j = post(b, x, z)
  const heightsDiffer = a.heights[i] !== b.heights[j]
  const rgbDiffers = [0,1,2].some(c => a.rgb[3*i+c] !== b.rgb[3*j+c])
  if (heightsDiffer) heightMismatches++
  if (rgbDiffers) rgbMismatches++
  if ((heightsDiffer || rgbDiffers) && ++mismatches <= 5) console.error({ label, x, z, aCm: a.heights[i], bCm: b.heights[j],
    aRgb: [...a.rgb.slice(i*3, i*3+3)], bRgb: [...b.rgb.slice(j*3, j*3+3)] })
}
function audit(tile, cell, col, row) {
  const { x, z, stride, rows: n } = tile
  const right = x + stride - 1, bottom = z + n - 1
  for (let j = z; j <= bottom; j += step) for (let i = x; i <= right; i += step) {
    compare(tile, horizon, i, j, "horizon")
    checked++
  }
  function edge(key, horizontal, fixed) {
    const pair = Math.min(key, cell) + "/" + Math.max(key, cell)
    if (seen.has(pair)) return
    seen.add(pair)
    const other = load(key)
    for (let k = 0; k < (horizontal ? stride : n); k++) {
      compare(tile, other, horizontal ? x + k : fixed, horizontal ? fixed : z + k, pair)
      seams++
    }
  }
  if (col) edge(cell - 1, false, x)
  if (row) edge(cell - cols, true, z)
  if (col + 1 < cols) edge(cell + 1, false, right)
  if (row + 1 < rows) edge(cell + cols, true, bottom)
}
const round = n => +n.toFixed(4)
let active, tile, previous, maxSlope = 0, worst, min = Infinity, max = -Infinity, cells = 0
let serverMismatches = 0, maxDelta = 0, waterMismatches = 0
console.log("distance_m,x,z,cell,height_m,grade_pct,horizon_m,region,plant,post_x,post_z,r,g,b" +
  (water ? ",level_m,drop_m,bed_m,depth_m" : "") + (wetServer ? ",server_level_m,server_drop_m" : "") +
  (server ? ",server_m,client_minus_server_m" : ""))
for (let i = 0; i <= count; i++) {
  const t = count ? i / count : 0
  const x = ax + (bx - ax) * t, z = az + (bz - az) * t
  const col = Math.min(cols - 1, Math.floor(x / size)), row = Math.min(rows - 1, Math.floor(z / size))
  const cell = row * cols + col
  if (cell !== active) {
    tile = load(cell)
    active = cell
    cells++
    audit(tile, cell, col, row)
  }
  const y = surface(tile, x, z), grade = i ? (y - previous) * count * 100 / length : 0
  min = Math.min(min, y)
  max = Math.max(max, y)
  if (Math.abs(grade) > maxSlope) {
    maxSlope = Math.abs(grade)
    worst = [round(x), round(z)]
  }
  const px = Math.round(x), pz = Math.round(z), k = post(tile, px, pz)
  const bi = Math.min(grid.columns - 1, Math.floor(x / plot)), bj = Math.min(grid.rows - 1, Math.floor(z / plot))
  const value = grid.data[bj * grid.columns + bi]
  const wet = []
  if (water) {
    const level = water.level(x, z), drop = water.drop(x, z)
    const bed = y - drop
    if (!Number.isFinite(drop) || (level !== -Infinity && !Number.isFinite(level))) throw Error("Invalid water sample")
    wet.push(level === -Infinity ? "" : round(level), round(drop), round(bed), level === -Infinity ? "" : round(level - bed))
    if (wetServer) {
      const [serverLevel, serverDrop] = wetServer(x, z)
      const sameLevel = level === serverLevel || Math.abs(level - serverLevel) <= 1e-7
      if (!sameLevel || Math.abs(drop - serverDrop) > 1e-7) waterMismatches++
      wet.push(serverLevel === -Infinity ? "" : round(serverLevel), round(serverDrop))
    }
  }
  const heights = []
  if (server) {
    const other = server(x, z), delta = y - other
    if (!Number.isFinite(delta)) throw Error("Invalid server height")
    if (Math.abs(delta) > 1e-7) serverMismatches++
    maxDelta = Math.max(maxDelta, Math.abs(delta))
    heights.push(round(other), round(delta))
  }
  console.log([round(length*t), round(x), round(z), cell, round(y), i ? round(grade) : "",
    round(surface(horizon, x, z)), regions[value >> 4], species[value & 15] ?? "", px, pz,
    ...tile.rgb.slice(k*3,k*3+3), ...wet, ...heights].join(","))
  previous = y
}
console.error(JSON.stringify({revision: index.revision, cells, edges: seen.size, seamPostComparisons: seams,
  horizonPostComparisons: checked, mismatches, heightMismatches, rgbMismatches, min: round(min), max: round(max),
  maxAbsGradePct: round(maxSlope), steepestIntervalEnd: worst,
  ...(wetServer && {waterMismatches}),
  ...(server && {serverMismatches, maxAbsDeltaMetres: round(maxDelta)})}))
if (mismatches || serverMismatches || waterMismatches) process.exitCode = 1
